// Poço do Canto for Germany, the Netherlands and Belgium after Black Friday (David and Amir, 09/12/2026): the Spanish
// "Sin intermediarios" ads (render-poco-es.ts, the best Poço do Canto ads in Spain) in Dutch, French and German, with
// this offer's prices 60 / 99 / 135 € (1/2/3 boxes). No reference price, no discount, no deadline.
// Usage: tsx scripts/ads/render-poco-eu-xmas.ts [outDir] -> bfq_xmas_<nl|fr|de>_<1|2|3>box_<4x5|9x16>.jpg
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright-core";

const ROOT = resolve(import.meta.dirname, "../..");
const out = resolve(process.argv[2] ?? "public/ads");
const file = (p: string) => `file://${ROOT}/${p}`;

type Lang = "nl" | "fr" | "de";
type T = { h1a: string; h1b: string; boxes: [string, string, string]; per: string; note: string; l: string; cta: string; foot: string };
const T: Record<Lang, T> = {
  nl: { h1a: "Zonder", h1b: "tussenpersonen", boxes: ["1 doos · 6 flessen", "2 dozen · 12 flessen", "3 dozen · 18 flessen"], per: "{p} € per fles", note: "Incl. btw en verzending", l: "Van de producent<br>naar je deur", cta: "Bestellen ›", foot: "WINE-PORTUGAL.COM · Poço do Canto Palhete 2019 · rode wijn uit de Douro · 18+" },
  fr: { h1a: "Sans", h1b: "intermédiaires", boxes: ["1 caisse · 6 bouteilles", "2 caisses · 12 bouteilles", "3 caisses · 18 bouteilles"], per: "{p} € la bouteille", note: "TVA et livraison comprises", l: "Du producteur<br>à votre porte", cta: "Commander ›", foot: "WINE-PORTUGAL.COM · Poço do Canto Palhete 2019 · vin rouge du Douro · 18+" },
  de: { h1a: "Ohne", h1b: "Zwischenhändler", boxes: ["1 Box · 6 Flaschen", "2 Boxen · 12 Flaschen", "3 Boxen · 18 Flaschen"], per: "{p} € pro Flasche", note: "Inkl. MwSt. und Versand", l: "Vom Erzeuger<br>zu Ihnen", cta: "Bestellen ›", foot: "WINE-PORTUGAL.COM · Poço do Canto Palhete 2019 · Rotwein aus dem Douro · ab 18" },
};
const PRICES = [60, 99, 135];
type Ad = { lang: Lang; id: string; n: number; boxes: string; price: string; per: string };
const ADS: Ad[] = (["nl", "fr", "de"] as const).flatMap((lang) =>
  PRICES.map((p, i) => ({ lang, id: `${i + 1}box`, n: i + 1, boxes: T[lang].boxes[i], price: String(p), per: T[lang].per.replace("{p}", (p / (6 * (i + 1))).toFixed(2).replace(".", ",")) })),
);

const FONT = `@font-face{font-family:Inter;src:url(${file("src/fonts/inter-latin-wght-normal.woff2")}) format("woff2");font-weight:100 900}
@font-face{font-family:Corm;src:url(${file("src/fonts/cormorant-garamond-latin-700-normal.woff2")}) format("woff2");font-weight:700}`;

