import type { Country } from "./markets";

export type PostCutoffMode = "closed" | "after_christmas";

/** Per country: whether it takes orders, delivery time shown to customers ("2 a 4"; empty = not shown) and order cutoff. */
export type MarketSettings = { enabled: boolean; delivery_days: string; cutoff_at: string | null };

export type Settings = {
  cutoff_at: string; // ISO timestamp, interpreted as an instant
  sales_open: boolean;
  post_cutoff_mode: PostCutoffMode;
  announcement: string[];
  stock_cap_boxes: number | null;
  delivery_text: string;
  ebook_previews: string[]; // bucket keys of rasterized e-book pages
  ebook_locales: string[]; // translated editions offered to customers (Portuguese is always offered)
  ebook_files: Record<string, { uploaded_at: string; bytes: number; by: string }>; // last PDF upload per language
  exit_popup_enabled: boolean;
  lead_code: string; // discount code given in the exit popup
  lead_discount_percent: number;
  lead_code_max_qty: number; // code applies to bundles up to this many boxes
  lead_plus_code: string; // step 2 (mobile number): same discount + free shipping
  recovery_enabled: boolean; // abandoned-checkout follow-ups (message, AI call, final email)
  bf_welcome_enabled: boolean; // Black Friday welcome sequence: one email a day from signup until the cutoff (lib/bf-welcome)
  bf_welcome_backfill: boolean;
  /** Black Friday exit popup (David, 21/11/2026): one code, a fixed amount off any Black Friday order. Empty = off. */
  bf_lead_code: string;
  bf_lead_amount_cents: number; // also people who signed up in the last 10 days, before the sequence existed
  upsell_enabled: boolean;
  upsell_products: UpsellProduct[]; // shown with the one-time offer, before payment
  reviews: Review[]; // only real customer reviews; empty = section hidden
  reviews_enabled: boolean; // invitation email after delivery (verified reviews, Admin → Reviews)
  cost_model: CostModel; // per-order costs for the profit screen (Admin → Finance)
  gift_card: GiftCardSettings; // order bump in the checkout: printed Christmas card with the customer's message
  profit_split: ProfitSplit; // partnership split of the net profit (Admin → Finance); empty until agreed
  markets: Record<Country, MarketSettings>; // Portugal + Belgian-warehouse countries; cutoff_at null = the global cutoff
  black_friday: BlackFridaySettings; // 6-bottle Douro box for Germany and Spain (lib/black-friday.ts)
  ctt_sender: CttSender; // where CTT Expresso collects the parcels (Admin → Settings → CTT); empty = the address CTT has for the contract
  ctt_fragile: boolean; // CTT special service "Fragil" on every shipment (recommended by CTT for bottles; extra fee)
  shiphero: ShipheroSettings; // Belgian warehouse (lib/shiphero.ts): orders to DE/NL/BE go to ShipHero when paid
};

export type CttSender = { name: string; contact: string; address: string; postalCode: string; city: string; phone: string; email: string };

/**
 * Black Friday 2026: a box of 6 Douro wines (3 red, 2 white, 1 rosé) shipped from the Belgian warehouse. It takes orders
 * in its own countries while enabled and before its cutoff, whether or not those markets sell the Christmas Trilogia.
 */
export type BlackFridaySettings = {
  enabled: boolean;
  countries: Country[];
  cutoff_at: string; // ISO instant; the countdown runs to it (2 days before Black Friday, so the boxes arrive in time)
  delivery_days: string; // working days shown to customers ("2")
  vat_percent: Partial<Record<Country, number>>; // VAT included in the price, by delivery country (still wine, standard rate)
  costs: { wine_cents: number; shipping_box_cents: number; transport_cents: number; handling_cents: number; delivery_cents: number }; // per box, without recoverable VAT
  /** Costs per box of the other offers (sparkling, Poço do Canto); missing = the defaults in lib/black-friday.ts. */
  offer_costs?: Partial<Record<"burbujas" | "poco" | "pocoeu" | "galhofa" | "sekt" | "chedade" | "chedabe" | "galhofagift", BlackFridaySettings["costs"]>>;
  /** Offers built but switched off (BfOffer.hidden): true = on sale. Missing = off (Admin → Settings → Black Friday). */
  offer_enabled?: Partial<Record<"galhofagift", boolean>>;
  /** Admin → Black Friday panels: share of the price kept for ads (David's panels: 20%) and boxes available per offer. */
  marketing_percent?: number;
  /** Payment fee used by the panels (David plans with 3%; Finance uses the real Stripe/ifthenpay price lists). */
  fee_percent?: number;
  stock?: Partial<Record<"douro6" | "burbujas" | "poco" | "pocoeu" | "galhofa" | "sekt" | "chedade" | "chedabe" | "galhofagift", number>>;
};

