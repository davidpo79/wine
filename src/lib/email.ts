import { Resend } from "resend";
import type { Lead, Order, OrderAddon } from "@/db/schema";
import { unsubscribeUrl } from "./leads";
import { eur } from "./money";
import { SITE } from "./site";
import { bucketConfigured, headObject, presignedGet } from "./bucket";
import { ctTrackingUrl, logOrderEvent } from "./orders";
import { dayMonthFor, getDict, moneyFor } from "./i18n";
import { fmt } from "./i18n/rich";
import { homeHref } from "./i18n/paths";
import { defaultCountry, isCountry, isLocale, LOCALE_INFO, type Locale } from "./markets";
import type { Settings } from "./settings-defaults";
import { contactHref, logOutbound, shopAddress } from "./inbox";
import { reviewUrl } from "./reviews";
import { ebookFileName, ebookKey, ebookTitle, guideFor } from "./ebook";
import { getSettings } from "./settings";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { bfProductName, bottlesPerBox, isBfBundle, isBfLocale } from "./black-friday";
import { bfCopyForBundle } from "@/components/black-friday/copy";
import { bankTransferCopy, formatIban, type BankTransferDetails } from "./bank-transfer";

const localeOf = (o: Pick<Order, "locale"> | null): Locale => (o && isLocale(o.locale) ? o.locale : "pt");
/** Dictionary strings use <b>/<em>; email HTML keeps them as they are. */
const html_ = (s: string) => s.replace(/<b>/g, "<strong>").replace(/<\/b>/g, "</strong>");

const EBOOK_LINK_SECONDS = 7 * 24 * 3600;

