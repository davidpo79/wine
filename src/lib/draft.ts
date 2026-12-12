// In-house checkout ("draft" order): created when /checkout opens, autosaved field by field,
// paid through ifthenpay (MB WAY, card, Apple/Google Pay, Multibanco). The order row is the single source of truth.
import { and, eq } from "drizzle-orm";
import { phoneDigits } from "./phone-digits";
import { normalizeEmail } from "./email-normalize";
import { db, schema } from "@/db";
import type { Bundle, Order, OrderAddon, Utm } from "@/db/schema";
import { catalogForBundle, paidBoxes, salesState, canBuy } from "./catalog";
import { bfOfferEnabled, bfOfferFor, bfOpen, bottlesPerBox, isBfBundle } from "./black-friday";
import { getSettings } from "./settings";
import type { Settings } from "./settings-defaults";
import { checkoutMethods } from "./payments";
import { logOrderEvent, nextOrderId } from "./orders";
import { normalizeCode, promoDiscountCents, promoShippingCents } from "./promo";
import { resumeToken, scheduleRecovery, verifyResumeToken } from "./recovery";
import { normalizePhone } from "./leads";
import { getDict } from "./i18n";
import { isCountry, isLocale, MARKETS, normalizePhoneFor, normalizePostal, PHONE_OPTIONAL, postalValid, type Country, type Locale } from "./markets";
import { fmt } from "./i18n/rich";
import { bfKeyHasMarketPrice, bfMarketPrice, MARKET_BUNDLE_PRICES, pickBundle } from "./market-pricing";

const orderCountry = (o: Pick<Order, "country">): Country => (isCountry(o.country) ? o.country : "PT");
const orderLocale = (o: Pick<Order, "locale">): Locale => (isLocale(o.locale) ? o.locale : "pt");

export const draftToken = resumeToken;

export type Amounts = { subtotal: number; discount: number; shipping: number; total: number; promoCode: string | null };

export function computeAmounts(bundle: Bundle, settings: Settings, promo: string | null | undefined): Amounts {
  // Black Friday prices are final: the Christmas codes (exit popup, lead emails) do not apply to them.
  // Only the Black Friday popup code (a fixed amount off the order) applies to them.
  if (isBfBundle(bundle.key)) {
    // Offers without popup code (the Galhofa gift box: Dutch Alcohol Act, owner's rule): no amount off, ever.
    const ok = !bfOfferFor(bundle.key)?.noPromo && !!settings.bf_lead_code && settings.bf_lead_amount_cents > 0 && normalizeCode(promo) === normalizeCode(settings.bf_lead_code);
    const discount = ok ? Math.max(0, Math.min(settings.bf_lead_amount_cents, bundle.priceCents - 100)) : 0;
    const subtotal = bundle.priceCents - discount;
    return { subtotal, discount, shipping: bundle.shippingCents, total: subtotal + bundle.shippingCents, promoCode: discount ? normalizeCode(promo) : null };
  }
  const cfg = { code: settings.lead_code, percent: settings.lead_discount_percent, maxQty: settings.lead_code_max_qty, plusCode: settings.lead_plus_code };
  const discount = promoDiscountCents(bundle, cfg, promo);
  const shipping = promoShippingCents(bundle, cfg, promo);
  const promoCode = discount > 0 || shipping !== bundle.shippingCents ? normalizeCode(promo) : null;
  const subtotal = bundle.priceCents - discount;
  return { subtotal, discount, shipping, total: subtotal + shipping, promoCode };
}

export type DraftCtx = { utm: Utm | null; fbp: string | null; fbc: string | null; externalId?: string | null; gaClientId: string | null; ip: string | null; ua: string | null; consentTracking: boolean };

