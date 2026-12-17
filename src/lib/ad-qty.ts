// An ad for "2 cartons · 75 €" should open its page with 2 cartons selected, not the 1-carton price (audit 17/12/2026).
// The link says so with ?q=2, or already does in its utm_content ("2box", "xmas_nl_3box"), so live ads need no change.

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

/** Number of boxes the link asks for, or null (then the page keeps its own default). */
export function qtyFromLink(sp: SP): number | null {
  const q = Number.parseInt(one(sp.q), 10);
  if (Number.isInteger(q) && q >= 1 && q <= 9) return q;
  const m = /(?:^|[_-])(\d)box(?:es)?(?:$|[_-])/i.exec(one(sp.utm_content));
  return m ? Number(m[1]) : null;
}
