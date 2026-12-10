// Idempotent seed: inserts the product, bundles and default settings only if missing.
// Never overwrites values edited in the admin.
import "./load-env";
import { sql as pg, db, schema } from "../src/db";
import type { WineItem } from "../src/db/schema";
import { DEFAULT_SETTINGS } from "../src/lib/settings-defaults";
import { BF_BUNDLES, BF_OFFER_BUNDLES, BF_OFFERS, BF_PRODUCT_SLUG, BF_SLUGS } from "../src/lib/black-friday";
import { hash } from "@node-rs/argon2";
import { createHash } from "node:crypto";
import { and, eq, inArray, notInArray, sql } from "drizzle-orm";

const [existing] = await db.select().from(schema.products).where(notInArray(schema.products.slug, BF_SLUGS)).limit(1);
let productId = existing?.id;
if (!productId) {
  const [p] = await db
    .insert(schema.products)
    .values({
      slug: "trilogia-2160",
      name: "Trilogia 2160",
      shortDescription:
        "Rosé, Branco e Tinto Douro DOC, 2160 Onde Tudo Nasce da Martin Boutique Wines, em caixa de oferta.",
      wines: [
        { name: "2160 Onde Tudo Nasce Rosé", vintage: "2024", type: "rose", producer: "Martin Boutique Wines" },
        { name: "2160 Onde Tudo Nasce Branco", vintage: "2025", type: "branco", producer: "Martin Boutique Wines" },
        { name: "2160 Onde Tudo Nasce Tinto", vintage: "2023", type: "tinto", producer: "Martin Boutique Wines" },
      ],
      images: [],
    })
    .returning();
  productId = p.id;
  console.log("product created");
}

// Gift boxes sold in pairs, delivery included (pricing of 08/12/2026: 79 / 139 / 189 €; the 1-box option is off).
const bundles = [
  { key: "x1", label: "1 caixa · 3 garrafas", qty: 1, priceCents: 4990, compareAtCents: null, shippingCents: 0, badge: null, sort: 1, active: false },
  { key: "x2", label: "2 caixas · 6 garrafas", qty: 2, priceCents: 7900, compareAtCents: null, shippingCents: 0, badge: null, sort: 2 },
  { key: "x4", label: "4 caixas · 12 garrafas", qty: 4, priceCents: 13900, compareAtCents: null, shippingCents: 0, badge: "Mais escolhido", sort: 3 },
  { key: "x6", label: "6 caixas · 18 garrafas", qty: 6, priceCents: 18900, compareAtCents: null, shippingCents: 0, badge: "Melhor preço por caixa", sort: 4 },
];
await db
  .insert(schema.bundles)
  .values(bundles.map((b) => ({ ...b, productId: productId! })))
  .onConflictDoNothing();

// Black Friday 2026 box for Germany and Spain (29/10/2026): own product and bundles, added once.
let [bf] = await db.select().from(schema.products).where(eq(schema.products.slug, BF_PRODUCT_SLUG)).limit(1);
if (!bf) {
  [bf] = await db
    .insert(schema.products)
    .values({
      slug: BF_PRODUCT_SLUG,
      name: "Black Friday · 6 vinhos do Douro",
      shortDescription: "Caixa de 6 vinhos do Douro DOC: 3 tintos, 2 brancos e 1 rosé. Alemanha e Espanha, envio do armazém na Bélgica.",
      wines: [
        { name: "Galhofa Tinto", vintage: "2024", type: "tinto", producer: "Douro" },
        { name: "Galhofa Branco", vintage: "2025", type: "branco", producer: "Douro" },
        { name: "Galhofa Rosé", vintage: "2025", type: "rose", producer: "Douro" },
      ],
      images: [],
    })
    .returning();
  console.log("black friday product created");
}
await db
  .insert(schema.bundles)
  .values(BF_BUNDLES.map((b) => ({ ...b, productId: bf.id })))
  .onConflictDoNothing();

