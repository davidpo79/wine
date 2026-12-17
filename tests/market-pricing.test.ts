import { test } from "node:test";
import assert from "node:assert/strict";
process.env.SESSION_SECRET = "x".repeat(40);
const { bundlesForMarket, bfBundlesForMarket, bfKeyHasMarketPrice, pickBundle, MARKET_BUNDLE_PRICES, noReferencePrice } = await import("../src/lib/market-pricing");
const { BF_BUNDLES, BF_OFFER_BUNDLES, BF_OFFERS, bfShowsReference } = await import("../src/lib/black-friday");
const { BF_COPY, bfCopyFor } = await import("../src/components/black-friday/copy");
const { bfCrossOffer } = await import("../src/lib/upsell");
const { bfPanel } = await import("../src/lib/bf-panels");
const { computeAmounts, marketPriceFix } = await import("../src/lib/draft");
const { boxesOffer } = await import("../src/lib/upsell");
const { dealOf } = await import("../src/lib/offers");
const { DEFAULT_SETTINGS } = await import("../src/lib/settings-defaults");
const { COUNTRIES } = await import("../src/lib/markets");
import type { Bundle, Order } from "../src/db/schema";

// The `bundles` rows of the Trilogia as in production since 08/12/2026 (scripts/seed.ts): 1 box switched off, pairs.
const row = (key: string, qty: number, priceCents: number, sort: number, active: boolean, badge: string | null = null): Bundle =>
  ({ id: sort, productId: 1, key, label: `${qty} caixas`, qty, priceCents, compareAtCents: null, shippingCents: 0, badge, sort, active }) as unknown as Bundle;
const ROWS: Bundle[] = [
  row("x1", 1, 4990, 1, false),
  row("x2", 2, 7900, 2, true),
  row("x4", 4, 13900, 3, true, "Mais escolhido"),
  row("x6", 6, 18900, 4, true, "Melhor preço por caixa"),
];
const settings = { ...DEFAULT_SETTINGS };

const AD_MARKETS = ["ES", "NL", "BE", "DE", "LU", "PT"] as const;
const OTHERS = COUNTRIES.filter((c) => !(AD_MARKETS as readonly string[]).includes(c));

test("Every market (17/12/2026): 2 boxes 40 €, 4 boxes 75 €, no single box, delivery included, no reference price", () => {
  for (const c of AD_MARKETS) {
    const m = bundlesForMarket(ROWS, c);
    assert.deepEqual(m.map((b) => [b.key, b.qty, b.priceCents, b.shippingCents, b.compareAtCents, b.active]), [
      ["x2", 2, 4000, 0, null, true],
      ["x4", 4, 7500, 0, null, true],
    ], c);
    assert.ok(!m.some((b) => b.key === "x6" || b.key === "x1"), `no 1 or 6 boxes in ${c}`);
    assert.deepEqual(m.map((b) => b.id), [2, 3]); // orders keep pointing at the real rows
    assert.ok(noReferencePrice(c), c);
    assert.deepEqual(m.map((b) => computeAmounts(b, settings, null).total), [4000, 7500], c);
    assert.ok(m.every((b) => b.badge !== "Paga 3, llévate 4" && b.badge !== "Pague 3, leve 4"), `no "pay 3, get 4" without a single box in ${c}`);
  }
  const es = bundlesForMarket(ROWS, "ES");
  assert.ok(es.every((b) => /caja/.test(b.label)), "Spanish labels");
  assert.ok(bundlesForMarket(ROWS, "NL").every((b) => /doos|dozen/.test(b.label)), "Dutch labels");
  assert.ok(bundlesForMarket(ROWS, "DE").every((b) => /Box/.test(b.label)), "German labels");
  assert.deepEqual(OTHERS, [], "no market keeps the global prices");
  assert.ok(bundlesForMarket(ROWS, "PT").every((b) => /caixa/.test(b.label)), "Portuguese labels");
  // No single box to compare with: each pack reads by its price per box, never "pay 3, get 4" or "2nd box for 15 €".
  const single = es.find((b) => b.qty === 1)?.priceCents ?? 0;
  assert.deepEqual(es.map((b) => [dealOf(b, single).paid, dealOf(b, single).nextBoxCents, dealOf(b, single).perBoxCents]), [[null, null, 2000], [null, null, 1875]]);
  // Dutch pages read each pack by its price per box (no single-box comparison): never a discount.
  const nl = dealOf(bundlesForMarket(ROWS, "NL")[1], 0);
  assert.deepEqual([nl.saving, nl.percent, nl.paid, nl.perBoxCents], [0, 0, null, 1875]);
});

