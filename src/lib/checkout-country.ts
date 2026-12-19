import { isCountry, type Country } from "./markets";

/**
 * Delivery country a reopened checkout must switch to: the one the landing page passed (?c=BE) when it differs from the
 * saved checkout's and is offered here, else null (keep the saved one).
 *
 * A visitor who opened /nl before (Netherlands) and now comes from /nl?c=BE (an ad aimed at Belgium) reopens the same
 * saved checkout: without this it stayed on the Netherlands and offered iDEAL instead of Bancontact.
 */
export function linkCountrySwitch(linkCountry: string | null | undefined, savedCountry: unknown, offered: readonly Country[]): Country | null {
  const c = linkCountry?.toUpperCase();
  if (!isCountry(c) || c === savedCountry || !offered.includes(c)) return null;
  return c;
}