function esc(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

function layout(title: string, body: string, locale: Locale = "pt") {
  const t = getDict(locale).email;
  return `<!doctype html><html lang="${t.htmlLang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(title)}</title></head>
<body style="margin:0;background:#F6EFE2;font-family:Georgia,'Times New Roman',serif;color:#0F2340">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F6EFE2"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #e6dcc7">
<tr><td style="background:#0F2340;color:#F6EFE2;padding:20px 24px;font-size:20px;letter-spacing:.5px">Wine Portugal <span style="color:#C8A253">·</span> Trilogia 2160</td></tr>
<tr><td style="padding:24px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.55;color:#1d2a3a">${body}</td></tr>
<tr><td style="padding:16px 24px;background:#F6EFE2;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#55606e">
${fmt(t.footer, { email: esc(SITE.email), whatsapp: esc(SITE.whatsapp) })}</td></tr>
</table></td></tr></table></body></html>`;
}

function button(href: string, label: string) {
  return `<p style="margin:20px 0"><a href="${esc(href)}" style="background:#9E1B22;color:#fff;text-decoration:none;padding:12px 20px;display:inline-block;border-radius:4px;font-weight:bold">${esc(label)}</a></p>`;
}

function addonLabel(o: Order, a: Pick<OrderAddon, "label"> & Partial<Pick<OrderAddon, "kind" | "boxes">>, locale: Locale = localeOf(o)) {
  if (a.kind !== "boxes" || !a.boxes) return a.label;
  const u = getDict(locale).upsell;
  return fmt(u.boxesLabel, { what: a.boxes === 1 ? u.whatOne : fmt(u.whatMany, { n: a.boxes }), bottles: a.boxes * bottlesPerBox(o.bundleKey) });
}

function orderSummary(o: Order, addons: (Pick<OrderAddon, "label" | "amountCents"> & Partial<Pick<OrderAddon, "kind" | "boxes">>)[] = [], locale: Locale = localeOf(o)) {
  const d = getDict(locale);
  const t = d.email;
  const eur = moneyFor(locale);
  const addr = o.shippingAddress;
  const total = o.totalCents + addons.reduce((n, a) => n + a.amountCents, 0);
  const lines = [
    `<strong>${fmt(t.order, { id: esc(o.id) })}</strong>`,
    fmt(t.product, { boxes: o.qtyBoxes === 1 ? d.common.oneBox : fmt(d.common.nBoxes, { n: o.qtyBoxes }), bottles: o.qtyBoxes * bottlesPerBox(o.bundleKey) }).replace("Trilogia 2160", isBfBundle(o.bundleKey) ? bfProductName(locale, o.bundleKey) : "Trilogia 2160"),
    ...addons.map((a) => `+ ${esc(addonLabel(o, a, locale))}: ${eur(a.amountCents)}`),
    fmt(t.subtotalLine, { subtotal: eur(o.subtotalCents + addons.reduce((n, a) => n + a.amountCents, 0)), shipping: o.shippingCents ? eur(o.shippingCents) : t.shippingIncluded }),
    html_(fmt(t.totalLine, { total: eur(total) })),
  ];
  if (addr) {
    lines.push(`<br>${fmt(t.deliveryTo, { address: esc([addr.name, addr.line1, addr.line2, `${addr.postal_code ?? ""} ${addr.city ?? ""}`].filter(Boolean).join(", ")) })}`);
  }
  if (o.isGift && o.giftMessage) lines.push(fmt(t.giftMessage, { message: esc(o.giftMessage) }));
  return `<p style="background:#F6EFE2;padding:12px 14px;border-left:3px solid #C8A253">${lines.join("<br>")}</p>`;
}

// Provider: Telnyx Email when EMAIL_PROVIDER=telnyx (same TELNYX_API_KEY as voice/SMS/WhatsApp), otherwise Resend.
type Attachment = { filename: string; content: Buffer };

async function send(o: Order | null, to: string, subject0: string, html0: string, kind: string, attachments: Attachment[] = []) {
  // Black Friday orders: the header names the offer instead of the Christmas Trilogia.
  let subject = subject0;
  const bfOrder = !!o && isBfBundle(o.bundleKey);
  // Every email names the product, never "Black Friday" (David, 03/12/2026: customers and the team's alerts alike).
  const product = bfOrder ? bfProductName(localeOf(o!), o!.bundleKey) : "";
  const html = bfOrder ? html0.replace("Trilogia 2160</td>", `${product}</td>`).replaceAll("Trilogia 2160", product) : html0;
  if (bfOrder) subject = subject.replaceAll("Trilogia 2160", product);
  const from = process.env.EMAIL_FROM;
  const telnyx = process.env.EMAIL_PROVIDER === "telnyx";
  const key = telnyx ? process.env.TELNYX_API_KEY : process.env.RESEND_API_KEY;
  if (!key || !from) {
    if (o) await logOrderEvent(o.id, "email_skipped", { kind, reason: "email_not_configured" });
    console.warn(`[email] skipped ${kind}: email provider not configured`);
    return { skipped: true };
  }
  if (telnyx) {
    let id: string | undefined;
    let error: string | undefined;
    try {
      const r = await fetch("https://api.telnyx.com/v2/email_messages", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "Idempotency-Key": crypto.randomUUID() },
        body: JSON.stringify({
          from,
          to: [to],
          reply_to: shopAddress().replyTo ?? SITE.email,
          subject,
          html_body: html,
          tags: [kind],
          ...(attachments.length ? { attachments: attachments.map((a) => ({ filename: a.filename, content: a.content.toString("base64"), content_type: "application/pdf" })) } : {}),
        }),
        signal: AbortSignal.timeout(15000),
      });
      const j = await r.json().catch(() => ({}));
      if (r.ok) id = j?.data?.id;
      else error = `HTTP ${r.status} ${JSON.stringify(j?.errors ?? j).slice(0, 200)}`;
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
    }
    if (o) await logOrderEvent(o.id, error ? "email_error" : "email_sent", { kind, id, error, provider: "telnyx" });
    if (!["admin_alert", "payment_issue", "shipping_issue", "team_invite"].includes(kind)) await logOutbound({ kind, to, subject, html, resendId: null, orderId: o?.id, error });
    return { id, error };
  }
  const resend = new Resend(key);
  // Replies come back to the shop address, into Admin → Inbox (EMAIL_REPLY_TO overrides it).
  const r = await resend.emails.send({ from, to, subject, html, replyTo: shopAddress().replyTo ?? SITE.email, ...(attachments.length ? { attachments } : {}) });
  if (o) await logOrderEvent(o.id, r.error ? "email_error" : "email_sent", { kind, id: r.data?.id, error: r.error?.message });
  if (!["admin_alert", "payment_issue", "shipping_issue", "team_invite"].includes(kind)) await logOutbound({ kind, to, subject, html, resendId: r.data?.id, orderId: o?.id, error: r.error?.message });
  return r;
}

/** A 7-day download link to this language's PDF; null when the file is not in the bucket (never a broken link). */
export async function ebookLink(locale: Locale = "pt"): Promise<string | null> {
  if (!bucketConfigured()) return null;
  if ((await headObject(ebookKey(locale)).catch(() => true)) === null) return null;
  return presignedGet(ebookKey(locale), EBOOK_LINK_SECONDS, ebookFileName(locale));
}

