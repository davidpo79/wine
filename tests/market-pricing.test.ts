import { test } from "node:test";
import assert from "node:assert/strict";
process.env.SESSION_SECRET = "x".repeat(40);
const { bundlesForMarket, pickBundle, MARKET_BUNDLE_PRICES, noReferencePrice } = await import("../src/lib/market-pricing");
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
const OTHERS = COUNTRIES.filter((c) => c !== "ES");
const settings = { ...DEFAULT_SETTINGS };

test("Spain: the original Trilogia prices, 1/2/4 boxes, delivery included, no reference price", () => {
  const es = bundlesForMarket(ROWS, "ES");
  assert.deepEqual(es.map((b) => [b.key, b.qty, b.priceCents, b.shippingCents, b.compareAtCents, b.active]), [
    ["x1", 1, 4990, 0, null, true],
    ["x2", 2, 8990, 0, null, true],
    ["x4", 4, 14970, 0, null, true],
  ]);
  assert.equal(es.find((b) => b.key === "x4")!.badge, "Paga 3, llévate 4");
  assert.equal(es.find((b) => b.key === "x2")!.badge, "Más elegido");
  assert.ok(es.every((b) => /caja/.test(b.label)), "Spanish labels");
  assert.ok(!es.some((b) => b.key === "x6"), "no 6 boxes in Spain");
  // The ids of the real rows are kept (orders reference bundle_id).
  assert.deepEqual(es.map((b) => b.id), [1, 2, 3]);
  // 4 boxes read as "pay 3, get 4"; 2 boxes as "2nd box for 40 €".
  assert.equal(dealOf(es[2], es[0].priceCents).paid, 3);
  assert.equal(dealOf(es[1], es[0].priceCents).nextBoxCents, 4000);
  assert.ok(noReferencePrice("ES"));
});

test("Every other market (and no market) keeps the global prices exactly", () => {
  for (const c of [...OTHERS, undefined, null, "XX"]) {
    const b = bundlesForMarket(ROWS, c);
    assert.deepEqual(b, ROWS.filter((x) => x.active), String(c));
    assert.deepEqual(b.map((x) => x.priceCents), [7900, 13900, 18900]);
    assert.ok(!noReferencePrice(c));
  }
  assert.deepEqual(Object.keys(MARKET_BUNDLE_PRICES), ["ES"]);
});

test("The 1-box pack is sold in Spain only", () => {
  for (const c of COUNTRIES) assert.equal(bundlesForMarket(ROWS, c).some((b) => b.key === "x1"), c === "ES", c);
});

test("Server price of a new order follows its delivery country", () => {
  const price = (country: string, key: string) => {
    const b = pickBundle(bundlesForMarket(ROWS, country), key)!;
    return { key: b.key, total: computeAmounts(b, settings, null).total };
  };
  assert.deepEqual(price("ES", "x1"), { key: "x1", total: 4990 });
  assert.deepEqual(price("ES", "x2"), { key: "x2", total: 8990 });
  assert.deepEqual(price("ES", "x4"), { key: "x4", total: 14970 });
  assert.deepEqual(price("ES", "x6"), { key: "x2", total: 8990 }); // not sold in Spain: 2 boxes
  assert.deepEqual(price("PT", "x2"), { key: "x2", total: 7900 });
  assert.deepEqual(price("BE", "x4"), { key: "x4", total: 13900 });
  assert.deepEqual(price("DE", "x6"), { key: "x6", total: 18900 });
  assert.deepEqual(price("PT", "x1"), { key: "x2", total: 7900 }); // 1 box: Spain only
  assert.deepEqual(price("BE", "x1"), { key: "x2", total: 7900 });
});

test("Before payment: an order cannot keep another market's price", () => {
  const order = (bundleKey: string, subtotalCents: number) => ({ bundleKey, subtotalCents, discountCents: 0, promoCode: null });
  const fix = (country: string, o: ReturnType<typeof order>) => {
    const f = marketPriceFix({ ...o, country }, bundlesForMarket(ROWS, country), settings);
    return f && { key: f.bundle.key, total: f.amounts.total };
  };
  // Spanish prices on an order shipped to Portugal or Belgium: back to the global ones.
  assert.deepEqual(fix("PT", order("x2", 8990)), { key: "x2", total: 7900 });
  assert.deepEqual(fix("BE", order("x4", 14970)), { key: "x4", total: 13900 });
  assert.deepEqual(fix("BE", order("x1", 4990)), { key: "x2", total: 7900 });
  // Global prices on an order shipped to Spain: the Spanish ones.
  assert.deepEqual(fix("ES", order("x2", 7900)), { key: "x2", total: 8990 });
  assert.deepEqual(fix("ES", order("x6", 18900)), { key: "x2", total: 8990 });
  // Already right: left alone.
  assert.equal(fix("ES", order("x1", 4990)), null);
  assert.equal(fix("ES", order("x4", 14970)), null);
  assert.equal(fix("PT", order("x2", 7900)), null);
  assert.equal(fix("DE", order("x6", 18900)), null);
  // Other markets: an order at an older global price (not a Spanish one) is left as it was before.
  assert.equal(fix("PT", order("x2", 8490)), null);
  assert.equal(fix("NL", order("x4", 15990)), null);
  // A promo discount keeps the base price (subtotal + discount) and is not touched.
  assert.equal(marketPriceFix({ bundleKey: "x2", subtotalCents: 7400, discountCents: 500, promoCode: "NATAL5", country: "PT" }, bundlesForMarket(ROWS, "PT"), settings), null);
  // Black Friday orders are never re-priced here.
  assert.equal(marketPriceFix({ bundleKey: "bf1", subtotalCents: 1, discountCents: 0, promoCode: null, country: "ES" }, bundlesForMarket(ROWS, "ES"), settings), null);
});

test("One-time box offer: Spain shows no reference price; Portugal as before", () => {
  const o = (country: string, bundleKey: string, qtyBoxes: number, locale: string) => ({ country, bundleKey, qtyBoxes, locale }) as unknown as Order;
  const es = boxesOffer(o("ES", "x2", 2, "es"), bundlesForMarket(ROWS, "ES"))!;
  assert.equal(es.priceCents, 14970 - 8990);
  assert.equal(es.boxes, 2);
  assert.equal(es.compareCents, es.priceCents);
  assert.equal(es.percentOff, 0);
  const pt = boxesOffer(o("PT", "x2", 2, "pt"), bundlesForMarket(ROWS, "PT"))!;
  assert.equal(pt.priceCents, 13900 - 7900);
  assert.equal(pt.compareCents, 7900); // 2 boxes at the 2-box price per box, as before
});