export async function createDraft(input: { bundleKey: string; promo?: string; isGift?: boolean; giftMessage?: string; eventId?: string; locale?: Locale; country?: Country }, ctx: DraftCtx) {
  const bf = isBfBundle(input.bundleKey);
  const locale = input.locale ?? "pt";
  const country = input.country ?? "PT";
  // Priced for the delivery country (the Trilogia in Spain has its own prices, see market-pricing.ts).
  const [catalog, settings, sold] = await Promise.all([catalogForBundle(input.bundleKey, country), getSettings(), paidBoxes()]);
  const cutoff = settings.markets?.[country]?.cutoff_at ?? settings.cutoff_at;
  // Black Friday has its own switch and cutoff (Settings → Black Friday), not the Christmas ones.
  // A switched-off offer (BfOffer.hidden, e.g. the Galhofa gift box) takes no orders until enabled in Admin → Settings.
  const offer = bfOfferFor(input.bundleKey);
  const open = bf ? bfOpen(settings.black_friday) && (!offer || bfOfferEnabled(settings.black_friday, offer)) : canBuy(salesState({ ...settings, cutoff_at: cutoff }, sold));
  if (!catalog || !catalog.bundles.length || !open) return { ok: false as const, status: 409, error: getDict(locale).checkout.errors.salesClosed };
  const bundle = pickBundle(catalog.bundles, input.bundleKey)!;
  const a = computeAmounts(bundle, settings, input.promo);
  const id = await nextOrderId();
  const [order] = await db
    .insert(schema.orders)
    .values({
      id,
      status: "pending_payment",
      bundleId: bundle.id,
      bundleKey: bundle.key,
      qtyBoxes: bundle.qty,
      subtotalCents: a.subtotal,
      discountCents: a.discount,
      promoCode: a.promoCode,
      shippingCents: a.shipping,
      totalCents: a.total,
      isGift: !!input.isGift,
      giftMessage: input.isGift ? (input.giftMessage ?? "").slice(0, 200) || null : null,
      consentTracking: ctx.consentTracking,
      // Reminders by message and calls about this unfinished order are on by default (David, 20/11/2026: the
      // checkbox is gone; the note under the email field says so, and "stop" in any message turns them off).
      // Newsletter / offers (consent_marketing) still need an explicit opt-in.
      consentMessages: true,
      consentCalls: true,
      utm: ctx.utm,
      fbp: ctx.fbp,
      fbc: ctx.fbc,
      externalId: ctx.externalId ?? null,
      eventId: input.eventId ?? null,
      clientIp: ctx.consentTracking ? ctx.ip : null,
      userAgent: ctx.consentTracking ? ctx.ua : null,
      gaClientId: ctx.gaClientId,
      shippingAddress: { country },
      country,
      locale,
    })
    .returning();
  await logOrderEvent(id, "checkout_opened", { bundle_key: bundle.key, total_cents: a.total });
  return { ok: true as const, order };
}

export type DraftPatch = Partial<{
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  address1: string;
  address2: string;
  postalCode: string;
  city: string;
  nif: string;
  isGift: boolean;
  giftMessage: string;
  consentMessages: boolean;
  consentCalls: boolean;
  bundleKey: string;
  promo: string;
  giftCard: boolean; // order bump: printed Christmas card with the message
  country: Country; // delivery country (only open markets are accepted at payment)
}>;

export const GIFT_CARD_SKU = "gift-card";

/** A Portuguese landline typed without +351 ("21 234 5678"): accepted as a contact number (MB WAY asks for its own). */
const ptLandline = (v: string) => {
  const d = phoneDigits(v).replace(/^(\+|00)351/, "");
  return /^2\d{8}$/.test(d) ? `+351${d}` : null;
};
const clip = (v: unknown, n: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]/g, " ").slice(0, n) : undefined);

/**
 * Whether the abandoned-checkout follow-ups start for this order: once we can reach the person (email + phone), in any
 * language the site speaks (email, SMS and WhatsApp follow the order's language; each step keeps its own rules: the
 * AI call only for pt and ru orders on +351 numbers, WhatsApp only in an approved template language).
 */
export function shouldScheduleRecovery(settings: Pick<Settings, "recovery_enabled">, o: Pick<Order, "locale" | "recoveryScheduledAt" | "email" | "phone"> & { country?: string | null }) {
  // Where the phone is optional, the e-mail alone starts them (the SMS/WhatsApp/call steps skip an order without one).
  const reachable = o.phone || (o.country && (PHONE_OPTIONAL as readonly string[]).includes(o.country));
  return !!(settings.recovery_enabled && isLocale(o.locale) && !o.recoveryScheduledAt && o.email && reachable && /@/.test(o.email));
}