export async function sendConfirmation(o: Order, addons: (Pick<OrderAddon, "label" | "amountCents"> & Partial<Pick<OrderAddon, "kind" | "boxes">>)[] = []) {
  if (!o.email) return;
  const locale = localeOf(o);
  const t = getDict(locale).email;
  // The recipe guide goes out in the customer's language once that edition is uploaded (Admin → Settings).
  const guide = guideFor(await getSettings(), locale) && !isBfBundle(o.bundleKey); // the guide comes with the Trilogia only
  const link = guide ? await ebookLink(locale) : null;
  const first = (o.customerName ?? "").split(" ")[0];
  const html = layout(
    t.confirmedTitle,
    `<p>${fmt(t.hello, { name: esc(first) })}</p>
<p>${o.country === "PT" ? t.confirmedText : t.confirmedTextIntl}</p>
${orderSummary(o, addons)}
${
  guide
    ? `<p>${html_(fmt(t.guideOffer, { title: esc(ebookTitle(locale)) }))}</p>
${link ? button(link, t.guideButton) + `<p style="font-size:12px;color:#55606e">${t.guideValidity}</p>` : `<p>${t.guideLater}</p>`}`
    : ""
}
<p>${fmt(t.invoice, { nif: o.nif ? fmt(t.invoiceNif, { nif: esc(o.nif) }) : "" })}</p>`,
    locale,
  );
  return send(o, o.email, fmt(t.confirmedSubject, { id: o.id }), html, "confirmation");
}

export type MultibancoDetails = { entity: string | null; reference: string | null; amountCents: number; expiresAt: Date | null };

export async function sendPending(o: Order, mb: MultibancoDetails) {
  if (!o.email) return;
  // Multibanco is a Portugal-market method: Portuguese or Russian.
  const locale = localeOf(o);
  const t = getDict(locale).email;
  const exp = mb.expiresAt ? mb.expiresAt.toLocaleDateString(LOCALE_INFO[locale].intl, { timeZone: "Europe/Lisbon" }) : null;
  const ref = (mb.reference ?? "").replace(/\D/g, "").replace(/(\d{3})(?=\d)/g, "$1 ");
  // "Pay by <date> to receive it before Christmas": the order's own cutoff (it said 30/11 in every email), none once passed.
  const cutoffIso = orderCutoffIso(await getSettings(), o);
  const xmas = new Date(cutoffIso).getTime() > Date.now() ? dayMonthFor(locale, cutoffIso) : null;
  const html = layout(
    t.pendingTitle,
    `<p>${t.helloPlain}</p>
<p>${t.pendingText}</p>
<p style="font-size:17px;background:#F6EFE2;padding:12px 14px">${t.pendingEntity}: <strong>${esc(mb.entity ?? "")}</strong><br>${t.pendingReference}: <strong>${esc(ref)}</strong><br>${t.pendingAmount}: <strong>${moneyFor(locale)(mb.amountCents)}</strong>${exp ? `<br>${t.pendingPayBy}: <strong>${esc(exp)}</strong>` : ""}</p>
${orderSummary(o)}
${xmas ? `<p>${fmt(t.pendingXmas, { date: xmas })}</p>` : ""}`,
    locale,
  );
  return send(o, o.email, fmt(t.pendingSubject, { id: o.id }), html, "pending");
}

/** Bank transfer chosen at checkout (Stripe): IBAN, BIC, beneficiary and the reference the buyer must use. */
export async function sendBankTransferPending(o: Order, bt: BankTransferDetails) {
  if (!o.email) return;
  const locale = localeOf(o);
  const t = getDict(locale).email;
  const c = bankTransferCopy(locale);
  const row = (k: string, v: string) => `${esc(k)}: <strong>${esc(v)}</strong>`;
  const rows = [
    bt.holder ? row(c.holder, bt.holder) : "",
    row(c.iban, formatIban(bt.iban)),
    bt.bic ? row(c.bic, bt.bic) : "",
    row(c.reference, bt.reference),
    row(c.amount, moneyFor(locale)(bt.amountCents)),
  ].filter(Boolean);
  const html = layout(
    c.title,
    `<p>${t.helloPlain}</p>
<p>${esc(c.emailText.charAt(0).toUpperCase() + c.emailText.slice(1))}</p>
<p style="font-size:16px;background:#F6EFE2;padding:12px 14px">${rows.join("<br>")}</p>
<p><strong>${esc(c.important)}</strong></p>
<p>${esc(c.text)}</p>
${bt.hostedUrl ? button(bt.hostedUrl, c.instructions) : ""}
${orderSummary(o)}`,
    locale,
  );
  return send(o, o.email, fmt(c.subject, { id: o.id }), html, "bank_transfer_pending");
}