/** What the warehouse ships for an order line; each maps to a ShipHero SKU in Admin → Settings → ShipHero. */
export type ShipheroItemKey = "cheda_mix_6" | "galhofa_mix_6" | "poco_6" | "dgraca_3" | "trilogia_2160" | "galhofa_giftbox";
export type ShipheroSettings = { enabled: boolean; shop_name: string; skus: Partial<Record<ShipheroItemKey, string>>; warehouse_id?: string };

/** Net profit (after order costs, ads and other expenses) split between the two partners. null = not agreed yet. */
export type ProfitSplit = { my_name: string; partner_name: string; my_percent: number | null; min_per_box_cents: number | null };

export type GiftCardSettings = { enabled: boolean; price_cents: number; cost_cents: number; vat_percent: number };

/** All amounts in cents, excluding recoverable VAT. Edited in Admin → Finance. */
export type CostModel = {
  vat_percent: number; // VAT included in the customer price (wine 13%)
  wine_per_box_cents: number; // the 3 wines of one Trilogia box
  gift_box_cents: number; // one gift box per Trilogia box
  shipping_box_cents: number; // one shipping carton per parcel
  delivery_tiers: { max_boxes: number; cents: number }[]; // CTT cost by Trilogia boxes per parcel; above the last tier a new parcel starts
  payment_fees: Record<PaymentFeeKey, { percent: number; fixed_cents: number }>; // percent of the amount the customer pays
  other_per_order_cents: number; // anything else per order (labels, flyer...)
};
export type PaymentFeeKey = "card" | "mb_way" | "multibanco" | "other";

export type UpsellProduct = { key: string; name: string; description: string; price_cents: number; compare_cents: number; active: boolean; image?: string; cost_cents?: number };
export type Review = { name: string; city?: string; text: string; source?: string };