const CSS = (h: number) => `${FONT}
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:${h}px;overflow:hidden;background:#5a0d14}
.ad{position:relative;width:1080px;height:${h}px;overflow:hidden;font-family:Inter,sans-serif;color:#fff}
.bg{position:absolute;inset:0;background:url(${file("public/lp/bf/story-douro.webp")}) center 60%/cover;filter:saturate(1.15) brightness(.95)}
.frame{position:absolute;inset:0;border:22px solid #6b0f1a;box-shadow:inset 0 0 0 6px #d8b25a, inset 0 0 120px 20px #2a0408cc}
.top{position:absolute;left:0;right:0;top:0;height:${h > 1400 ? 560 : 470}px;background:linear-gradient(#6b0f1af2 0,#6b0f1ae6 62%,#6b0f1a00 100%)}
.head{position:absolute;left:0;right:0;top:${h > 1400 ? 120 : 44}px;text-align:center}
.h1{font:700 74px/0.98 Corm,serif;letter-spacing:.01em;text-transform:uppercase;color:#f6ead2;text-shadow:0 3px 0 #3a060b,0 8px 24px #0008}
.h1 b{display:block;font-size:92px}
.band{display:inline-block;margin-top:16px;padding:12px 40px 10px;background:linear-gradient(#ffe46b,#f5c518);border-radius:12px;color:#4a0a11;font:900 60px/1 Inter;text-transform:uppercase;letter-spacing:-.01em;font-variant-numeric:lining-nums;box-shadow:0 6px 0 #a8850f,0 14px 30px #0007}
.price .e{margin-left:14px}
.price{margin-top:10px;font:900 118px/1.05 Inter;letter-spacing:-.02em;color:#6b0f1a;-webkit-text-stroke:0;text-shadow:0 2px 0 #f3dd9a,0 0 2px #f3dd9a}
.pricebox{display:inline-block;margin-top:10px;padding:0 44px 4px;background:radial-gradient(#fff6dcf2,#f3dd9ad9 70%,#f3dd9a00 100%);border-radius:30px}
.note{margin-top:4px;font:800 30px/1.2 Inter;letter-spacing:.08em;text-transform:uppercase;color:#fff;text-shadow:0 2px 8px #000c}
.per{margin-top:6px;font:700 30px/1.2 Inter;color:#f3dd9a;text-shadow:0 2px 8px #000c}
.bottles{position:absolute;left:50%;transform:translateX(-50%);bottom:${h > 1400 ? 400 : 236}px;width:${h > 1400 ? 980 : 860}px;filter:drop-shadow(0 26px 30px #000a)}
.cartons{position:absolute;left:0;right:0;display:flex;justify-content:center;align-items:flex-end;gap:10px;bottom:${h > 1400 ? 400 : 240}px}
.cartons.pyr{flex-direction:column;align-items:center;gap:0}.cartons.pyr .row{display:flex;gap:14px}.cartons.pyr .row:first-child{margin-bottom:-26px}
.carton{position:relative;filter:drop-shadow(0 22px 26px #000b)}
.carton img{display:block;width:100%}
.carton .front{position:absolute;left:-1.5%;right:-1.5%;bottom:-4%;height:34%;background:linear-gradient(#d9b27c,#b88a52 60%,#a57843);border-radius:6px 6px 10px 10px;box-shadow:inset 0 4px 0 #ecd1a4,inset 0 -6px 12px #7a5428aa;display:flex;align-items:center;justify-content:center}
.carton .front::before{content:"";position:absolute;left:4%;right:4%;top:-9%;height:12%;background:linear-gradient(#c79c66,#e2c08f);clip-path:polygon(0 100%,6% 0,94% 0,100% 100%);}
.carton .front span{font:700 var(--fs) Corm,serif;letter-spacing:.12em;color:#3a2412}
.ground{position:absolute;left:0;right:0;bottom:${h > 1400 ? 360 : 200}px;height:120px;background:radial-gradient(ellipse at 50% 30%,#00000066,#0000 70%)}
.bar{position:absolute;left:22px;right:22px;bottom:22px;height:${h > 1400 ? 340 : 210}px;background:linear-gradient(#6b0f1a,#4a0a11);border-top:5px solid #d8b25a;display:flex;align-items:center;justify-content:space-between;padding:0 46px;gap:26px}
.bar .l{font:800 34px/1.15 Inter;text-transform:uppercase;color:#f6ead2;letter-spacing:.02em}
.cta{flex:none;padding:22px 40px;border-radius:999px;background:linear-gradient(#f6e2a1,#d4ad55);color:#4a0a11;font:700 52px/1 Corm,serif;text-transform:uppercase;box-shadow:0 6px 0 #8a6a25,0 12px 26px #0008}
.url{position:absolute;left:0;right:0;bottom:${h > 1400 ? 70 : 0}px;text-align:center;font:700 40px/1 Corm,serif;color:#f6ead2;display:none}
.foot{position:absolute;left:0;right:0;bottom:30px;text-align:center;font:600 20px/1 Inter;color:#f6ead2cc;letter-spacing:.04em}
${h > 1400 ? ".bar{flex-direction:column;justify-content:center;padding-bottom:40px}.bar .l{text-align:center}" : ".bar{padding-bottom:26px}.foot{bottom:34px}"}
`;

const html = (a: Ad, h: number) => `<!doctype html><html><head><meta charset="utf-8"><style>${CSS(h)}</style></head><body><div class="ad">
  <div class="bg"></div><div class="top"></div>
  <div class="head">
    <div class="h1"><b>${T[a.lang].h1a}</b>${T[a.lang].h1b}</div>
    <div class="band">${a.boxes}</div><br>
    <div class="pricebox"><div class="price">${a.price}<span class="e">€</span></div></div>
    <div class="note">${T[a.lang].note}</div>
    <div class="per">${a.per}</div>
  </div>
  <div class="ground"></div>
  ${(() => {
    const box = (w: number) => `<div class="carton" style="width:${w}px"><img src="${file("public/lp/bf/poco-cut.webp")}"></div>`;
    const w = a.n === 1 ? (h > 1400 ? 640 : 500) : a.n === 2 ? (h > 1400 ? 500 : 450) : (h > 1400 ? 340 : 330);
    return `<div class="cartons">${box(w).repeat(a.n)}</div>`;
  })()}
  <div class="bar"><div class="l">${T[a.lang].l}</div><div class="cta">${T[a.lang].cta}</div></div>
  <div class="foot">${T[a.lang].foot}</div>
  <div class="frame"></div>
</div></body></html>`;

mkdirSync(out, { recursive: true });
const tmp = resolve(ROOT, ".ads-tmp");
mkdirSync(tmp, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
for (const a of ADS)
  for (const [fmt, h] of [["4x5", 1350], ["9x16", 1920]] as const) {
    const f = resolve(tmp, `${a.lang}-${a.id}-${fmt}.html`);
    writeFileSync(f, html(a, h));
    const page = await browser.newPage({ viewport: { width: 1080, height: h } });
    await page.goto(`file://${f}`, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: resolve(out, `bfq_xmas_${a.lang}_${a.id}_${fmt}.jpg`), type: "jpeg", quality: 90 });
    await page.close();
  }
await browser.close();
rmSync(tmp, { recursive: true, force: true });
console.log("done");