test("An order with no market keeps the bundles table's prices exactly", () => {
  for (const c of [...OTHERS, undefined, null, "XX"]) {
    const b = bundlesForMarket(ROWS, c);
    assert.deepEqual(b, ROWS.filter((x) => x.active), String(c));
    assert.deepEqual(b.map((x) => x.priceCents), [7900, 13900, 18900]);
    assert.ok(!noReferencePrice(c));
  }
  assert.deepEqual(Object.keys(MARKET_BUNDLE_PRICES).sort(), [...COUNTRIES].sort());
});

test("The 1-box pack is sold in no market (17/12/2026: two boxes per carton)", () => {
  for (const c of COUNTRIES) assert.equal(bundlesForMarket(ROWS, c).some((b) => b.key === "x1"), false, c);
});

test("Server price of a new order follows its delivery country", () => {
  const price = (country: string, key: string) => {
    const b = pickBundle(bundlesForMarket(ROWS, country), key)!;
    return { key: b.key, total: computeAmounts(b, settings, null).total };
  };
  assert.deepEqual(price("ES", "x1"), { key: "x2", total: 4000 }); // an old 1-box ad link: 2 boxes
  assert.deepEqual(price("NL", "x2"), { key: "x2", total: 4000 });
  assert.deepEqual(price("BE", "x4"), { key: "x4", total: 7500 });
  assert.deepEqual(price("ES", "x6"), { key: "x2", total: 4000 }); // not sold there: 2 boxes
  assert.deepEqual(price("BE", "x6"), { key: "x2", total: 4000 });
  assert.deepEqual(price("PT", "x2"), { key: "x2", total: 4000 }); // Portugal since 16/12/2026
  assert.deepEqual(price("PT", "x6"), { key: "x2", total: 4000 });
  assert.deepEqual(price("DE", "x6"), { key: "x2", total: 4000 }); // Germany since 16/12/2026: no 6 boxes
  assert.deepEqual(price("DE", "x2"), { key: "x2", total: 4000 });
  assert.deepEqual(price("LU", "x4"), { key: "x4", total: 7500 });
  assert.deepEqual(price("PT", "x1"), { key: "x2", total: 4000 });
  assert.deepEqual(price("DE", "x1"), { key: "x2", total: 4000 });
});