export const DEFAULT_SETTINGS: Settings = {
  // 30/11/2026 23:59 Europe/Lisbon (WET, UTC+0 in November)
  cutoff_at: "2026-11-30T23:59:00Z",
  sales_open: true,
  post_cutoff_mode: "closed",
  announcement: [
    "Entrega antes do Natal",
    "Encomendas até 30/11",
    "Envio incluído em todas as opções",
    "2, 4 ou 6 caixas",
    "Livro de receitas oferecido",
  ],
  stock_cap_boxes: null,
  delivery_text: "Entrega em 2 a 4 dias úteis · Portugal Continental",
  ebook_previews: [],
  ebook_locales: [],
  ebook_files: {},
  exit_popup_enabled: true,
  lead_code: "NATAL5",
  lead_discount_percent: 5,
  lead_code_max_qty: 2,
  lead_plus_code: "NATALMAIS",
  recovery_enabled: true,
  bf_welcome_enabled: true,
  bf_welcome_backfill: true,
  bf_lead_code: "BLACK5",
  bf_lead_amount_cents: 500,
  upsell_enabled: true,
  upsell_products: [
    {
      key: "espumante-dgraca-bruto",
      name: "D. Graça Espumante Bruto",
      description: "Espumante do Douro, fresco e elegante, em caixa de oferta. Para brindar na passagem de ano.",
      price_cents: 1490,
      compare_cents: 1690,
      active: true,
      cost_cents: 700,
    },
    {
      key: "porto-vintage-2016-agua-alta",
      name: "Quinta da Água Alta Porto Vintage 2016",
      description: "Porto Vintage de 2016, um dos grandes anos do Douro, em caixa de oferta. Para fechar a ceia com queijos ou sobremesas.",
      price_cents: 1590,
      compare_cents: 1790,
      active: true,
      cost_cents: 900,
    },
  ],
  reviews: [],
  reviews_enabled: true,
  gift_card: { enabled: true, price_cents: 390, cost_cents: 50, vat_percent: 23 },
  // From David's profit calculation (10/10/2026). Payment fee: 3% of what the customer pays, for every method.
  profit_split: { my_name: "David", partner_name: "Partner", my_percent: null, min_per_box_cents: null },
  // Only Portugal sells until excise duties and VAT for the other countries are confirmed (17/10/2026).
  markets: {
    PT: { enabled: true, delivery_days: "2 a 4", cutoff_at: null },
    DE: { enabled: false, delivery_days: "", cutoff_at: null },
    NL: { enabled: false, delivery_days: "", cutoff_at: null },
    BE: { enabled: false, delivery_days: "", cutoff_at: null },
    LU: { enabled: false, delivery_days: "", cutoff_at: null },
    ES: { enabled: false, delivery_days: "2", cutoff_at: null },
  },
  // David's numbers (29/10/2026): 15 + 3 + 2,50 + 2 + 6,50 = 29 € per box. Black Friday is Friday 27/11/2026; orders
  // close on Wednesday 25/11 at 23:59 in Berlin and Madrid (CET, UTC+1).
  black_friday: {
    enabled: true, // live since 01/11/2026 (switch in Settings → Black Friday)
    countries: ["DE", "ES", "PT", "NL", "BE"],
    cutoff_at: "2026-11-27T22:59:00Z", // 18/11/2026 (David): orders until Black Friday itself, 27/11 23:59 CET
    delivery_days: "2",
    vat_percent: { DE: 19, ES: 21, PT: 13, NL: 21, BE: 21 },
    marketing_percent: 20,
    fee_percent: 3,
    // galhofagift: 800 Galhofa Christmas gift boxes in the Belgian warehouse (400 shipping cartons of two), owner 09/12/2026.
    stock: { douro6: 500, pocoeu: 360, galhofa: 360, sekt: 336, galhofagift: 800 }, // Belgian warehouse per the customs documents of 13/11/2026: Cheda 500, Poço do Canto 360, Galhofa 360, sparkling 336 boxes of 3 // Portugal: wine 13% (as the Christmas box)
    costs: { wine_cents: 1500, shipping_box_cents: 250, transport_cents: 250, handling_cents: 200, delivery_cents: 850 }, // 18/11/2026: Cheda to Germany, 30,50 €/box
  },
  // 18/11/2026 (David): automatic on payment. SKUs = the box codes of the producers' sheet of 18/11/2026 (to be checked
  // against ShipHero's products in Admin → Settings); 55604086420020 (Lavradores prefix) is the Trilogia 2160 set, confirmed by David on 18/11.
  shiphero: {
    enabled: true,
    shop_name: "wine-portugal",
    skus: { cheda_mix_6: "15604086390028", galhofa_mix_6: "65600320721899", poco_6: "65600320721882", dgraca_3: "35600320722376", trilogia_2160: "55604086420020" },
    warehouse_id: "V2FyZWhvdXNlOjkwNzM3", // the Belgian warehouse ("Primary", BE); the account also has an empty one
  },
  ctt_fragile: false, // off (David, 16/11/2026): the CTT contract does not include "Fragil" for EMSF057.01
  ctt_sender: { name: "Wine Portugal", contact: "", address: "", postalCode: "", city: "", phone: "", email: "" },
  cost_model: {
    vat_percent: 13,
    wine_per_box_cents: 1000,
    gift_box_cents: 80,
    shipping_box_cents: 230,
    // CTT Portugal, 2-day service: up to 8 kg (2 boxes, 6 bottles) 6,04 € (next day: 6,16 €). The cheapest split is used.
    delivery_tiers: [
      { max_boxes: 2, cents: 604 },
      { max_boxes: 3, cents: 1100 },
    ],
    // Price lists (18/10/2026), without recoverable VAT: Stripe EEA cards, ifthenpay MB WAY / Multibanco.
    payment_fees: {
      card: { percent: 1.5, fixed_cents: 25 },
      mb_way: { percent: 0.7, fixed_cents: 7 },
      multibanco: { percent: 1.5, fixed_cents: 20 },
      other: { percent: 3, fixed_cents: 0 },
    },
    other_per_order_cents: 0,
  },
};

// Lowest average price per box (protects the B2B channel). Was 37 € (pricing of 17/10/2026); lowered on 08/12/2026
// (David) to clear the gift boxes before Christmas: 6 boxes for 189 € = 31,50 €/box.
export const PER_BOX_FLOOR_CENTS = 3150;