// Black Friday in Spain (16/11/2026): 3 bottles of D. Graça sparkling and 6 bottles of Poço do Canto Palhete 2019.
const OFFER_PRODUCTS: Record<"burbujas" | "poco" | "pocoeu" | "galhofa" | "sekt" | "chedade" | "chedabe" | "galhofagift", { name: string; shortDescription: string; wines: WineItem[] }> = {
  burbujas: {
    name: "Black Friday · Espumante D. Graça Bruto · 3 garrafas",
    shortDescription: "Caixa de 3 garrafas de espumante bruto D. Graça, Douro. Espanha.",
    wines: [{ name: "D. Graça Espumante Bruto", vintage: "", type: "branco", producer: "Douro" }],
  },
  poco: {
    name: "Black Friday · Poço do Canto Palhete 2019 · 6 garrafas",
    shortDescription: "Caixa de 6 garrafas de Poço do Canto Palhete 2019, tinto do Douro. Espanha.",
    wines: [{ name: "Poço do Canto Palhete", vintage: "2019", type: "tinto", producer: "Douro" }],
  },
  galhofa: {
    name: "Black Friday · Galhofa mix · 6 garrafas · NL/BE",
    shortDescription: "Caixa de 6 vinhos Galhofa, Douro DOC: 3 tintos, 2 brancos e 1 rosé. Países Baixos e Bélgica, armazém na Bélgica (UPS). 440 caixas.",
    wines: [
      { name: "Galhofa Tinto", vintage: "2024", type: "tinto", producer: "Douro" },
      { name: "Galhofa Branco", vintage: "2025", type: "branco", producer: "Douro" },
      { name: "Galhofa Rosé", vintage: "2025", type: "rose", producer: "Douro" },
    ],
  },
  sekt: {
    name: "Black Friday · Espumante D. Graça Bruto · 3 garrafas · DE",
    shortDescription: "Caixa de 3 garrafas de espumante bruto D. Graça, Douro. Alemanha, armazém na Bélgica (UPS). 336 caixas.",
    wines: [{ name: "D. Graça Espumante Bruto", vintage: "2022", type: "branco", producer: "Douro" }],
  },
  chedade: {
    name: "Black Friday · Cheda mix · 6 garrafas · DE 55 €",
    shortDescription: "Caixa de 6 vinhos Cheda, Douro DOC: 3 tintos, 2 brancos e 1 rosé. Alemanha a 55 € (teste de preço), armazém na Bélgica (UPS).",
    wines: [
      { name: "Cheda Tinto", vintage: "", type: "tinto", producer: "Douro" },
      { name: "Cheda Branco", vintage: "", type: "branco", producer: "Douro" },
      { name: "Cheda Rosé", vintage: "", type: "rose", producer: "Douro" },
    ],
  },
  chedabe: {
    name: "Cheda mix · 6 garrafas · BE",
    shortDescription: "Caixa de 6 vinhos Cheda, Douro DOC: 3 tintos, 2 brancos e 1 rosé. Bélgica (45 / 75 / 99 €), armazém na Bélgica (UPS).",
    wines: [
      { name: "Cheda Tinto", vintage: "", type: "tinto", producer: "Douro" },
      { name: "Cheda Branco", vintage: "", type: "branco", producer: "Douro" },
      { name: "Cheda Rosé", vintage: "", type: "rose", producer: "Douro" },
    ],
  },
  // Galhofa Christmas gift box (09/12/2026), switched off until enabled (BF_OFFERS.galhofagift.hidden).
  // TODO(contents): the wines of one gift box (name, year, type) once the owner gives them.
  galhofagift: {
    name: "Galhofa · caixa de Natal · NL/BE",
    shortDescription: "Caixa de oferta de Natal Galhofa, Douro DOC, vendida aos pares (2 / 4 / 6 caixas: 59 / 105 / 145 €). Países Baixos e Bélgica, armazém na Bélgica. 800 caixas.",
    wines: [],
  },
  pocoeu: {
    name: "Black Friday · Poço do Canto Palhete 2019 · 6 garrafas · DE/NL/BE",
    shortDescription: "Caixa de 6 garrafas de Poço do Canto Palhete 2019, tinto do Douro. Alemanha, Países Baixos e Bélgica, armazém na Bélgica (UPS). 440 caixas.",
    wines: [{ name: "Poço do Canto Palhete", vintage: "2019", type: "tinto", producer: "Douro" }],
  },
};
for (const id of ["burbujas", "poco", "pocoeu", "galhofa", "sekt", "chedade", "chedabe", "galhofagift"] as const) {
  const slug = BF_OFFERS[id].slug;
  let [p] = await db.select().from(schema.products).where(eq(schema.products.slug, slug)).limit(1);
  if (!p) {
    [p] = await db
      .insert(schema.products)
      .values({ slug, ...OFFER_PRODUCTS[id], images: [] })
      .returning();
    console.log(`black friday product created: ${slug}`);
  }
  await db
    .insert(schema.bundles)
    .values(BF_OFFER_BUNDLES[id].map((b) => ({ ...b, productId: p.id })))
    .onConflictDoNothing();
}

