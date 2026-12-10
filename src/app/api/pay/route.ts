import { z } from "zod";
import { apiErrorsFor } from "@/lib/i18n";
import { enforceMarketPrice, loadDraft, publicAmounts, validateForPayment } from "@/lib/draft";
import { orderAddons } from "@/lib/payments";
import { startPayment } from "@/lib/payments";
import { getSettings } from "@/lib/settings";
import { countriesForOrder } from "@/lib/visitor";

// Starts the payment for the amount due (bundle + accepted one-time offer) with the chosen method.
export async function POST(req: Request) {
  const parsed = z
    .object({ o: z.string().max(40), t: z.string().max(80), method: z.enum(["mbway", "multibanco", "card", "wallet"]), phone: z.string().max(30).optional(), pmType: z.string().max(30).optional(), noPaypal: z.boolean().optional() })
    .safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Pedido inválido." }, { status: 400 });
  const order = await loadDraft(parsed.data.o, parsed.data.t);
  if (!order || order.status !== "pending_payment") return Response.json({ error: apiErrorsFor(order).orderUnavailable }, { status: 409 });
  const errors = validateForPayment(order, await countriesForOrder(order, await getSettings()));
  if (Object.keys(errors).length) return Response.json({ errors }, { status: 422 });
  // The price is the delivery country's (the Trilogia in Spain has its own): never charge another market's price.
  const fixed = await enforceMarketPrice(order);
  if (fixed.changed) return Response.json({ error: apiErrorsFor(order).priceChanged, bundle_key: fixed.order.bundleKey, amounts: publicAmounts(fixed.order, await orderAddons(order.id, ["pending"])) }, { status: 409 });
  const r = await startPayment(order, parsed.data.method, { phone: parsed.data.phone, token: parsed.data.t, pmType: parsed.data.pmType, noPaypal: parsed.data.noPaypal });
  if (!r.ok) return Response.json({ error: r.error }, { status: r.status });
  return Response.json(r);
}
