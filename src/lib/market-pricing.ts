// Per-market prices of the Christmas Trilogia 2160 (the main shop). The `bundles` table holds the global prices
// (pairs, 08/12/2026: 2 boxes 79 €, 4 boxes 139 €, 6 boxes 189 €, the 1-box option off). A market listed here gets its
// own price list instead, applied everywhere a Trilogia price is shown or charged (landing page, checkout, the server
// price of the order, one-time offers).
//
// Spain (10/12/2026, David): the original prices come back for Spanish orders only: 1 box 49,90 €, 2 boxes 89,90 €,
// 4 boxes 149,70 € ("pay 3, get 4"), no 6-box option, delivery included. No reference (struck-through) price at all
// (EU Omnibus). Charged by the order's delivery country (ES); the Spanish page (es) shows them.
//
// Black Friday products are never touched (their bundles have their own keys and prices).
import type { Bundle } from "@/db/schema";
import { isCountry, type Country } from "./markets";

export type MarketBundlePrice = { priceCents: number; shippingCents: number; label: string; badge: string | null };

/** Keys not listed for a market are not sold there; listed keys are sold even if switched off globally (x1). */
// 13/12/2026 (David): the ad markets (Spain, the Netherlands, Belgium) sell the gift box at 1 box 25 €, 2 boxes 40 €,
// 4 boxes 75 €, VAT and delivery included. No reference price in these markets; Dutch pages read each pack by its price
// per box, never as a discount (Dutch Alcohol Act).
// 16/12/2026 (David): the same offer in Germany and Luxembourg (the German page sells to both) and in Portugal, so
// every market is on 25 / 40 / 75 €. The `bundles` table (79 / 139 / 189 €) only prices an order with no country.
export const MARKET_BUNDLE_PRICES: Partial<Record<Country, Record<string, MarketBundlePrice>>> = {
  PT: {
    x1: { priceCents: 2500, shippingCents: 0, label: "1 caixa · 3 garrafas", badge: null },
    x2: { priceCents: 4000, shippingCents: 0, label: "2 caixas · 6 garrafas", badge: "Mais escolhido" },
    x4: { priceCents: 7500, shippingCents: 0, label: "4 caixas · 12 garrafas", badge: "Pague 3, leve 4" },
  },
  ES: {
    x1: { priceCents: 2500, shippingCents: 0, label: "1 caja · 3 botellas", badge: null },
    x2: { priceCents: 4000, shippingCents: 0, label: "2 cajas · 6 botellas", badge: "Más elegido" },
    x4: { priceCents: 7500, shippingCents: 0, label: "4 cajas · 12 botellas", badge: "Paga 3, llévate 4" },
  },
  NL: {
    x1: { priceCents: 2500, shippingCents: 0, label: "1 doos · 3 flessen", badge: null },
    x2: { priceCents: 4000, shippingCents: 0, label: "2 dozen · 6 flessen", badge: "Meest gekozen" },
    x4: { priceCents: 7500, shippingCents: 0, label: "4 dozen · 12 flessen", badge: null },
  },
  BE: {
    x1: { priceCents: 2500, shippingCents: 0, label: "1 doos / boîte · 3 flessen / bouteilles", badge: null },
    x2: { priceCents: 4000, shippingCents: 0, label: "2 dozen / boîtes · 6 flessen / bouteilles", badge: null },
    x4: { priceCents: 7500, shippingCents: 0, label: "4 dozen / boîtes · 12 flessen / bouteilles", badge: null },
  },
  DE: {
    x1: { priceCents: 2500, shippingCents: 0, label: "1 Box · 3 Flaschen", badge: null },
    x2: { priceCents: 4000, shippingCents: 0, label: "2 Boxen · 6 Flaschen", badge: "Am beliebtesten" },
    x4: { priceCents: 7500, shippingCents: 0, label: "4 Boxen · 12 Flaschen", badge: null },
  },
  LU: {
    x1: { priceCents: 2500, shippingCents: 0, label: "1 Box / boîte · 3 Flaschen / bouteilles", badge: null },
    x2: { priceCents: 4000, shippingCents: 0, label: "2 Boxen / boîtes · 6 Flaschen / bouteilles", badge: null },
    x4: { priceCents: 7500, shippingCents: 0, label: "4 Boxen / boîtes · 12 Flaschen / bouteilles", badge: null },
  },
};