await db
  .insert(schema.settings)
  .values(Object.entries(DEFAULT_SETTINGS).map(([key, value]) => ({ key, value })))
  .onConflictDoNothing();

// One-time update, 18/11/2026 (David): the German Black Friday page sells the Cheda mix (Lavradores de Feitoria) from the
// Belgian warehouse at 68,50 €. Per box: wine 15 €, transport Portugal → Belgium 2,50 €, shipping box 2,50 €, handling
// 2 €, delivery to Germany 8,50 € (= 30,50 €; payment fees 3% and marketing come from Finance). Applied once, marked
// in settings, so later edits in Admin → Settings / Products are kept.
{
  const MARK = "patch_bf_cheda_de_20261118";
  const [done] = await db.select().from(schema.settings).where(eq(schema.settings.key, MARK));
  if (!done) {
    const [row] = await db.select().from(schema.settings).where(eq(schema.settings.key, "black_friday"));
    const cur = (row?.value ?? DEFAULT_SETTINGS.black_friday) as typeof DEFAULT_SETTINGS.black_friday;
    const value = { ...DEFAULT_SETTINGS.black_friday, ...cur, costs: { wine_cents: 1500, shipping_box_cents: 250, transport_cents: 250, handling_cents: 200, delivery_cents: 850 } };
    await db.insert(schema.settings).values({ key: "black_friday", value }).onConflictDoUpdate({ target: schema.settings.key, set: { value } });
    await db
      .update(schema.products)
      .set({
        name: "Black Friday · 6 vinhos do Douro (DE Cheda · ES Galhofa)",
        shortDescription: "Caixa de 6 vinhos do Douro DOC: 3 tintos, 2 brancos e 1 rosé. Alemanha: Cheda (Lavradores de Feitoria), armazém na Bélgica. Espanha: Galhofa, enviado de Lisboa.",
        wines: [
          { name: "Cheda Tinto (DE)", vintage: "", type: "tinto", producer: "Lavradores de Feitoria" },
          { name: "Cheda Branco (DE)", vintage: "", type: "branco", producer: "Lavradores de Feitoria" },
          { name: "Cheda Rosé (DE)", vintage: "", type: "rose", producer: "Lavradores de Feitoria" },
          { name: "Galhofa Tinto (ES)", vintage: "2024", type: "tinto", producer: "Douro" },
          { name: "Galhofa Branco (ES)", vintage: "2025", type: "branco", producer: "Douro" },
          { name: "Galhofa Rosé (ES)", vintage: "2025", type: "rose", producer: "Douro" },
        ],
      })
      .where(eq(schema.products.slug, BF_PRODUCT_SLUG));
    await db.update(schema.bundles).set({ priceCents: 6850, shippingCents: 0 }).where(eq(schema.bundles.key, "bf1"));
    await db.insert(schema.settings).values({ key: MARK, value: new Date().toISOString() });
    console.log("patch applied: Black Friday Germany = Cheda, 68,50 €, costs 30,50 €/box");
  }
}