test("Before payment: an order cannot keep another market's price", () => {
  const order = (bundleKey: string, subtotalCents: number) => ({ bundleKey, subtotalCents, discountCents: 0, promoCode: null });
  const fix = (country: string, o: ReturnType<typeof order>) => {
    const f = marketPriceFix({ ...o, country }, bundlesForMarket(ROWS, country), settings);
    return f && { key: f.bundle.key, total: f.amounts.total };
  };
  // A Portuguese cart started at the old prices: the new ones (16/12/2026).
  assert.deepEqual(fix("PT", order("x2", 7900)), { key: "x2", total: 4000 });
  assert.deepEqual(fix("PT", order("x6", 18900)), { key: "x2", total: 4000 });
  // Old prices on an order shipped to an ad market: the new ones.
  assert.deepEqual(fix("ES", order("x2", 8990)), { key: "x2", total: 4000 });
  assert.deepEqual(fix("NL", order("x4", 13900)), { key: "x4", total: 7500 });
  assert.deepEqual(fix("BE", order("x6", 18900)), { key: "x2", total: 4000 });
  assert.deepEqual(fix("DE", order("x2", 7900)), { key: "x2", total: 4000 }); // a German cart started at 79 €
  assert.deepEqual(fix("DE", order("x6", 18900)), { key: "x2", total: 4000 });
  // Already right: left alone.
  // An unpaid 1-box cart: moved to 2 boxes before payment.
  assert.deepEqual(fix("ES", order("x1", 2500)), { key: "x2", total: 4000 });
  assert.equal(fix("NL", order("x4", 7500)), null);
  assert.equal(fix("PT", order("x2", 4000)), null);
  assert.equal(fix("DE", order("x2", 4000)), null);
  // An order with no market at an older global price is left as it was before.
  assert.equal(fix("XX", order("x2", 8490)), null);
  // A promo order at the old 79 € base is re-priced too; the per-box floor leaves no promo discount at 40 €.
  const promo = marketPriceFix({ bundleKey: "x2", subtotalCents: 7400, discountCents: 500, promoCode: "NATAL5", country: "PT" }, bundlesForMarket(ROWS, "PT"), settings);
  assert.deepEqual(promo && [promo.bundle.key, promo.amounts.total], ["x2", 4000]);
  // Black Friday keys are never re-priced from the Trilogia's rows.
  assert.equal(marketPriceFix({ bundleKey: "bf1", subtotalCents: 1, discountCents: 0, promoCode: null, country: "ES" }, bundlesForMarket(ROWS, "ES"), settings), null);
});

test("One-time box offer: no reference price in any market; Dutch pages no 'pay 3, get 4'", () => {
  const o = (country: string, bundleKey: string, qtyBoxes: number, locale: string) => ({ country, bundleKey, qtyBoxes, locale }) as unknown as Order;
  for (const [c, l] of [["ES", "es"], ["NL", "nl"], ["BE", "nl"], ["BE", "fr"], ["DE", "de"], ["PT", "pt"]] as const) {
    const x = boxesOffer(o(c, "x2", 2, l), bundlesForMarket(ROWS, c))!;
    assert.equal(x.priceCents, 7500 - 4000, `${c} ${l}`);
    assert.equal(x.boxes, 2);
    assert.equal(x.compareCents, x.priceCents);
    assert.equal(x.percentOff, 0);
  }
  // No single box (17/12/2026): never a "2nd box for 15 €" offer; Dutch pages no "pay 3, get 4" wording on the next step.
  for (const [c, l] of [["NL", "nl"], ["BE", "nl"], ["BE", "fr"], ["ES", "es"]] as const) assert.equal(boxesOffer(o(c, "x1", 1, l), bundlesForMarket(ROWS, c)), null, `${c} ${l}`);
  const nl = boxesOffer(o("NL", "x2", 2, "nl"), bundlesForMarket(ROWS, "NL"))!;
  assert.doesNotMatch(`${nl.title} ${nl.description}`, /betalen|korting|%/i);
});

// ---- Black Friday offers, 10/12/2026 (owner) ----------------------------------------------------------------------
// The bundles rows as seeded (BF_BUNDLES: the Galhofa / Cheda box "douro6"; BF_OFFER_BUNDLES.pocoeu: Poço do Canto DE/NL/BE).
const bfRow = (b: (typeof BF_BUNDLES)[number], i: number): Bundle => ({ ...b, id: 100 + i, productId: 2, active: true }) as unknown as Bundle;
const DOURO6 = BF_BUNDLES.map(bfRow);
const POCOEU = BF_OFFER_BUNDLES.pocoeu.map(bfRow);

test("Galhofa box (douro6) delivered to Spain: 45 / 75 / 99 €, delivery included, no reference price", () => {
  for (const c of ["ES"]) {
    const es = bfBundlesForMarket(DOURO6, c);
    assert.deepEqual(es.map((b) => [b.key, b.qty, b.priceCents, b.shippingCents, b.compareAtCents]), [
      ["bf1", 1, 4500, 0, null],
      ["bf2", 2, 7500, 0, null],
      ["bf3", 3, 9900, 0, null],
    ], c);
    assert.deepEqual(es.map((b) => b.id), DOURO6.map((b) => b.id)); // orders keep pointing at the real rows
    assert.deepEqual(es.map((b) => computeAmounts(b, settings, null).total), [4500, 7500, 9900]);
  }
});