/** Autosave: stores whatever was typed (lightly cleaned). Final validation happens in validateForPayment. */
export async function updateDraft(order: Order, patch: DraftPatch) {
  const set: Partial<typeof schema.orders.$inferInsert> = { lastSavedAt: new Date() };
  if (patch.country !== undefined && isCountry(patch.country)) set.country = patch.country;
  const country = (set.country as Country | undefined) ?? orderCountry(order);
  if (patch.email !== undefined) set.email = normalizeEmail(clip(patch.email, 160) ?? "").slice(0, 160) || null;
  if (patch.phone !== undefined) set.phone = (country === "PT" ? (normalizePhone(patch.phone) ?? ptLandline(patch.phone)) : normalizePhoneFor(patch.phone, country)) ?? (clip(patch.phone, 30)?.trim() || null);
  if (patch.firstName !== undefined || patch.lastName !== undefined) {
    const [f0, ...l0] = (order.customerName ?? "").split(" ");
    const first = patch.firstName !== undefined ? clip(patch.firstName, 60)!.trim() : f0;
    const last = patch.lastName !== undefined ? clip(patch.lastName, 80)!.trim() : l0.join(" ");
    set.customerName = [first, last].filter(Boolean).join(" ") || null;
  }
  const addr = { ...(order.shippingAddress ?? {}) };
  let addrChanged = false;
  for (const [k, field, n] of [["address1", "line1", 120], ["address2", "line2", 120], ["postalCode", "postal_code", 10], ["city", "city", 60]] as const) {
    const v = patch[k];
    if (v !== undefined) {
      const clean = clip(v, n)?.trim() || null;
      (addr as Record<string, unknown>)[field] = field === "postal_code" && clean ? normalizePostal(clean, country) : clean;
      addrChanged = true;
    }
  }
  if (addrChanged || set.country || patch.firstName !== undefined || patch.lastName !== undefined) {
    addr.country = country;
    (addr as Record<string, unknown>).name = set.customerName ?? order.customerName;
    set.shippingAddress = addr;
    set.billingAddress = { line1: addr.line1, line2: addr.line2, postal_code: addr.postal_code, city: addr.city, country };
  }
  if (patch.nif !== undefined) set.nif = (patch.nif ?? "").replace(/\D/g, "").slice(0, 9) || null;
  if (patch.isGift !== undefined) set.isGift = patch.isGift;
  if (patch.giftMessage !== undefined) {
    // Keep the customer's line breaks (at most 4) for the printed card; strip other control characters.
    const m = String(patch.giftMessage).replace(/\r\n?/g, "\n").replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, " ").replace(/\n{3,}/g, "\n\n").slice(0, 200);
    const lines = m.split("\n");
    set.giftMessage = (lines.length > 5 ? [...lines.slice(0, 4), lines.slice(4).join(" ")].join("\n") : m).trim() || null;
  }
  if (patch.consentMessages !== undefined) {
    set.consentMessages = patch.consentMessages;
    set.consentMarketing = patch.consentMessages;
  }
  if (patch.consentCalls !== undefined) set.consentCalls = patch.consentCalls;

  // Bundle / promo / delivery country change: recompute amounts on the server, at the delivery country's prices
  // (the Trilogia in Spain has its own, see market-pricing.ts; so has the Galhofa box "douro6" in Spain and Portugal).
  // Only into or out of a market with its own price list (Spain): between the others the prices are the same.
  const countryMoved = set.country !== undefined && set.country !== order.country;
  const marketChanged =
    countryMoved &&
    (isBfBundle(order.bundleKey)
      ? bfMarketPrice(order.bundleKey, set.country)?.priceCents !== bfMarketPrice(order.bundleKey, order.country)?.priceCents
      : !!MARKET_BUNDLE_PRICES[set.country as Country] || (isCountry(order.country) && !!MARKET_BUNDLE_PRICES[order.country]));
  if (patch.bundleKey !== undefined || patch.promo !== undefined || marketChanged) {
    // Only within the order's product: a Trilogia order cannot become a Black Friday one, and the other way round.
    const [catalog, settings] = await Promise.all([catalogForBundle(order.bundleKey, country), getSettings()]);
    const wanted = patch.bundleKey ?? order.bundleKey;
    // A new market may not sell the chosen pack (1 box: Spain only; 6 boxes: not in Spain): then 2 boxes.
    const bundle = marketChanged && catalog ? pickBundle(catalog.bundles, wanted) : catalog?.bundles.find((b) => b.key === wanted && b.active);
    if (bundle) {
      const a = computeAmounts(bundle, settings, patch.promo !== undefined ? patch.promo : order.promoCode);
      Object.assign(set, { bundleId: bundle.id, bundleKey: bundle.key, qtyBoxes: bundle.qty, subtotalCents: a.subtotal, discountCents: a.discount, promoCode: a.promoCode, shippingCents: a.shipping, totalCents: a.total });
      // The extra-box offer is priced from the current tier: drop it if the tier or its price changes.
      if (bundle.key !== order.bundleKey || bundle.priceCents !== order.subtotalCents + order.discountCents) {
        await db.delete(schema.orderAddons).where(and(eq(schema.orderAddons.orderId, order.id), eq(schema.orderAddons.status, "pending"), eq(schema.orderAddons.kind, "boxes")));
      }
    }
  }

  // Order bump: printed card. A pending add-on paid with the order; ticking it also marks the order as a gift.
  if (patch.giftCard !== undefined) {
    await db.delete(schema.orderAddons).where(and(eq(schema.orderAddons.orderId, order.id), eq(schema.orderAddons.status, "pending"), eq(schema.orderAddons.sku, GIFT_CARD_SKU)));
    const settings = await getSettings();
    // Printed in Portugal: not offered for parcels from the Belgian warehouse.
    if (patch.giftCard && settings.gift_card.enabled && MARKETS[country].warehouse === "douro") {
      await db.insert(schema.orderAddons).values({ orderId: order.id, kind: "card", sku: GIFT_CARD_SKU, label: "Cartão de Natal impresso com mensagem", qty: 1, boxes: 0, amountCents: settings.gift_card.price_cents });
      set.isGift = true;
    }
  }

  const [updated] = await db.update(schema.orders).set(set).where(eq(schema.orders.id, order.id)).returning();

  // Abandoned-checkout follow-up starts once we can reach the person (email + phone).
  const settings = await getSettings();
  if (shouldScheduleRecovery(settings, updated) && updated.email) {
    await db.update(schema.orders).set({ recoveryScheduledAt: new Date() }).where(eq(schema.orders.id, order.id));
    await scheduleRecovery(order.id, updated.email).catch((e) => console.error("[recovery] schedule", e));
  }
  return updated;
}