// One-time update, 18/11/2026 (David): Black Friday also in the Netherlands and Belgium (Poço do Canto, VAT 21%), and
// orders open until Black Friday itself (27/11 23:59 CET instead of 25/11). Later edits in Admin → Settings are kept.
{
  const MARK = "patch_bf_nl_be_cutoff_20261118";
  const [done] = await db.select().from(schema.settings).where(eq(schema.settings.key, MARK));
  if (!done) {
    const [row] = await db.select().from(schema.settings).where(eq(schema.settings.key, "black_friday"));
    const cur = { ...DEFAULT_SETTINGS.black_friday, ...((row?.value ?? {}) as Partial<typeof DEFAULT_SETTINGS.black_friday>) };
    const value = {
      ...cur,
      countries: [...new Set([...cur.countries, "NL", "BE"] as const)],
      vat_percent: { ...cur.vat_percent, NL: 21, BE: 21 },
      cutoff_at: "2026-11-27T22:59:00Z",
    };
    await db.insert(schema.settings).values({ key: "black_friday", value }).onConflictDoUpdate({ target: schema.settings.key, set: { value } });
    await db.insert(schema.settings).values({ key: MARK, value: new Date().toISOString() });
    console.log("patch applied: Black Friday in NL and BE, orders until 27/11");
  }
}

// One-time update, 18/11/2026 (David): stock of the Belgian warehouse per the customs documents (e-DA PT 323854,
// invoices Vinilourenço FCT 2026/786 and Lavradores FA 2026/416 + 415): Cheda 500, Poço do Canto 360, Galhofa 360
// boxes; ShipHero SKUs D. Graça ×3 = 35600320722376, Trilogia 2160 = 55604086420020. Later admin edits are kept.
{
  const MARK = "patch_be_stock_customs_20261118";
  const [done] = await db.select().from(schema.settings).where(eq(schema.settings.key, MARK));
  if (!done) {
    const [bf] = await db.select().from(schema.settings).where(eq(schema.settings.key, "black_friday"));
    const cur = { ...DEFAULT_SETTINGS.black_friday, ...((bf?.value ?? {}) as Partial<typeof DEFAULT_SETTINGS.black_friday>) };
    const value = { ...cur, stock: { ...cur.stock, douro6: 500, pocoeu: 360, galhofa: 360, sekt: 336 } };
    await db.insert(schema.settings).values({ key: "black_friday", value }).onConflictDoUpdate({ target: schema.settings.key, set: { value } });
    const [sh] = await db.select().from(schema.settings).where(eq(schema.settings.key, "shiphero"));
    const shCur = { ...DEFAULT_SETTINGS.shiphero, ...((sh?.value ?? {}) as Partial<typeof DEFAULT_SETTINGS.shiphero>) };
    const shValue = { ...shCur, skus: { ...shCur.skus, dgraca_3: "35600320722376", trilogia_2160: "55604086420020" } };
    await db.insert(schema.settings).values({ key: "shiphero", value: shValue }).onConflictDoUpdate({ target: schema.settings.key, set: { value: shValue } });
    await db.insert(schema.settings).values({ key: MARK, value: new Date().toISOString() });
    console.log("patch applied: Belgian warehouse stock and SKUs from the customs documents");
  }
}