/** trackingUrl: the carrier's page for parcels that do not go with CTT (ShipHero / UPS from the Belgian warehouse). */
export async function sendShipped(o: Order, trackingUrl?: string | null) {
  if (!o.email || !o.trackingNumber) return;
  const locale = localeOf(o);
  const t = getDict(locale).email;
  const ctt = o.country === "PT";
  const html = layout(
    t.shippedTitle,
    `<p>${ctt ? t.shippedText : t.shippedTextIntl}</p>
<p>${html_(fmt(t.tracking, { code: esc(o.trackingNumber) }))}</p>
${ctt ? button(ctTrackingUrl(o.trackingNumber), t.trackButton) : trackingUrl ? button(trackingUrl, t.trackButtonIntl) : ""}
${orderSummary(o)}
${ctt ? `<p>${t.notHome}</p>` : ""}`,
    locale,
  );
  return send(o, o.email, fmt(ctt ? t.shippedSubject : t.shippedSubjectIntl, { id: o.id, code: o.trackingNumber }), html, "shipped");
}

/** Everything the team needs to prepare and ship without opening the admin: customer, delivery, gift, payment, source. */
function adminOrderDetails(o: Order) {
  const a = o.shippingAddress ?? {};
  const b = o.billingAddress;
  const utm = o.utm ?? {};
  const source = [utm.utm_source, utm.utm_medium, utm.utm_campaign, utm.utm_content].filter(Boolean).join(" / ");
  const row = (k: string, v: string | null | undefined) => (v ? `<tr><td style="padding:3px 10px 3px 0;color:#55606e;vertical-align:top;white-space:nowrap">${k}</td><td style="padding:3px 0">${esc(v)}</td></tr>` : "");
  const addr = (x: typeof a) => [x.line1, x.line2, [x.postal_code, x.city].filter(Boolean).join(" "), x.country].filter(Boolean).join(", ");
  const sameBilling = !b || addr(b) === addr(a);
  return `<table style="border-collapse:collapse;font-size:14px;margin:10px 0">
${row("Cliente", o.customerName)}
${row("Email", o.email)}
${row("Telemóvel", o.phone)}
${row("Morada de entrega", addr(a))}
${sameBilling ? "" : row("Morada de faturação", addr(b!))}
${row("NIF", o.nif)}
${row("País / língua", `${o.country} / ${o.locale}`)}
${row("Presente", o.isGift ? "Sim" : "Não")}
${row("Mensagem do cartão", o.giftMessage)}
${row("Pagamento", o.paymentMethodType)}
${row("Contactos (chamadas e mensagens)", o.consentMessages || o.consentCalls ? "Autorizou" : "Não autorizou")}
${row("Origem", source || null)}
</table>`;
}

/** Every paid order: to ADMIN_ALERT_EMAIL and to ORDER_ALERT_EMAILS (David 18/11/2026; Amir 19/11/2026), once per address. */
export const ORDER_ALERT_EMAILS = ["dudi79@gmail.com", "amir@wine-portugal.com"];

export async function sendAdminAlert(o: Order, addons: Pick<OrderAddon, "label" | "amountCents">[] = []) {
  const list = [...(process.env.ADMIN_ALERT_EMAIL ?? "").split(","), ...ORDER_ALERT_EMAILS].map((x) => x.trim().toLowerCase()).filter(Boolean);
  const recipients = [...new Set(list)];
  if (!recipients.length) return;
  const html = layout(
    "Nova encomenda",
    `<p>Nova encomenda paga${o.country !== "PT" ? ` · ${esc(o.country)} (${esc(o.locale)})` : ""}.</p>${orderSummary(o, addons, "pt")}
${adminOrderDetails(o)}
${button(`${SITE.url}/admin/orders/${o.id}`, "Abrir no admin")}`,
  );
  const subject = `[Nova encomenda] ${o.id} · ${eur(o.totalCents + addons.reduce((n, a) => n + a.amountCents, 0))}`;
  for (const to of recipients) await send(o, to, subject, html, "admin_alert").catch((e) => console.error("[email] admin alert", to, e));
}

/** A UGC creator applied through /es/creadores: alert to the same addresses as paid orders. */
export async function sendCreatorAlert(a: { id: number; name: string; email: string; phone: string | null; city: string | null; handle: string; followers: string | null; portfolio: string | null; message: string | null }) {
  const list = [...(process.env.ADMIN_ALERT_EMAIL ?? "").split(","), ...ORDER_ALERT_EMAILS].map((x) => x.trim().toLowerCase()).filter(Boolean);
  const html = layout(
    "Nova candidatura UGC",
    `<p>New UGC creator application (Spain).</p>
<p><strong>${esc(a.name)}</strong><br>${esc(a.email)}${a.phone ? `<br>${esc(a.phone)}` : ""}${a.city ? `<br>${esc(a.city)}` : ""}<br>Profile: ${esc(a.handle)}${a.followers ? ` · ${esc(a.followers)} followers` : ""}${a.portfolio ? `<br>Examples: ${esc(a.portfolio)}` : ""}</p>
${a.message ? `<p style="white-space:pre-wrap">${esc(a.message)}</p>` : ""}
${button(`${SITE.url}/admin/creators`, "Open in the admin")}`,
    "pt",
  );
  for (const to of new Set(list)) await send(null, to, `[UGC] ${a.name} · ${a.handle}`, html, "creator_alert").catch((e) => console.error("[email] creator alert", to, e));
}

