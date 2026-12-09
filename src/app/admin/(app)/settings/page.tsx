import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { lisbonDate, zonedDate } from "@/lib/time";
import { BF_OFFER_BUNDLES, BF_OFFER_IDS, BF_OFFERS, bfBoxCost, bfCostsFor, bfOfferEnabled } from "@/lib/black-friday";
import { settingsAction, ga4TestAction, cttTestAction, cttSenderAction, ebookAction, shipheroSettingsAction, shipheroWebhooksAction } from "../../actions";
import { SHIPHERO_ITEM_LABEL, SHIPHERO_WEBHOOKS, shipheroConfigured, shipheroProducts, shipheroWebhookSecrets, shipheroWebhooks } from "@/lib/shiphero";
import { EBOOK_LOCALES } from "@/lib/ebook";
import { ActionForm, Submit } from "../../ui";
import { OutboundCallsSection } from "./outbound-calls";
import { COUNTRIES, MARKETS } from "@/lib/markets";
import { PER_BOX_FLOOR_CENTS } from "@/lib/settings-defaults";

export default async function SettingsPage() {
  await requireAdmin({ role: "admin" });
  const s = await getSettings();
  const cutoff = new Date(s.cutoff_at);
  const time = cutoff.toLocaleTimeString("pt-PT", { timeZone: "Europe/Lisbon", hour: "2-digit", minute: "2-digit", hour12: false });
  const bf = s.black_friday;
  const bfCut = new Date(bf.cutoff_at);
  const bfTime = bfCut.toLocaleTimeString("pt-PT", { timeZone: "Europe/Madrid", hour: "2-digit", minute: "2-digit", hour12: false });
  const eur = (c: number) => (c / 100).toFixed(2).replace(".", ",");
  return (
    <div className="max-w-2xl">
      <h1 className="font-serif text-3xl font-semibold">Settings</h1>
      <ActionForm action={settingsAction} className="mt-4 space-y-5 rounded-lg border bg-white p-5 text-sm">
        <div id="delivery" className="scroll-mt-16" aria-hidden />
        <fieldset>
          <legend className="font-semibold">Christmas delivery cutoff (Lisbon time)</legend>
          <div className="mt-2 flex gap-3">
            <input type="date" name="cutoff_date" defaultValue={lisbonDate(cutoff)} className="rounded border p-2" />
            <input type="time" name="cutoff_time" defaultValue={time} className="rounded border p-2" />
          </div>
        </fieldset>
        <label className="flex items-center gap-2 font-semibold">
          <input type="checkbox" name="sales_open" defaultChecked={s.sales_open} className="h-4 w-4" /> Sales open
        </label>
        <fieldset>
          <legend className="font-semibold">After the cutoff</legend>
          <label className="mt-2 flex items-center gap-2"><input type="radio" name="post_cutoff_mode" value="closed" defaultChecked={s.post_cutoff_mode === "closed"} /> Close orders (shows WhatsApp contact)</label>
          <label className="mt-1 flex items-center gap-2"><input type="radio" name="post_cutoff_mode" value="after_christmas" defaultChecked={s.post_cutoff_mode === "after_christmas"} /> Keep selling with an &quot;Entrega após o Natal&quot; notice</label>
        </fieldset>
        <label className="block font-semibold">Announcement bar, pt-PT (one item per line)
          <textarea name="announcement" rows={4} defaultValue={s.announcement.join("\n")} className="mt-1 w-full rounded border p-2 font-normal" />
        </label>
        <label className="block font-semibold">Delivery text (pt-PT)
          <input name="delivery_text" defaultValue={s.delivery_text} className="mt-1 w-full rounded border p-2 font-normal" />
        </label>
        <div id="countries" className="scroll-mt-16" aria-hidden />
        <fieldset className="rounded border p-3">
          <legend className="px-1 font-semibold">Countries (markets)</legend>
          <p className="text-xs text-muted">
            Portugal ships from the Douro (CTT, MB WAY, Multibanco). Germany, the Netherlands and Belgium ship from the Belgian warehouse and pay with Stripe (iDEAL and Bancontact must be enabled in the
            Stripe dashboard). Open a country only once excise duty and VAT for it are sorted. Logged-in admins always see every country open, to test.
          </p>
          <table className="mt-2 w-full text-left text-xs">
            <thead>
              <tr className="text-muted">
                <th className="py-1">Country</th>
                <th>Open</th>
                <th>Delivery days (shown)</th>
                <th>Own cutoff (optional)</th>
              </tr>
            </thead>
            <tbody>
              {COUNTRIES.map((c) => {
                const m = s.markets?.[c] ?? { enabled: false, delivery_days: "", cutoff_at: null };
                return (
                  <tr key={c} className="border-t">
                    <td className="py-1.5 font-semibold">
                      {c} · {MARKETS[c].locales.join("/")}
                    </td>
                    <td>
                      <input type="checkbox" name={`mk_${c}_enabled`} defaultChecked={m.enabled} className="h-4 w-4" />
                    </td>
                    <td>
                      <input name={`mk_${c}_days`} defaultValue={m.delivery_days} placeholder={c === "PT" ? "2 a 4" : "e.g. 2-4"} className="w-24 rounded border p-1.5" />
                    </td>
                    <td>
                      <input type="date" name={`mk_${c}_cutoff`} defaultValue={m.cutoff_at ? lisbonDate(new Date(m.cutoff_at)) : ""} className="rounded border p-1.5" />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="mt-1 text-xs text-muted">Delivery days are inserted in the copy of that country&apos;s language (&quot;Delivery in 2-4 working days&quot;). Empty: no delivery time is shown. Own cutoff: 23:59 Lisbon time that day; empty = the cutoff above.</p>
        </fieldset>
        <div id="black-friday" className="scroll-mt-16" aria-hidden />
        <fieldset className="rounded border p-3">
          <legend className="px-1 font-semibold">Black Friday (Germany, Spain, Portugal, Netherlands, Belgium)</legend>
          <p className="text-xs text-muted">
            Pages /de/black-friday and /es/black-friday (one link for ads: /black-friday, it picks the language). Separate from the Christmas markets above: it sells in its
            countries while switched on and until its cutoff (the countdown runs to it). Prices of the 1, 2 and 3 box options: Admin → Products (bf1, bf2, bf3).
          </p>
          <label className="mt-2 flex items-center gap-2"><input type="checkbox" name="bf_enabled" defaultChecked={bf.enabled} className="h-4 w-4" /> Black Friday orders open</label>
          {/* Offers built but switched off (BfOffer.hidden): no page, checkout or orders until ticked here (off by default). */}
          {BF_OFFER_IDS.filter((id) => BF_OFFERS[id].hidden).map((id) => (
            <label key={id} className="mt-1 flex items-center gap-2">
              <input type="checkbox" name={`bf_on_${id}`} defaultChecked={bfOfferEnabled(bf, id)} className="h-4 w-4" /> {BF_OFFERS[id].contentName} on sale (page /{BF_OFFERS[id].locales.join("|")}/black-friday/{BF_OFFERS[id].path})
              <span className="text-xs text-amber-700">off by default: switch on only once its contents, photos, ShipHero SKU and wine cost are set</span>
            </label>
          ))}
          <div className="mt-2 flex flex-wrap items-end gap-3">
            <label>Cutoff (Berlin / Madrid time)
              <span className="mt-1 flex gap-2">
                <input type="date" name="bf_cutoff_date" defaultValue={zonedDate(bfCut, "Europe/Madrid")} className="rounded border p-2" />
                <input type="time" name="bf_cutoff_time" defaultValue={bfTime} className="rounded border p-2" />
              </span>
            </label>
            <label>Delivery days (shown)<input name="bf_days" defaultValue={bf.delivery_days} className="mt-1 block w-20 rounded border p-2" /></label>
            <label className="flex items-center gap-1"><input type="checkbox" name="bf_DE" defaultChecked={bf.countries.includes("DE")} /> DE</label>
            <label className="flex items-center gap-1"><input type="checkbox" name="bf_ES" defaultChecked={bf.countries.includes("ES")} /> ES</label>
            <label className="flex items-center gap-1"><input type="checkbox" name="bf_PT" defaultChecked={bf.countries.includes("PT")} /> PT</label>
            {/* NL and BE sell Poço do Canto and Galhofa: without these boxes, saving the form closed them (26/11/2026). */}
            <label className="flex items-center gap-1"><input type="checkbox" name="bf_NL" defaultChecked={bf.countries.includes("NL")} /> NL</label>
            <label className="flex items-center gap-1"><input type="checkbox" name="bf_BE" defaultChecked={bf.countries.includes("BE")} /> BE</label>
            <label>VAT DE %<input name="bf_vat_DE" defaultValue={bf.vat_percent.DE ?? 19} className="mt-1 block w-16 rounded border p-2" /></label>
            <label>VAT ES %<input name="bf_vat_ES" defaultValue={bf.vat_percent.ES ?? 21} className="mt-1 block w-16 rounded border p-2" /></label>
            <label>VAT PT %<input name="bf_vat_PT" defaultValue={bf.vat_percent.PT ?? 13} className="mt-1 block w-16 rounded border p-2" /></label>
          </div>
          <p className="mt-3 text-xs font-semibold">Costs per box (€, without recoverable VAT), for Admin → Finance</p>
          <div className="mt-1 flex flex-wrap gap-3 text-xs">
            <label>Wine<input name="bf_c_wine" defaultValue={eur(bf.costs.wine_cents)} className="mt-1 block w-20 rounded border p-1.5 text-sm" /></label>
            <label>Shipping box<input name="bf_c_box" defaultValue={eur(bf.costs.shipping_box_cents)} className="mt-1 block w-20 rounded border p-1.5 text-sm" /></label>
            <label>Transport to Belgium<input name="bf_c_transport" defaultValue={eur(bf.costs.transport_cents)} className="mt-1 block w-20 rounded border p-1.5 text-sm" /></label>
            <label>Handling<input name="bf_c_handling" defaultValue={eur(bf.costs.handling_cents)} className="mt-1 block w-20 rounded border p-1.5 text-sm" /></label>
            <label>Delivery<input name="bf_c_delivery" defaultValue={eur(bf.costs.delivery_cents)} className="mt-1 block w-20 rounded border p-1.5 text-sm" /></label>
            <span className="self-end pb-2 font-semibold">= €{eur(bfBoxCost(bf))} / box</span>
          </div>
          {(["burbujas", "poco", "pocoeu", "galhofa", "sekt", "chedade", "chedabe", "galhofagift"] as const).map((id) => {
            const c = bfCostsFor(bf, id);
            const o = BF_OFFERS[id];
            return (
              <div key={id} className="mt-3">
                <p className="text-xs font-semibold">
                  {o.productName[o.locales[0]]} ({o.countries.join(", ")} · page /{o.locales.join("|")}/black-friday/{o.path}, options {BF_OFFER_BUNDLES[id].map((b) => b.key).join(", ")}): costs per box{o.hidden ? "" : ` of ${o.bottlesPerBox} bottles`}
                  {c.wine_cents === 0 && <span className="ml-1 text-amber-700">· wine cost not set: Finance overstates its profit</span>}
                </p>
                <div className="mt-1 flex flex-wrap gap-3 text-xs">
                  <label>Wine<input name={`bf_${id}_wine`} defaultValue={eur(c.wine_cents)} className="mt-1 block w-20 rounded border p-1.5 text-sm" /></label>
                  <label>Shipping box<input name={`bf_${id}_box`} defaultValue={eur(c.shipping_box_cents)} className="mt-1 block w-20 rounded border p-1.5 text-sm" /></label>
                  <label>Transport<input name={`bf_${id}_transport`} defaultValue={eur(c.transport_cents)} className="mt-1 block w-20 rounded border p-1.5 text-sm" /></label>
                  <label>Handling<input name={`bf_${id}_handling`} defaultValue={eur(c.handling_cents)} className="mt-1 block w-20 rounded border p-1.5 text-sm" /></label>
                  <label>Delivery<input name={`bf_${id}_delivery`} defaultValue={eur(c.delivery_cents)} className="mt-1 block w-20 rounded border p-1.5 text-sm" /></label>
                  <span className="self-end pb-2 font-semibold">= €{eur(bfBoxCost(bf, id))} / box</span>
                </div>
              </div>
            );
          })}
        </fieldset>
        <label className="block font-semibold">Stock cap in boxes (optional)
          <input name="stock_cap" type="number" min={0} defaultValue={s.stock_cap_boxes ?? ""} placeholder="no limit" className="mt-1 w-40 rounded border p-2 font-normal" />
          <span className="block text-xs font-normal text-muted">When paid boxes reach this number, the site shows &quot;Esgotado&quot; (sold out).</span>
        </label>
        <label className="block font-semibold">E-book preview pages (bucket keys, one per line)
          <textarea name="ebook_previews" rows={4} defaultValue={(s.ebook_previews ?? []).join("\n")} placeholder="public/ebook/page-1.jpg" className="mt-1 w-full rounded border p-2 font-mono text-xs font-normal" />
          <span className="block text-xs font-normal text-muted">Generated with npm run ebook:previews. Empty: the site shows illustrated cards.</span>
        </label>
        <label className="flex items-center gap-2 font-semibold">
          <input type="checkbox" name="recovery_enabled" defaultChecked={s.recovery_enabled} className="h-4 w-4" /> Abandoned-checkout follow-up (20 min message, AI call at 2 h in call hours, final email next day)
        </label>
        <label className="flex items-center gap-2 font-semibold">
          <input type="checkbox" name="bf_welcome_enabled" defaultChecked={s.bf_welcome_enabled} className="h-4 w-4" /> Black Friday welcome sequence (one email a day from signup until the Black Friday cutoff; Admin → Messages)
        </label>
        <label className="flex items-center gap-2 pl-6">
          <input type="checkbox" name="bf_welcome_backfill" defaultChecked={s.bf_welcome_backfill} className="h-4 w-4" /> Also people who signed up in the last 10 days (with marketing consent)
        </label>
        <div id="offers" className="scroll-mt-16" aria-hidden />
        <fieldset className="rounded border p-3">
          <legend className="px-1 font-semibold">Exit popup and discount code</legend>
          <label className="flex items-center gap-2"><input type="checkbox" name="exit_popup_enabled" defaultChecked={s.exit_popup_enabled} className="h-4 w-4" /> Show exit-intent popup</label>
          <div className="mt-2 flex flex-wrap gap-3">
            <label>Code<input name="lead_code" defaultValue={s.lead_code} className="mt-1 block w-32 rounded border p-2 font-mono uppercase" /></label>
            <label>Discount %<input name="lead_discount_percent" type="number" min={0} max={30} defaultValue={s.lead_discount_percent} className="mt-1 block w-24 rounded border p-2" /></label>
            <label>Valid up to (boxes)<input name="lead_code_max_qty" type="number" min={1} max={10} defaultValue={s.lead_code_max_qty} className="mt-1 block w-24 rounded border p-2" /></label>
            <label>Step-2 code (mobile number: + free shipping)<input name="lead_plus_code" defaultValue={s.lead_plus_code} placeholder="empty = no step 2" className="mt-1 block w-40 rounded border p-2 font-mono uppercase" /></label>
          </div>
          <p className="mt-1 text-xs text-muted">The discount never takes a bundle below the €{(PER_BOX_FLOOR_CENTS / 100).toFixed(2)} per-box floor. Portuguese page only. The code keeps working even if the popup is off.</p>
        </fieldset>
        <fieldset className="rounded border p-3">
          <legend className="px-1 font-semibold">One-time offer (before payment)</legend>
          <label className="flex items-center gap-2"><input type="checkbox" name="upsell_enabled" defaultChecked={s.upsell_enabled} className="h-4 w-4" /> Show the one-time offer when the customer clicks Pay</label>
          <p className="mt-1 text-xs text-muted">Main offer (automatic): one more Trilogia box at the next tier price. Extra products shown below it:</p>
          {s.upsell_products.map((p, i) => (
            <div key={p.key} className="mt-2 grid gap-2 rounded border p-2 sm:grid-cols-[1fr_90px_90px_70px]">
              <input type="hidden" name={`up_key_${i}`} value={p.key} />
              <label className="text-xs">Name<input name={`up_name_${i}`} defaultValue={p.name} className="mt-1 block w-full rounded border p-1.5 text-sm" /></label>
              <label className="text-xs">Price €<input name={`up_price_${i}`} defaultValue={(p.price_cents / 100).toFixed(2).replace(".", ",")} className="mt-1 block w-full rounded border p-1.5 text-sm" /></label>
              <label className="text-xs">Was €<input name={`up_compare_${i}`} defaultValue={(p.compare_cents / 100).toFixed(2).replace(".", ",")} className="mt-1 block w-full rounded border p-1.5 text-sm" /></label>
              <label className="flex items-center gap-1 pt-5 text-xs"><input type="checkbox" name={`up_active_${i}`} defaultChecked={p.active} /> Active</label>
              <label className="text-xs sm:col-span-4">Description (pt-PT)<input name={`up_desc_${i}`} defaultValue={p.description} className="mt-1 block w-full rounded border p-1.5 text-sm" /></label>
              <label className="text-xs sm:col-span-4">Photo URL (https://… or /path; empty = no photo)<input name={`up_image_${i}`} defaultValue={p.image ?? ""} className="mt-1 block w-full rounded border p-1.5 text-sm" /></label>
            </div>
          ))}
        </fieldset>
        <fieldset className="rounded border p-3">
          <legend className="px-1 font-semibold">Printed gift card (checkout order bump)</legend>
          <label className="flex items-center gap-2"><input type="checkbox" name="gc_enabled" defaultChecked={s.gift_card.enabled} className="h-4 w-4" /> Offer the printed card in the checkout (unticked by default, as EU law requires)</label>
          <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
            <label>Price €<input name="gc_price" defaultValue={(s.gift_card.price_cents / 100).toFixed(2).replace(".", ",")} className="mt-1 block w-full rounded border p-1.5 text-sm" /></label>
            <label>Cost per card €<input name="gc_cost" defaultValue={(s.gift_card.cost_cents / 100).toFixed(2).replace(".", ",")} className="mt-1 block w-full rounded border p-1.5 text-sm" /></label>
            <label>VAT %<input name="gc_vat" defaultValue={String(s.gift_card.vat_percent)} className="mt-1 block w-full rounded border p-1.5 text-sm" /></label>
          </div>
          <p className="mt-1 text-xs text-muted">Cards to print: Admin → Gift cards. Cost and VAT feed the profit in Finance.</p>
        </fieldset>
        <div id="reviews" className="scroll-mt-16" aria-hidden />
        <label className="block font-semibold">Real customer reviews (one per line: Name | City | Text | Source)
          <textarea name="reviews" rows={4} defaultValue={(s.reviews ?? []).map((r) => [r.name, r.city ?? "", r.text, r.source ?? ""].join(" | ")).join("\n")} placeholder="Ana | Porto | Chegou impecável, a caixa é linda. | Google" className="mt-1 w-full rounded border p-2 font-normal" />
          <span className="block text-xs font-normal text-muted">Only real reviews (EU law). Shown on the checkout page; empty = hidden.</span>
        </label>
        <Submit>Save settings</Submit>
      </ActionForm>

      <section className="mt-6 space-y-3 rounded-lg border bg-white p-5 text-sm">
        <div id="ebook" className="scroll-mt-16" aria-hidden />
        <h2 className="font-semibold">Gift e-book (Sabores de Portugal)</h2>
        <p className="text-xs text-muted">One PDF per language. Customers get the edition in their language (confirmation email and thank-you page), and the landing page shows the guide in that language. Portuguese is always offered. <a href="/admin/ebook" className="underline">E-book check</a> shows which PDF each language really gets.</p>
        <ActionForm action={ebookAction} className="flex flex-wrap items-end gap-2">
          <label>Language
            <select name="locale" className="mt-1 block rounded border p-2">
              {EBOOK_LOCALES.map((l) => {
                const f = s.ebook_files?.[l];
                const on = l === "pt" || (s.ebook_locales ?? []).includes(l);
                const file = f ? `${(f.bytes / 1048576).toFixed(1)} MB, ${new Date(f.uploaded_at).toLocaleDateString("pt-PT", { timeZone: "Europe/Lisbon" })}` : l === "pt" ? "original" : "no PDF";
                return <option key={l} value={l}>{`${l.toUpperCase()} · ${file} · ${on ? "offered" : "off"}`}</option>;
              })}
            </select>
          </label>
          <label>PDF (for upload)<input type="file" name="file" accept="application/pdf" className="mt-1 block text-xs file:mr-3 file:cursor-pointer file:rounded file:border file:border-night file:bg-white file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-night hover:file:bg-paper-2" /></label>
          <Submit name="action" value="upload">Upload</Submit>
          <Submit name="action" value="on" className="!bg-white !text-night border">Offer</Submit>
          <Submit name="action" value="off" className="!bg-white !text-night border">Turn off</Submit>
        </ActionForm>
      </section>
      <ShipheroSection sh={s.shiphero} />

      <ActionForm action={cttSenderAction} className="mt-6 space-y-3 rounded-lg border bg-white p-5 text-sm">
        <div id="ctt" className="scroll-mt-16" aria-hidden />
        <h2 className="font-semibold">CTT: collection address</h2>
        <p className="text-xs text-muted">
          Where CTT collects the parcels (the sender on every transport guide). Leave address, postal code and town empty to use the sender address CTT has for
          our contract. CTT checks that the postal code exists. Saved here, not in Railway.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">Sender name<input name="name" defaultValue={s.ctt_sender.name} className="mt-1 w-full rounded border p-2" /></label>
          <label className="block">Contact person<input name="contact" defaultValue={s.ctt_sender.contact} placeholder="optional" className="mt-1 w-full rounded border p-2" /></label>
          <label className="block sm:col-span-2">Address (street, number, floor)<input name="address" defaultValue={s.ctt_sender.address} placeholder="empty = CTT's address for the contract" className="mt-1 w-full rounded border p-2" /></label>
          <label className="block">Postal code<input name="postalCode" defaultValue={s.ctt_sender.postalCode} placeholder="5050-237" className="mt-1 w-full rounded border p-2" /></label>
          <label className="block">Town<input name="city" defaultValue={s.ctt_sender.city} className="mt-1 w-full rounded border p-2" /></label>
          <label className="block">Phone<input name="phone" defaultValue={s.ctt_sender.phone} placeholder="+351 …" className="mt-1 w-full rounded border p-2" /></label>
          <label className="block">E-mail<input name="email" type="email" defaultValue={s.ctt_sender.email} className="mt-1 w-full rounded border p-2" /></label>
        </div>
        <label className="flex items-start gap-2">
          <input type="checkbox" name="fragile" defaultChecked={s.ctt_fragile} className="mt-0.5 h-4 w-4" />
          <span>
            <strong>Fragile</strong> on every shipment: CTT handles the parcels by hand, not by the sorting machines. Recommended by CTT for bottles; it adds a fee
            per their price list.
          </span>
        </label>
        <Submit>Save CTT settings</Submit>
      </ActionForm>
      <ActionForm action={cttTestAction} className="mt-6 space-y-3 rounded-lg border bg-white p-5 text-sm">
        <h2 className="font-semibold">CTT: test the API connection</h2>
        <p className="text-muted">
          With the CTT Expresso keys in Railway (CTTX_AUTH_ID…): a tracking query and the list of anything missing. Otherwise (e-commerce API):
          asks CTT for a token and reads the account settings and carriers. Nothing is created at CTT.
          Uses CTT_APP_ID, CTT_PUBLIC_KEY and CTT_SECRET_KEY from Railway; to try another application id without changing Railway, type it below.
        </p>
        <label className="block">
          <span className="text-xs font-semibold">Application id to test (optional)</span>
          <input name="app_id" placeholder="empty = CTT_APP_ID" className="mt-1 w-full max-w-xs rounded border p-2" />
        </label>
        <Submit>Test CTT connection</Submit>
      </ActionForm>

      <div id="calls" className="scroll-mt-16" aria-hidden />
      <OutboundCallsSection />

      <ActionForm action={ga4TestAction} className="mt-6 space-y-3 rounded-lg border bg-white p-5 text-sm">
        <div id="analytics" className="scroll-mt-16" aria-hidden />
        <h2 className="font-semibold">Google Analytics: server connection</h2>
        <p className="text-muted">
          Purchases reach GA4 from the server (Measurement Protocol). This sends one test event, <code>server_check</code>, the same way.
          GA4 accepts any secret silently, so the check is seeing it in GA4 → Admin → DebugView.
        </p>
        <Submit>Send test event</Submit>
      </ActionForm>
    </div>
  );
}

/** Belgian warehouse: automatic sending, and the ShipHero SKU of each box type (picked from the warehouse's products). */
async function ShipheroSection({ sh }: { sh: Awaited<ReturnType<typeof getSettings>>["shiphero"] }) {
  const connected = shipheroConfigured();
  let products: Awaited<ReturnType<typeof shipheroProducts>> = [];
  let problem: string | null = null;
  let hooks: { name: string; url: string }[] = [];
  const signed = (await shipheroWebhookSecrets()).length > 0;
  if (connected) {
    try {
      [products, hooks] = await Promise.all([shipheroProducts(), shipheroWebhooks()]);
    } catch (e) {
      problem = e instanceof Error ? e.message : String(e);
    }
  }
  return (
    <>
    <ActionForm action={shipheroSettingsAction} className="mt-6 space-y-3 rounded-lg border bg-white p-5 text-sm">
      <div id="shiphero" className="scroll-mt-16" aria-hidden />
      <h2 className="font-semibold">Belgian warehouse (ShipHero)</h2>
      <p className="text-xs text-muted">
        Paid orders to Germany, the Netherlands and Belgium are created in ShipHero; when the warehouse ships, the order becomes “shipped” and the customer gets the tracking link.{" "}
        {connected ? "Connected." : "Not connected yet: set SHIPHERO_REFRESH_TOKEN (Third-Party Developer user) in Railway."}
      </p>
      {problem && <p className="text-xs text-xmas">ShipHero: {problem}</p>}
      <label className="flex items-center gap-2"><input type="checkbox" name="enabled" defaultChecked={sh.enabled} /> Send paid orders automatically</label>
      <label className="block">Shop name in ShipHero<input name="shop_name" defaultValue={sh.shop_name} className="mt-1 block w-60 rounded border p-1.5" /></label>
      <datalist id="shiphero-skus">{products.map((p) => <option key={p.sku} value={p.sku}>{p.name}{p.onHand != null ? ` · ${p.onHand} in stock` : ""}</option>)}</datalist>
      <div className="grid gap-2 sm:grid-cols-2">
        {(Object.keys(SHIPHERO_ITEM_LABEL) as (keyof typeof SHIPHERO_ITEM_LABEL)[]).map((k) => {
          const p = products.find((x) => x.sku === sh.skus[k]);
          return (
            <label key={k} className="block text-xs">
              {SHIPHERO_ITEM_LABEL[k]}
              <input name={`sku_${k}`} list="shiphero-skus" defaultValue={sh.skus[k] ?? ""} placeholder="SKU" className="mt-1 block w-full rounded border p-1.5 text-sm" />
              {sh.skus[k] && products.length > 0 && <span className={p ? "text-muted" : "text-xmas"}>{p ? `${p.name}${p.onHand != null ? ` · ${p.onHand} in stock` : ""}` : "not found in ShipHero"}</span>}
            </label>
          );
        })}
      </div>
      {products.length > 0 && <p className="text-xs text-muted">{products.length} products in ShipHero: start typing to pick a SKU.</p>}
      <Submit>Save ShipHero settings</Submit>
    </ActionForm>
    <ShipheroWebhooksSection hooks={hooks} signed={signed} />
    </>
  );
}

/** Shipping updates (tracking → "shipped" + customer email) need ShipHero's webhooks on this site. */
function ShipheroWebhooksSection({ hooks, signed }: { hooks: { name: string; url: string }[]; signed: boolean }) {
  const ours = SHIPHERO_WEBHOOKS.every((n) => hooks.some((h) => h.name === n && h.url.endsWith("/api/webhooks/shiphero")));
  return (
    <ActionForm action={shipheroWebhooksAction} className="mt-3 space-y-2 rounded-lg border bg-white p-5 text-sm">
      <h3 className="font-semibold">Shipping updates from the warehouse</h3>
      <p className="text-xs text-muted">
        {ours && signed ? "Connected: shipments mark the order shipped and email the tracking link." : "Not connected: press the button once (after the deploy) so ShipHero tells us when an order ships."}
      </p>
      <Submit>{ours ? "Reconnect shipping updates" : "Connect shipping updates"}</Submit>
    </ActionForm>
  );
}