// One-time update, 19/11/2026 (David): the Christmas Trilogia 2160 pages (/de, /nl, /fr) sell in Germany, the
// Netherlands and Belgium, shipped from the Belgian warehouse (UPS, 2 working days), orders until the Christmas cutoff.
{
  const MARK = "patch_xmas_markets_de_nl_be_20261119";
  const [done] = await db.select().from(schema.settings).where(eq(schema.settings.key, MARK));
  if (!done) {
    const [row] = await db.select().from(schema.settings).where(eq(schema.settings.key, "markets"));
    const cur = { ...DEFAULT_SETTINGS.markets, ...((row?.value ?? {}) as Partial<typeof DEFAULT_SETTINGS.markets>) };
    const value = { ...cur };
    for (const c of ["DE", "NL", "BE"] as const) value[c] = { ...cur[c], enabled: true, delivery_days: cur[c]?.delivery_days || "2" };
    await db.insert(schema.settings).values({ key: "markets", value }).onConflictDoUpdate({ target: schema.settings.key, set: { value } });
    await db.insert(schema.settings).values({ key: MARK, value: new Date().toISOString() });
    console.log("patch applied: Christmas pages open in DE, NL and BE");
  }
}

// One-time update, 03/12/2026 (David): the Christmas Trilogia 2160 is back on Meta in Germany, the Netherlands and
// Belgium, orders until 22/12 23:59 (Brussels). Only these markets: Portugal keeps its own date.
{
  const MARK = "patch_xmas_de_nl_be_until_2212_20261203";
  const [done] = await db.select().from(schema.settings).where(eq(schema.settings.key, MARK));
  if (!done) {
    const [row] = await db.select().from(schema.settings).where(eq(schema.settings.key, "markets"));
    const cur = { ...DEFAULT_SETTINGS.markets, ...((row?.value ?? {}) as Partial<typeof DEFAULT_SETTINGS.markets>) };
    const value = { ...cur };
    for (const c of ["DE", "NL", "BE"] as const) value[c] = { ...cur[c], enabled: true, delivery_days: cur[c]?.delivery_days || "2", cutoff_at: "2026-12-22T22:59:00Z" };
    await db.insert(schema.settings).values({ key: "markets", value }).onConflictDoUpdate({ target: schema.settings.key, set: { value } });
    await db.insert(schema.settings).values({ key: MARK, value: new Date().toISOString() });
    console.log("patch applied: Christmas orders in DE, NL and BE until 22/12");
  }
}

// One-time update, 04/12/2026 (David): the Christmas Trilogia 2160 on Meta in Spain too (Spanish video), orders until
// 22/12 23:59 (Madrid). Spanish orders leave from the Douro with CTT Expresso, as on Black Friday.
{
  const MARK = "patch_xmas_es_until_2212_20261204";
  const [done] = await db.select().from(schema.settings).where(eq(schema.settings.key, MARK));
  if (!done) {
    const [row] = await db.select().from(schema.settings).where(eq(schema.settings.key, "markets"));
    const cur = { ...DEFAULT_SETTINGS.markets, ...((row?.value ?? {}) as Partial<typeof DEFAULT_SETTINGS.markets>) };
    const value = { ...cur, ES: { ...cur.ES, enabled: true, delivery_days: cur.ES?.delivery_days || "2", cutoff_at: "2026-12-22T22:59:00Z" } };
    await db.insert(schema.settings).values({ key: "markets", value }).onConflictDoUpdate({ target: schema.settings.key, set: { value } });
    await db.insert(schema.settings).values({ key: MARK, value: new Date().toISOString() });
    console.log("patch applied: Christmas orders in Spain until 22/12");
  }
}