// ---------- UGC creator contracts (Spanish, no shop header) ----------
const creatorLayout = (title: string, body: string) => layout(title, body, "es").replace(/Wine Portugal <span style="color:#C8A253">·<\/span> Trilogia 2160/, "Wine Portugal");

/** The personal link to read and sign the collaboration contract. */
export async function sendContractLink(to: string, name: string, link: string) {
  const html = creatorLayout(
    "Tu contrato de colaboración",
    `<p>Hola ${esc(name.split(" ")[0])},</p>
<p>¡Gracias por querer colaborar con Wine Portugal! Aquí tienes tu contrato de colaboración para la creación de contenido. Puedes leerlo y firmarlo desde el móvil en un par de minutos.</p>
${button(link, "Revisar y firmar el contrato")}
<p style="font-size:13px;color:#55606e">Si tienes cualquier duda, responde a este email.</p>`,
  );
  return send(null, to, "Wine Portugal · Tu contrato de colaboración para firmar", html, "creator_contract");
}

/** The personal page where a creator uploads their videos. */
export async function sendUploadLink(to: string, name: string, link: string) {
  const html = creatorLayout(
    "Sube tus vídeos",
    `<p>Hola ${esc(name.split(" ")[0])},</p><p>Cuando tengas los vídeos listos, súbelos desde tu página personal. No hay límite de tamaño: puedes subir los archivos originales del móvil.</p>${button(link, "Subir mis vídeos")}`,
  );
  return send(null, to, "Wine Portugal · Sube tus vídeos", html, "creator_upload_link");
}

/** One-time code that confirms the signer's email. */
export async function sendContractCode(to: string, code: string) {
  const html = creatorLayout(
    "Código de firma",
    `<p>Tu código para firmar el contrato de colaboración con Wine Portugal es:</p>
<p style="font-size:30px;font-weight:bold;letter-spacing:6px;margin:18px 0">${esc(code)}</p>
<p style="font-size:13px;color:#55606e">Caduca en 15 minutos. Si no has solicitado este código, ignora este email.</p>`,
  );
  return send(null, to, `Wine Portugal · Código de firma ${code}`, html, "creator_contract_code");
}

/** The signed PDF, to the creator and to the order-alert addresses. */
export async function sendSignedContract(to: string, name: string, contractId: number, pdf: Buffer, uploadToken: string) {
  const file = { filename: `Contrato_UGC_Wine_Portugal_${contractId}.pdf`, content: pdf };
  const html = creatorLayout(
    "Contrato firmado",
    `<p>Hola ${esc(name.split(" ")[0])},</p><p>Tu contrato de colaboración n.º ${contractId} está firmado. Te adjuntamos una copia en PDF. Muy pronto te escribiremos con el briefing y el envío del vino.</p>
<p>Cuando tengas los vídeos listos, súbelos aquí (sin límite de tamaño):</p>${button(`${SITE.url}/es/creadores/subir/${uploadToken}`, "Subir mis vídeos")}`,
  );
  await send(null, to, "Wine Portugal · Contrato firmado", html, "creator_contract_signed", [file]);
  const admins = [...new Set([...(process.env.ADMIN_ALERT_EMAIL ?? "").split(","), ...ORDER_ALERT_EMAILS].map((x) => x.trim().toLowerCase()).filter(Boolean))];
  const ah = layout("Contrato UGC firmado", `<p>${esc(name)} signed UGC contract #${contractId}. The PDF is attached.</p>${button(`${SITE.url}/admin/creators`, "Open in the admin")}`, "pt");
  for (const a of admins) await send(null, a, `[UGC] Contract #${contractId} signed · ${name}`, ah, "creator_contract_signed_admin", [file]).catch((e) => console.error("[email] contract admin", a, e));
}

/** A creator finished uploading a video: alert to the order-alert addresses, with a link to the creator's card. */
export async function sendCreatorUploadAlert(name: string, applicationId: number | null, fileName: string, bytes: number) {
  const admins = [...new Set([...(process.env.ADMIN_ALERT_EMAIL ?? "").split(","), ...ORDER_ALERT_EMAILS].map((x) => x.trim().toLowerCase()).filter(Boolean))];
  const mb = (bytes / 1024 / 1024).toFixed(bytes > 100 * 1024 * 1024 ? 0 : 1);
  const href = `${SITE.url}/admin/creators${applicationId ? `/${applicationId}` : ""}`;
  const html = layout("Novo vídeo UGC", `<p>${esc(name)} uploaded a video for review: <b>${esc(fileName)}</b> (${mb} MB).</p>${button(href, "Review in the admin")}`, "pt");
  for (const a of admins) await send(null, a, `[UGC] New video from ${name}`, html, "creator_upload_admin").catch((e) => console.error("[email] upload alert", a, e));
}