/**
 * The Trilogia price of an order must be the one of its delivery country: a Spanish order pays the Spanish prices and
 * an order to any other country cannot keep them (nor the 1-box pack, sold in Spain only). Pure: `bundles` must be
 * those of the order's country (catalogForBundle(key, country)). Returns the corrected bundle and amounts, or null when
 * the stored price is already right. Only the pack and its base price are compared (not the promo code). Markets
 * without their own price list are checked only for a pack they do not sell or a market-list price (an order moved out
 * of Spain): any other order there is left exactly as it was before per-market prices.
 */
export function marketPriceFix(order: Pick<Order, "bundleKey" | "subtotalCents" | "discountCents" | "promoCode" | "country">, bundles: Bundle[], settings: Settings) {
  const base = order.subtotalCents + order.discountCents;
  // Black Friday: only the keys with a market price (the Galhofa box "douro6": Spain and Portugal 45 / 75 / 99 €, the
  // German and Russian pages the bundles table's 68,50 / 129 / 185 €). Same pack, at its delivery country's price.
  if (isBfBundle(order.bundleKey)) {
    if (!bfKeyHasMarketPrice(order.bundleKey)) return null;
    const bundle = bundles.find((b) => b.key === order.bundleKey && b.active);
    if (!bundle || bundle.priceCents === base) return null;
    return { bundle, amounts: computeAmounts(bundle, settings, order.promoCode) };
  }
  const sold = bundles.find((b) => b.key === order.bundleKey && b.active);
  const ownList = isCountry(order.country) && !!MARKET_BUNDLE_PRICES[order.country];
  const otherMarketPrice = Object.values(MARKET_BUNDLE_PRICES).some((m) => m?.[order.bundleKey]?.priceCents === base);
  if (!ownList && sold && !otherMarketPrice) return null;
  const bundle = pickBundle(bundles, order.bundleKey);
  if (!bundle) return null;
  if (bundle.key === order.bundleKey && bundle.priceCents === base) return null;
  return { bundle, amounts: computeAmounts(bundle, settings, order.promoCode) };
}

/** Before payment: re-prices a draft whose stored price is not its delivery country's (see marketPriceFix). */
export async function enforceMarketPrice(order: Order): Promise<{ order: Order; changed: boolean }> {
  if (isBfBundle(order.bundleKey) && !bfKeyHasMarketPrice(order.bundleKey)) return { order, changed: false };
  const [catalog, settings] = await Promise.all([catalogForBundle(order.bundleKey, order.country), getSettings()]);
  const fix = catalog ? marketPriceFix(order, catalog.bundles, settings) : null;
  if (!fix) return { order, changed: false };
  const { bundle, amounts: a } = fix;
  const [updated] = await db
    .update(schema.orders)
    .set({ bundleId: bundle.id, bundleKey: bundle.key, qtyBoxes: bundle.qty, subtotalCents: a.subtotal, discountCents: a.discount, promoCode: a.promoCode, shippingCents: a.shipping, totalCents: a.total })
    .where(eq(schema.orders.id, order.id))
    .returning();
  // The extra-box offer was priced from the old tier.
  await db.delete(schema.orderAddons).where(and(eq(schema.orderAddons.orderId, order.id), eq(schema.orderAddons.status, "pending"), eq(schema.orderAddons.kind, "boxes")));
  await logOrderEvent(order.id, "market_price_fix", { country: order.country, from_bundle: order.bundleKey, to_bundle: bundle.key, from_total: order.totalCents, to_total: a.total });
  return { order: updated ?? order, changed: true };
}