// One-time update, 08/12/2026 (David and partner): the Holiday Gift Boxes go in pairs (2 per shipping carton) for the
// last two weeks before Christmas: 2 boxes 79 €, 4 boxes 139 €, 6 boxes 189 € (new x6), delivery included, no reference
// price; the 1-box option is switched off. Later edits in Admin → Products are kept.
{
  const MARK = "patch_xmas_pairs_79_139_189_20261208";
  const [done] = await db.select().from(schema.settings).where(eq(schema.settings.key, MARK));
  if (!done) {
    await db.update(schema.bundles).set({ active: false }).where(eq(schema.bundles.key, "x1"));
    for (const b of bundles.filter((x) => x.key !== "x1"))
      await db
        .update(schema.bundles)
        .set({ label: b.label, priceCents: b.priceCents, compareAtCents: null, shippingCents: 0, badge: b.badge, sort: b.sort, active: true })
        .where(eq(schema.bundles.key, b.key));
    // The top bar of the Portuguese page: "Pague 3, leve 4" is no longer an offer.
    const [ann] = await db.select().from(schema.settings).where(eq(schema.settings.key, "announcement"));
    if (Array.isArray(ann?.value)) {
      const value = (ann.value as string[]).map((x) => (/pague 3/i.test(x) ? "2, 4 ou 6 caixas" : x));
      await db.update(schema.settings).set({ value }).where(eq(schema.settings.key, "announcement"));
    }
    await db.insert(schema.settings).values({ key: MARK, value: new Date().toISOString() });
    console.log("patch applied: gift boxes in pairs, 79 / 139 / 189 €");
  }
}

// One-time, 19/11/2026 (David): paid orders to Germany, the Netherlands and Belgium that never reached ShipHero (paid
// before the integration went live on 18/11, or refused with "SKUs not found" before the products existed in ShipHero)
// are sent now, as the admin's "Send to ShipHero" button does. An order already in ShipHero is found and not created
// twice. The mark is set only when every order went through, so a failure is retried at the next deploy.
{
  const MARK = "patch_shiphero_resend_20261119";
  const [done] = await db.select().from(schema.settings).where(eq(schema.settings.key, MARK));
  const { shipheroConfigured } = await import("../src/lib/shiphero");
  if (!done && shipheroConfigured()) {
    const { sendToShiphero } = await import("../src/lib/shiphero-fulfilment");
    const rows = await db
      .select()
      .from(schema.orders)
      .where(and(inArray(schema.orders.country, ["DE", "NL", "BE"]), eq(schema.orders.status, "paid")));
    let failed = 0;
    for (const o of rows) {
      const r = await sendToShiphero(o, "resend 19/11");
      if ("error" in r) failed++;
      console.log(`shiphero resend ${o.id}: ${"error" in r ? r.error : r.ok}`);
    }
    if (!failed) await db.insert(schema.settings).values({ key: MARK, value: new Date().toISOString() });
    console.log(`patch: ${rows.length} paid DE/NL/BE orders sent to ShipHero, ${failed} failed`);
  }
}

// First admin bootstrap: only when no admin exists yet. Set ADMIN_EMAIL and ADMIN_INITIAL_PASSWORD in Railway,
// deploy once, log in, then delete ADMIN_INITIAL_PASSWORD. Later changes go through `npm run admin:create`.
const [anyAdmin] = await db.select({ id: schema.adminUsers.id }).from(schema.adminUsers).limit(1);
const bootEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const bootPw = process.env.ADMIN_INITIAL_PASSWORD;
if (!anyAdmin && bootEmail && bootPw) {
  if (bootPw.length < 12) {
    console.warn("ADMIN_INITIAL_PASSWORD must have at least 12 characters; admin not created");
  } else {
    await db.insert(schema.adminUsers).values({ email: bootEmail, passwordHash: await hash(bootPw, { memoryCost: 19456, timeCost: 2, parallelism: 1 }) });
    console.log(`admin created: ${bootEmail}`);
  }
}

