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
export const MARKET_BUNDLE_PRICES: Partial<Record<Country, Record<string, MarketBundlePrice>>> = {
  ES: {
    x1: { priceCents: 4990, shippingCents: 0, label: "1 caja · 3 botellas", badge: null },
    x2: { priceCents: 8990, shippingCents: 0, label: "2 cajas · 6 botellas", badge: "Más elegido" },
    x4: { priceCents: 14970, shippingCents: 0, label: "4 cajas · 12 botellas", badge: "Paga 3, llévate 4" },
  },
};

/** Markets that never show a reference (struck-through) price, not even in the one-time offer. */
export const NO_REFERENCE_PRICE: readonly Country[] = ["ES"];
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