/** Login details for a new team member (temporary password, changed at first login). Admin UI is in English. */
export async function sendTeamInvite(to: string, role: string, tempPassword: string, invitedBy: string) {
  const html = layout(
    "Wine Portugal admin access",
    `<p>Hello,</p>
<p>${esc(invitedBy)} gave you access to the Wine Portugal shop admin (role: <strong>${esc(role)}</strong>).</p>
<p>Email: <strong>${esc(to)}</strong><br>Temporary password: <strong style="font-family:monospace">${esc(tempPassword)}</strong></p>
${button(`${SITE.url}/admin`, "Open the admin")}
<p style="font-size:13px;color:#55606e">You will choose your own password at the first login. If you did not expect this email, ignore it.</p>`,
    "pt",
  );
  return send(null, to, "Your access to the Wine Portugal admin", html, "team_invite");
}

/** Admin → Email & messages: a test through the same path as every shop email. */
export async function sendTestEmail(to: string) {
  const html = layout("Test", `<p>Test email from the shop (${esc(SITE.url)}), sent ${esc(new Date().toISOString())}.</p><p>If you can read this, email sending works.</p>`, "pt");
  return send(null, to, "Wine Portugal · test email", html, "test");
}

/** Review invitation, a few days after delivery: five star links straight into the form. */
export async function sendReviewRequest(o: Order) {
  if (!o.email) return;
  const locale = localeOf(o);
  const t = getDict(locale).review;
  const name = (o.customerName ?? "").trim().split(/\s+/)[0];
  const e = getDict(locale).email;
  const stars = [1, 2, 3, 4, 5]
    .map(
      (n) =>
        `<a href="${esc(reviewUrl(o, n))}" title="${esc(t.stars[n - 1])}" style="text-decoration:none;font-size:34px;line-height:1;color:#C8A253;padding:0 3px">&#9733;</a>`,
    )
    .join("");
  const html = layout(
    t.emailTitle,
    `<p>${esc(name ? fmt(e.hello, { name }) : e.helloPlain)}</p>
<p>${esc(fmt(t.emailText, { id: o.id }))}</p>
<p style="margin:18px 0;text-align:center;white-space:nowrap">${stars}</p>
${o.isGift ? `<p>${esc(t.emailGift)}</p>` : ""}
${button(reviewUrl(o), t.emailButton)}
<p style="font-size:13px;color:#55606e">${esc(t.emailOnce)}</p>`,
    locale,
  );
  return send(o, o.email, t.subject, html, "review_request");
}

/** "New message in the inbox" to ADMIN_ALERT_EMAIL (never when that is the shop address itself: it would loop). */
export async function sendInboxAlert(resendId: string) {
  const to = process.env.ADMIN_ALERT_EMAIL;
  if (!to || to.toLowerCase().includes(shopAddress().address)) return;
  const [m] = await db.select().from(schema.inboxMessages).where(eq(schema.inboxMessages.resendId, resendId));
  if (!m) return;
  const preview = (m.text ?? "").trim().slice(0, 400);
  const html = layout(
    "Nova mensagem",
    `<p>Nova mensagem de <strong>${esc(m.fromAddr)}</strong>${m.orderId ? ` (encomenda ${esc(m.orderId)})` : ""}.</p>
<p><strong>${esc(m.subject)}</strong></p><p style="white-space:pre-wrap">${esc(preview)}${(m.text ?? "").length > 400 ? "…" : ""}</p>
${button(`${SITE.url}${contactHref(m.contact)}`, "Responder no admin")}`,
  );
  return send(null, to, `[Mensagem] ${m.subject || m.fromAddr}`, html, "admin_alert");
}

/** Cutoff an order's reminders speak of: Black Friday's for its boxes, else the Christmas one of its country. */
export function orderCutoffIso(settings: Pick<Settings, "cutoff_at" | "markets" | "black_friday">, o: Pick<Order, "country" | "bundleKey">): string {
  return isBfBundle(o.bundleKey) ? settings.black_friday.cutoff_at : marketCutoffIso(settings, o.country);
}