// One-time password reset for an existing admin: set ADMIN_RESET_EMAIL and ADMIN_RESET_PASSWORD in Railway, let it
// deploy, log in (the admin asks for a new password at once), then delete both variables. The same pair is applied
// only once (a fingerprint is kept in settings), so a password changed afterwards is not reset again by later deploys.
const resetEmail = process.env.ADMIN_RESET_EMAIL?.trim().toLowerCase();
const resetPw = process.env.ADMIN_RESET_PASSWORD;
if (resetEmail && resetPw) {
  const fingerprint = createHash("sha256").update(`${resetEmail}\n${resetPw}`).digest("hex");
  const [done] = await db.select().from(schema.settings).where(eq(schema.settings.key, "admin_reset_applied"));
  const [user] = await db.select({ id: schema.adminUsers.id }).from(schema.adminUsers).where(eq(schema.adminUsers.email, resetEmail));
  if (resetPw.length < 12) console.warn("ADMIN_RESET_PASSWORD must have at least 12 characters; password not reset");
  else if (!user) console.warn(`ADMIN_RESET_EMAIL ${resetEmail} is not an admin; password not reset`);
  else if (done?.value === fingerprint) console.log("admin password reset already applied; delete ADMIN_RESET_EMAIL and ADMIN_RESET_PASSWORD in Railway");
  else {
    await db
      .update(schema.adminUsers)
      .set({ passwordHash: await hash(resetPw, { memoryCost: 19456, timeCost: 2, parallelism: 1 }), mustChangePassword: true, disabledAt: null, sessionVersion: sql`${schema.adminUsers.sessionVersion} + 1` })
      .where(eq(schema.adminUsers.id, user.id));
    // Clears the 15-minute lockout (failed attempts are keyed by email and by IP).
    await db.delete(schema.loginAttempts).where(eq(schema.loginAttempts.success, false));
    await db.insert(schema.settings).values({ key: "admin_reset_applied", value: fingerprint }).onConflictDoUpdate({ target: schema.settings.key, set: { value: fingerprint } });
    console.log(`admin password reset: ${resetEmail} (must change it at first login)`);
  }
}

// One-time update, 23/11/2026 (David): the German 55 € test page sells one box only (does a single clear price convert
// better?). 2 and 3 boxes are switched off once, so they can be switched back on in Admin → Products.
{
  const MARK = "patch_bf_cheda55_single_20261123";
  const [done] = await db.select().from(schema.settings).where(eq(schema.settings.key, MARK));
  if (!done) {
    await db.update(schema.bundles).set({ active: false }).where(inArray(schema.bundles.key, ["bfc2", "bfc3"]));
    await db.insert(schema.settings).values({ key: MARK, value: true }).onConflictDoNothing();
    console.log("patch applied: German 55 € page sells one box only");
  }
}

// One-time repair, 26/11/2026: saving Admin → Settings dropped NL and BE from the Black Friday countries (the form had
// only DE/ES/PT boxes), which closed the Dutch and Belgian pages. Put them back; the form now has NL and BE boxes.
{
  const MARK = "patch_bf_nlbe_restore_20261126";
  const [done] = await db.select().from(schema.settings).where(eq(schema.settings.key, MARK));
  if (!done) {
    const [row] = await db.select().from(schema.settings).where(eq(schema.settings.key, "black_friday"));
    const cur = row?.value as { countries?: string[]; vat_percent?: Record<string, number> } | undefined;
    if (cur && Array.isArray(cur.countries)) {
      const countries = [...new Set([...cur.countries, "NL", "BE"])];
      const vat_percent = { NL: 21, BE: 21, ...(cur.vat_percent ?? {}) };
      await db.update(schema.settings).set({ value: { ...cur, countries, vat_percent } }).where(eq(schema.settings.key, "black_friday"));
    }
    await db.insert(schema.settings).values({ key: MARK, value: true }).onConflictDoNothing();
    console.log("patch applied: Black Friday open again in NL and BE");
  }
}