/** Markets that never show a reference (struck-through) price, not even in the one-time offer. */
export const NO_REFERENCE_PRICE: readonly Country[] = ["ES", "NL", "BE", "DE", "LU", "PT"];
export const noReferencePrice = (country: unknown) => isCountry(country) && NO_REFERENCE_PRICE.includes(country);

type PricedBundle = Pick<Bundle, "key" | "label" | "priceCents" | "compareAtCents" | "shippingCents" | "badge" | "active" | "sort">;

/**
 * The Trilogia bundles sold in a market. `all`: every bundle row of the product, switched off ones included (x1 is off
 * globally but sold in Spain). Without a market price list (or without a country): the active rows, as they are.
 */
export function bundlesForMarket<B extends PricedBundle>(all: B[], country?: string | null): B[] {
  const prices = isCountry(country) ? MARKET_BUNDLE_PRICES[country] : undefined;
  if (!prices) return all.filter((b) => b.active);
  return all
    .filter((b) => prices[b.key])
    .map((b) => {
      const p = prices[b.key]!;
      return { ...b, priceCents: p.priceCents, shippingCents: p.shippingCents, label: p.label, badge: p.badge, compareAtCents: null, active: true };
    })
    .sort((a, b) => a.sort - b.sort);
}

/**
 * The bundle an order of this market is priced with: the wanted key if sold there, else 2 boxes, else the first.
 * (A 1-box order moved from Spain to Portugal becomes 2 boxes; a 6-box order moved to Spain too.)
 */
export function pickBundle<B extends Pick<Bundle, "key" | "qty" | "active">>(bundles: B[], key: string | null | undefined): B | undefined {
  return bundles.find((b) => b.key === key && b.active) ?? bundles.find((b) => b.qty === 2) ?? bundles[0];
}

// Black Friday offers with per-market prices (10/12/2026, owner): the Galhofa 6-wine box ("douro6": bf1/bf2/bf3) on the
// Spanish page (/es/black-friday/galhofa) at 45 € (1 box), 75 € (2), 99 € (3), VAT and delivery included, no reference
// price. The same offer is the German Cheda page (/de/black-friday/cheda) and the Russian one: they keep the prices of
// the bundles table (68,50 / 129 / 185 €). Priced by the order's delivery country, like the Trilogia above: Spain, and
// Portugal (the Spanish page's buyers may send the box to a Portuguese address; the German and Russian pages deliver to
// Germany). Only listed keys change; other keys of the offer keep their own rows.
export type BfMarketPrice = { priceCents: number; shippingCents: number };
const GALHOFA_ES: Record<string, BfMarketPrice> = {
  bf1: { priceCents: 4500, shippingCents: 0 },
  bf2: { priceCents: 7500, shippingCents: 0 },
  bf3: { priceCents: 9900, shippingCents: 0 },
};
export const BF_MARKET_BUNDLE_PRICES: Partial<Record<Country, Record<string, BfMarketPrice>>> = { ES: GALHOFA_ES };

/** The market price of a Black Friday bundle key in a delivery country, or null (the bundles table's price applies). */
export const bfMarketPrice = (key: string | null | undefined, country?: string | null): BfMarketPrice | null =>
  (key && isCountry(country) ? BF_MARKET_BUNDLE_PRICES[country]?.[key] : undefined) ?? null;

/** Whether a Black Friday bundle key has its own price in some market (its orders are then re-priced by country). */
export const bfKeyHasMarketPrice = (key: string | null | undefined) => !!key && Object.values(BF_MARKET_BUNDLE_PRICES).some((m) => !!m?.[key]);

/**
 * The bundles of a Black Friday offer (active rows) priced for a delivery country: listed keys at the market's price,
 * without reference price; the others as they are. Without a country (or a list for it): the rows unchanged.
 */
export function bfBundlesForMarket<B extends PricedBundle>(rows: B[], country?: string | null): B[] {
  return rows.map((b) => {
    const p = bfMarketPrice(b.key, country);
    return p ? { ...b, priceCents: p.priceCents, shippingCents: p.shippingCents, compareAtCents: null } : b;
  });
}