test("Galhofa box: Spain only; Portugal keeps the table prices", () => {
  assert.deepEqual(bfBundlesForMarket(DOURO6, "PT"), DOURO6);
});

test("Galhofa box: Spain only; the German Cheda page (and Russian, Germany) keeps 68,50 / 129 / 185 €", () => {
  assert.deepEqual(BF_BUNDLES.map((b) => b.priceCents), [6850, 12900, 18500]);
  for (const c of ["DE", "NL", "BE", "AT", undefined, null, "XX"]) {
    assert.deepEqual(bfBundlesForMarket(DOURO6, c), DOURO6, String(c));
  }
  // No other offer has market prices: Poço do Canto, Cheda BE, the Galhofa NL/BE box... keep their rows everywhere.
  for (const [id, rows] of Object.entries(BF_OFFER_BUNDLES)) {
    for (const b of rows) assert.ok(!bfKeyHasMarketPrice(b.key), `${id} ${b.key}`);
  }
  for (const c of ["ES", "PT", "DE", "NL", "BE"]) assert.deepEqual(bfBundlesForMarket(POCOEU, c), POCOEU, c);
  assert.ok(["bf1", "bf2", "bf3"].every((k) => bfKeyHasMarketPrice(k)));
});

test("Galhofa box: the order is charged its delivery country's price (prepare / pay)", () => {
  const fix = (country: string, bundleKey: string, subtotalCents: number, discountCents = 0, promoCode: string | null = null) => {
    const f = marketPriceFix({ bundleKey, subtotalCents, discountCents, promoCode, country }, bfBundlesForMarket(DOURO6, country), settings);
    return f && { key: f.bundle.key, total: f.amounts.total, compareAt: f.bundle.compareAtCents };
  };
  // A Spanish order still at the old (or the German) price: the Spanish one, same pack.
  assert.deepEqual(fix("ES", "bf1", 6850), { key: "bf1", total: 4500, compareAt: null });
  assert.deepEqual(fix("ES", "bf2", 12900), { key: "bf2", total: 7500, compareAt: null });
  assert.deepEqual(fix("ES", "bf3", 18500), { key: "bf3", total: 9900, compareAt: null });
  // A German order cannot keep the Spanish price.
  assert.deepEqual(fix("DE", "bf1", 4500), { key: "bf1", total: 6850, compareAt: null });
  assert.deepEqual(fix("DE", "bf3", 9900), { key: "bf3", total: 18500, compareAt: null });
  // Already right: left alone.
  assert.equal(fix("ES", "bf1", 4500), null);
  assert.equal(fix("ES", "bf2", 7500), null);
  assert.equal(fix("DE", "bf2", 12900), null);
  // The popup code (an amount off) keeps the base price: subtotal + discount.
  const promo = { ...settings, bf_lead_code: "BF5", bf_lead_amount_cents: 500 };
  assert.equal(marketPriceFix({ bundleKey: "bf1", subtotalCents: 4000, discountCents: 500, promoCode: "BF5", country: "ES" }, bfBundlesForMarket(DOURO6, "ES"), promo), null);
  const f = marketPriceFix({ bundleKey: "bf1", subtotalCents: 6350, discountCents: 500, promoCode: "BF5", country: "ES" }, bfBundlesForMarket(DOURO6, "ES"), promo)!;
  assert.deepEqual([f.amounts.subtotal, f.amounts.discount, f.amounts.total], [4000, 500, 4000]);
  // Offers without market prices are never re-priced here (Poço do Canto DE/NL/BE).
  assert.equal(marketPriceFix({ bundleKey: "bfq1", subtotalCents: 6000, discountCents: 0, promoCode: null, country: "NL" }, POCOEU, settings), null);
});