export type FieldErrors = Partial<Record<keyof DraftPatch, string>>;

/** Final check before payment, in the customer's language. `open`: countries taking orders (default: Portugal). */
export function validateForPayment(o: Order, open: Country[] = ["PT"]): FieldErrors {
  const e: FieldErrors = {};
  const t = getDict(orderLocale(o)).checkout.errors;
  const country = orderCountry(o);
  const a = o.shippingAddress ?? {};
  const [first, ...rest] = (o.customerName ?? "").split(" ");
  if (!open.includes(country)) e.country = t.country;
  if (!o.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(o.email)) e.email = t.email;
  if (!o.phone) {
    if (!PHONE_OPTIONAL.includes(country)) e.phone = t.phone;
  } else if (!(country === "PT" ? normalizePhone(o.phone) ?? ptLandline(o.phone) : normalizePhoneFor(o.phone, country))) e.phone = t.phone;
  if (!first) e.firstName = t.firstName;
  if (!rest.join(" ")) e.lastName = t.lastName;
  if (!a.line1 || a.line1.length < 4) e.address1 = t.address1;
  const pv = postalValid(a.postal_code ?? "", country);
  if (pv === "format") e.postalCode = fmt(t.postalFormat, { example: MARKETS[country].postalExample });
  else if (pv === "excluded") e.postalCode = t.postalExcluded;
  if (!a.city) e.city = t.city;
  if (country === "PT" && o.nif && !/^\d{9}$/.test(o.nif)) e.nif = t.nif;
  return e;
}

export const PAID_STATUSES = ["paid", "preparing", "shipped", "delivered", "refunded"];

function boxesLabel(o: Order, n: number) {
  const t = getDict(orderLocale(o)).upsell;
  return fmt(t.boxesLabel, { what: n === 1 ? t.whatOne : fmt(t.whatMany, { n }), bottles: n * bottlesPerBox(o.bundleKey) });
}

export function publicAmounts(o: Order, addons: OrderAddon[]) {
  const extras = addons.reduce((n, a) => n + a.amountCents, 0);
  return {
    subtotal: o.subtotalCents,
    discount: o.discountCents,
    shipping: o.shippingCents,
    total: o.totalCents + extras,
    promo: o.promoCode,
    // Box add-ons are labelled in the customer's language (the stored label is Portuguese, for the team).
    addons: addons.map((a) => ({ key: a.kind === "boxes" ? "boxes" : a.sku, label: a.kind === "boxes" ? boxesLabel(o, a.boxes) : a.label, amount: a.amountCents })),
  };
}

export function publicDraft(o: Order, addons: OrderAddon[]) {
  const [firstName, ...rest] = (o.customerName ?? "").split(" ");
  const a = o.shippingAddress ?? {};
  return {
    order_id: o.id,
    token: draftToken(o.id),
    methods: checkoutMethods(orderCountry(o)),
    country: orderCountry(o),
    locale: orderLocale(o),
    bundle_key: o.bundleKey,
    amounts: publicAmounts(o, addons),
    fields: {
      email: o.email ?? "",
      phone: o.phone ?? "",
      firstName: firstName ?? "",
      lastName: rest.join(" "),
      address1: a.line1 ?? "",
      address2: a.line2 ?? "",
      postalCode: a.postal_code ?? "",
      city: a.city ?? "",
      nif: o.nif ?? "",
      isGift: o.isGift,
      giftMessage: o.giftMessage ?? "",
      consentMessages: o.consentMessages,
      consentCalls: o.consentCalls,
      giftCard: addons.some((x) => x.sku === GIFT_CARD_SKU),
      country: orderCountry(o),
    },
  };
}

export async function loadDraft(o: string | null, t: string | null) {
  if (!o || !t || verifyResumeToken(t) !== o) return null;
  const [order] = await db.select().from(schema.orders).where(eq(schema.orders.id, o)).limit(1);
  return order ?? null;
}