/** Reminder texts of an order: the dictionary's, with the Black Friday wording for its boxes (German and Spanish). */
export function recoveryCopy(o: Pick<Order, "bundleKey" | "locale">) {
  const locale = localeOf(o as Order);
  const t = getDict(locale).messages.recovery;
  const bf = isBfBundle(o.bundleKey) && isBfLocale(locale) ? bfCopyForBundle(o.bundleKey, locale) : null;
  return bf ? { ...t, ...bf.recovery } : t;
}

/** Christmas cutoff of the country a customer buys for (Admin → Settings → markets, else the global cutoff). */
export function marketCutoffIso(settings: Pick<Settings, "cutoff_at" | "markets">, country: string): string {
  return (isCountry(country) ? settings.markets?.[country]?.cutoff_at : null) ?? settings.cutoff_at;
}

/** Language of a lead: the page it was captured on (Portuguese when unknown). */
export const leadLocale = (lead: Pick<Lead, "locale">): Locale => (isLocale(lead.locale) ? lead.locale : "pt");

/** Landing page in the lead's language with the code in the link (?codigo= is read by the landing page). */
export function leadCodeUrl(locale: Locale, code: string) {
  const home = homeHref(locale);
  return `${SITE.url}${home === "/" ? "/" : home}?codigo=${encodeURIComponent(code)}#escolher`;
}

/** Subject and HTML of the code email (pure: everything it needs is passed in). */
export function leadCodeEmail(lead: Pick<Lead, "name" | "email" | "locale">, code: string, percent: number, maxQty: number, cutoff: string, guide: boolean) {
  const locale = leadLocale(lead);
  const t = getDict(locale).messages.lead;
  const first = lead.name.split(" ")[0];
  const scope = maxQty === 1 ? t.scopeOne : fmt(t.scopeMany, { n: maxQty });
  const html = layout(
    t.codeTitle,
    `<p>${fmt(getDict(locale).email.hello, { name: esc(first) })}</p>
<p>${html_(fmt(t.codeIntro, { percent, scope }))}</p>
<p style="font-size:26px;letter-spacing:3px;font-weight:bold;text-align:center;background:#F6EFE2;padding:14px;border:2px dashed #C8A253">${esc(code)}</p>
${button(leadCodeUrl(locale, code), t.codeButton)}
<p>${fmt(guide ? t.product : t.productNoGuide, { cutoff: esc(cutoff) })}</p>
<p style="font-size:12px;color:#55606e">${t.codeWhy} <a href="${unsubscribeUrl(SITE.url, lead.email)}" style="color:#55606e">${t.unsubscribe}</a>.</p>`,
    locale,
  );
  return { subject: fmt(t.codeSubject, { code, percent }), html };
}

export async function sendLeadCode(lead: Lead, code: string, percent: number, maxQty: number) {
  const locale = leadLocale(lead);
  const settings = await getSettings();
  const cutoff = dayMonthFor(locale, marketCutoffIso(settings, defaultCountry(locale)));
  const { subject, html } = leadCodeEmail(lead, code, percent, maxQty, cutoff, guideFor(settings, locale));
  return send(null, lead.email, subject, html, "lead_code");
}

/** cutoffLabel: the full date in the lead's language (scripts/leads-remind.ts formats it per lead). */
export function leadReminderEmail(lead: Pick<Lead, "name" | "email" | "locale">, code: string, percent: number, cutoffLabel: string) {
  const locale = leadLocale(lead);
  const t = getDict(locale).messages.lead;
  const first = lead.name.split(" ")[0];
  const html = layout(
    t.reminderTitle,
    `<p>${fmt(getDict(locale).email.hello, { name: esc(first) })}</p>
<p>${html_(fmt(t.reminderText, { cutoff: esc(cutoffLabel) }))}</p>
<p>${html_(fmt(t.reminderCode, { code: esc(code), percent }))}</p>
${button(leadCodeUrl(locale, code), t.reminderButton)}
<p style="font-size:12px;color:#55606e"><a href="${unsubscribeUrl(SITE.url, lead.email)}" style="color:#55606e">${t.unsubscribe}</a>.</p>`,
    locale,
  );
  return { subject: fmt(t.reminderSubject, { cutoff: cutoffLabel }), html };
}

export async function sendLeadReminder(lead: Lead, code: string, percent: number, cutoffLabel: string) {
  const { subject, html } = leadReminderEmail(lead, code, percent, cutoffLabel);
  return send(null, lead.email, subject, html, "lead_reminder");
}