test("Galhofa box in Spain: the one-time offers follow the Spanish prices", () => {
  const o = (country: string, bundleKey: string, qtyBoxes: number, locale: string) => ({ country, bundleKey, qtyBoxes, locale }) as unknown as Order;
  // More boxes after 1 box: the 2nd box for 75 - 45 = 30 € in Spain, 129 - 68,50 = 60,50 € in Germany.
  assert.equal(boxesOffer(o("ES", "bf1", 1, "es"), bfBundlesForMarket(DOURO6, "ES"))!.priceCents, 3000);
  assert.equal(boxesOffer(o("DE", "bf1", 1, "de"), bfBundlesForMarket(DOURO6, "DE"))!.priceCents, 6050);
  // Sparkling buyers in Spain: the Galhofa box at its page price, no reference price.
  const x = bfCrossOffer({ bundleKey: "bfs1", country: "ES", locale: "es" })!;
  assert.deepEqual([x.priceCents, x.compareCents, x.percentOff], [4500, 4500, 0]);
});

test("Galhofa box: Spanish copy at 45 / 75 / 99 €, German and Russian copy unchanged", () => {
  assert.match(BF_COPY.es.metaTitle, /45 €/);
  assert.match(BF_COPY.es.metaDescription, /45 €.*75 €.*99 €/);
  assert.doesNotMatch(`${BF_COPY.es.metaTitle} ${BF_COPY.es.metaDescription}`, /68,50|129|185/);
  assert.match(BF_COPY.de.metaTitle, /68,50 €/);
  assert.match(BF_COPY.ru.metaTitle, /68,50 €/);
  // The Douro box never shows a reference price, in any language.
  for (const l of BF_OFFERS.douro6.locales) assert.equal(bfShowsReference("douro6", l), false, l);
});

test("Poço do Canto DE/NL/BE: 55 / 95 / 125 €, no reference price on its pages, copy at the new prices", () => {
  assert.deepEqual(POCOEU.map((b) => computeAmounts(b, settings, null).total), [5500, 9500, 12500]);
  for (const l of BF_OFFERS.pocoeu.locales) assert.equal(bfShowsReference("pocoeu", l), false, l);
  // No reference price on any Dutch page.
  for (const id of Object.keys(BF_OFFERS) as (keyof typeof BF_OFFERS)[]) assert.equal(bfShowsReference(id, "nl"), false, id);
  // The page bundles as the offer page builds them: no struck-through price.
  const shown = POCOEU.map((b) => ({ ...b, compareAtCents: bfShowsReference("pocoeu", "nl") ? b.compareAtCents : null }));
  assert.ok(shown.every((b) => b.compareAtCents === null));
  for (const l of ["de", "nl", "fr"] as const) {
    const c = bfCopyFor("pocoeu", l)!;
    const t = `${c.metaTitle} ${c.metaDescription}`;
    assert.match(t, /55/, l);
    assert.match(c.metaDescription, /95.*125/, l);
    assert.doesNotMatch(t, /\b60 €|€ 60\b|\b99 €|€ 99\b|135/, l);
    if (l === "nl") assert.doesNotMatch(t, /korting|in plaats van|normale prijs/i, l);
  }
  // Spain's Poço do Canto keeps its own page and prices.
  assert.deepEqual(BF_OFFER_BUNDLES.poco.map((b) => b.priceCents), [5500, 9500, 12500]);
});

test("Admin panels count the Galhofa box in Spain at 45 €, in Germany at 68,50 €", () => {
  const s = { black_friday: DEFAULT_SETTINGS.black_friday, cost_model: DEFAULT_SETTINGS.cost_model };
  const p = bfPanel("douro6", s, 6850);
  const vat = (c: string) => p.countries.find((x) => x.country === c)!.vat;
  // VAT of a 45 € Spanish box (21 %) and a 68,50 € German box (19 %).
  assert.equal(Math.round(vat("ES")), Math.round(4500 - 4500 / 1.21));
  assert.equal(Math.round(vat("DE")), Math.round(6850 - 6850 / 1.19));
});