// One-time update, 26/11/2026 (approved by Amir): Poço do Canto 2 and 3 boxes cheaper for the Black Friday weekend,
// to clear the stock. Spain 95 / 125 €, Germany, Netherlands and Belgium 99 / 135 €; 1 box unchanged.
{
  const MARK = "patch_bf_poco_multibox_20261126";
  const [done] = await db.select().from(schema.settings).where(eq(schema.settings.key, MARK));
  if (!done) {
    for (const [key, priceCents] of [["bfp2", 9500], ["bfp3", 12500], ["bfq2", 9900], ["bfq3", 13500]] as const)
      await db.update(schema.bundles).set({ priceCents }).where(eq(schema.bundles.key, key));
    await db.insert(schema.settings).values({ key: MARK, value: true }).onConflictDoNothing();
    console.log("patch applied: Poço do Canto 2 and 3 boxes cheaper");
  }
}

// One-time update, 02/12/2026 (Amir and David): the Galhofa mix for the Netherlands and Belgium at the Cheda prices, to
// clear the Belgian warehouse: 45 / 75 / 102 €, "prix précédent" 68,50 € a box (not shown on the Dutch page).
{
  const MARK = "patch_galhofa_nlbe_45_20261202";
  const [done] = await db.select().from(schema.settings).where(eq(schema.settings.key, MARK));
  if (!done) {
    for (const b of BF_OFFER_BUNDLES.galhofa)
      await db.update(schema.bundles).set({ priceCents: b.priceCents, compareAtCents: b.compareAtCents, label: b.label }).where(eq(schema.bundles.key, b.key));
    await db.insert(schema.settings).values({ key: MARK, value: true }).onConflictDoNothing();
    console.log("patch applied: Galhofa NL/BE 45 / 75 / 102 €");
  }
}

// One-time update, 09/12/2026 (owner): 800 Galhofa Christmas gift boxes in the Belgian warehouse (400 shipping cartons
// of two) in Admin → Black Friday panels. A saved stock list replaces the defaults, so it is added to it here. The
// offer itself stays switched off (BF_OFFERS.galhofagift.hidden) until enabled in Admin → Settings.
{
  const MARK = "patch_galhofagift_stock_20261209";
  const [done] = await db.select().from(schema.settings).where(eq(schema.settings.key, MARK));
  if (!done) {
    const [bf] = await db.select().from(schema.settings).where(eq(schema.settings.key, "black_friday"));
    const cur = { ...DEFAULT_SETTINGS.black_friday, ...((bf?.value ?? {}) as Partial<typeof DEFAULT_SETTINGS.black_friday>) };
    if (cur.stock?.galhofagift == null) {
      const value = { ...cur, stock: { ...(cur.stock ?? {}), galhofagift: 800 } };
      await db.insert(schema.settings).values({ key: "black_friday", value }).onConflictDoUpdate({ target: schema.settings.key, set: { value } });
    }
    await db.insert(schema.settings).values({ key: MARK, value: true }).onConflictDoNothing();
    console.log("patch applied: Galhofa gift box stock 800");
  }
}

// One-time update, 10/12/2026 (owner): Poço do Canto from the Belgian warehouse (Germany, Netherlands, Belgium) at Spain's
// prices, 55 / 95 / 125 € (was 60 / 99 / 135 €). Reference prices are left as they are (not shown on its pages).
// The Galhofa box in Spain (45 / 75 / 99 €) needs no patch: it is a per-market price list in market-pricing.ts, the
// German Cheda page keeps the bundles table's 68,50 / 129 / 185 €.
{
  const MARK = "patch_pocoeu_55_95_125_20261210";
  const [done] = await db.select().from(schema.settings).where(eq(schema.settings.key, MARK));
  if (!done) {
    for (const b of BF_OFFER_BUNDLES.pocoeu) await db.update(schema.bundles).set({ priceCents: b.priceCents }).where(eq(schema.bundles.key, b.key));
    await db.insert(schema.settings).values({ key: MARK, value: true }).onConflictDoNothing();
    console.log("patch applied: Poço do Canto DE/NL/BE 55 / 95 / 125 €");
  }
}

console.log("seed done");
await pg.end();