/** Subject and HTML of an abandoned-checkout email, in the order's language. cutoff: "30/11" style (dayMonthFor). */
export function recoveryEmail(o: Order, kind: "first" | "final", link: string, stopLink: string, cutoff: string, offer?: { subject: string; line: string }) {
  const locale = localeOf(o);
  const t = recoveryCopy(o);
  const first = (o.customerName ?? "").split(" ")[0];
  const html = layout(
    kind === "first" ? t.titleFirst : t.titleFinal,
    `<p>${fmt(getDict(locale).email.hello, { name: esc(first) })}</p>
<p>${kind === "first" ? t.textFirst : t.textFinal}</p>
${offer ? `<p style="margin:16px 0;padding:12px 14px;border:2px dashed #e3161b;border-radius:8px;background:#fff6f6;font-weight:bold;color:#111">${esc(offer.line)}</p>\n` : ""}${orderSummary(o)}
${button(link, t.button)}
<p>${fmt(t.help, { cutoff: esc(cutoff), whatsapp: esc(SITE.whatsapp) })}</p>
<p style="font-size:12px;color:#55606e"><a href="${esc(stopLink)}" style="color:#55606e">${t.stop}</a>.</p>`,
    locale,
  );
  return { subject: offer?.subject ?? (kind === "first" ? t.subjectFirst : t.subjectFinal), html };
}

export async function sendRecoveryEmail(o: Order, kind: "first" | "final", link: string, stopLink: string, offer?: { subject: string; line: string }) {
  if (!o.email) return;
  const cutoff = dayMonthFor(localeOf(o), orderCutoffIso(await getSettings(), o));
  const { subject, html } = recoveryEmail(o, kind, link, stopLink, cutoff, offer);
  return send(o, o.email, subject, html, `recovery_${kind}`);
}

/** Payment anomalies (amount mismatch, duplicate payment) need a human: refund or contact the customer. */
export async function sendPaymentIssueAlert(orderId: string, message: string) {
  console.warn(`[payments] ${orderId}: ${message}`);
  const to = process.env.ADMIN_ALERT_EMAIL;
  if (!to) return;
  const html = layout("Atenção: pagamento", `<p>${esc(message)}</p>${button(`${SITE.url}/admin/orders/${orderId}`, "Abrir no admin")}`);
  return send(null, to, `[Pagamento] ${orderId}: verificar`, html, "payment_issue");
}

/** A parcel needs attention (not delivered, waiting at a CTT shop, returned): to ADMIN_ALERT_EMAIL. */
export async function sendShippingAlert(orderId: string, message: string, carrier = "CTT") {
  console.warn(`[${carrier.toLowerCase()}] ${orderId}: ${message}`);
  const to = process.env.ADMIN_ALERT_EMAIL;
  if (!to) return;
  const html = layout(`Atenção: envio ${carrier}`, `<p>${esc(message)}</p>${button(`${SITE.url}/admin/orders/${orderId}`, "Abrir no admin")}`);
  return send(null, to, `[${carrier}] ${orderId}: ${message.slice(0, 80)}`, html, "shipping_issue");
}

/** An incoming call the team did not answer, handled by the AI assistant: the team should call back. */
export async function sendInboundCallAlert(from: string) {
  const to = process.env.ADMIN_ALERT_EMAIL;
  if (!to) return;
  const who = from || "número desconhecido";
  const html = layout("Chamada atendida pela assistente", `<p>Ninguém atendeu uma chamada de <b>${esc(who)}</b> e a assistente virtual atendeu. Ligue de volta; a conversa está no Telnyx (AI Assistants → Conversations).</p>`);
  return send(null, to, `[Chamada] ${who}: atendida pela assistente, ligar de volta`, html, "inbound_call");
}

export async function sendAddonConfirmation(o: Order, a: OrderAddon) {
  if (!o.email) return;
  const locale = localeOf(o);
  const t = getDict(locale).email;
  const html = layout(
    t.addonTitle,
    `<p>${fmt(t.hello, { name: esc((o.customerName ?? "").split(" ")[0]) })}</p>
<p>${html_(fmt(t.addonText, { id: esc(o.id) }))}</p>
<p style="background:#F6EFE2;padding:12px 14px;border-left:3px solid #C8A253"><strong>${esc(addonLabel(o, a))}</strong><br>${moneyFor(locale)(a.amountCents)} ${t.addonVat}</p>
<p>${t.addonSame}</p>`,
    locale,
  );
  return send(o, o.email, fmt(t.addonSubject, { id: o.id }), html, "addon_confirmation");
}

/** Marketing e-mails with their own layout (Black Friday welcome sequence, lib/bf-welcome). */
export async function sendMarketingEmail(to: string, subject: string, html: string, kind: string) {
  return send(null, to, subject, html, kind);
}

/** Portugal HR callers: one offer e-mail written on the admin screen. Replies come back to the shop inbox. */
export async function sendOfferEmail(to: string, subject: string, html: string, attachments: Attachment[] = []) {
  return send(null, to, subject, html, "pt_offer", attachments);
}
