// Galhofa mix for the Netherlands (Amir and David, 02/12/2026): ads in the style of David's German Cheda ad ("Ohne
// Zwischenhändler"): burgundy frame, gold serif headline, the six Galhofa bottles in front of the Douro, the price and a
// gold button. Prices 45 / 75 / 102 € (1/2/3 boxes). Dutch Alcohol Act: no crossed-out price, no "-x%", no "was", no end
// date; the price per bottle instead.
// Usage: tsx scripts/ads/render-galhofa-nl.ts [outDir] -> bfg_galhofa_nl_<1|2|3>box_<4x5|9x16>.jpg
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright-core";

const ROOT = resolve(import.meta.dirname, "../..");
const out = resolve(process.argv[2] ?? "public/ads");
const file = (p: string) => `file://${ROOT}/${p}`;

type Ad = { id: string; boxes: string; price: string; per: string };
const ADS: Ad[] = [
  { id: "1box", boxes: "6 Douro-wijnen", price: "€ 45", per: "€ 7,50 per fles" },
  { id: "2box", boxes: "2 dozen · 12 Douro-wijnen", price: "€ 75", per: "€ 6,25 per fles" },
  { id: "3box", boxes: "3 dozen · 18 Douro-wijnen", price: "€ 102", per: "€ 5,67 per fles" },
];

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
.band{display:inline-block;margin-top:14px;padding:8px 46px;background:linear-gradient(90deg,#c9a14d00,#e6c675 12%,#f3dd9a 50%,#e6c675 88%,#c9a14d00);color:#5a0d14;font:700 50px/1 Corm,serif;text-transform:uppercase;letter-spacing:.01em}
.price .e{margin-right:14px}
.price{margin-top:10px;font:900 118px/1.05 Inter;letter-spacing:-.02em;color:#6b0f1a;-webkit-text-stroke:0;text-shadow:0 2px 0 #f3dd9a,0 0 2px #f3dd9a}
.pricebox{display:inline-block;margin-top:10px;padding:0 44px 4px;background:radial-gradient(#fff6dcf2,#f3dd9ad9 70%,#f3dd9a00 100%);border-radius:30px}
.note{margin-top:4px;font:800 30px/1.2 Inter;letter-spacing:.08em;text-transform:uppercase;color:#fff;text-shadow:0 2px 8px #000c}
.per{margin-top:6px;font:700 30px/1.2 Inter;color:#f3dd9a;text-shadow:0 2px 8px #000c}
.bottles{position:absolute;left:50%;transform:translateX(-50%);bottom:${h > 1400 ? 400 : 236}px;width:${h > 1400 ? 980 : 860}px;filter:drop-shadow(0 26px 30px #000a)}
.ground{position:absolute;left:0;right:0;bottom:${h > 1400 ? 360 : 200}px;height:120px;background:radial-gradient(ellipse at 50% 30%,#00000066,#0000 70%)}
.bar{position:absolute;left:22px;right:22px;bottom:22px;height:${h > 1400 ? 340 : 210}px;background:linear-gradient(#6b0f1a,#4a0a11);border-top:5px solid #d8b25a;display:flex;align-items:center;justify-content:space-between;padding:0 46px;gap:26px}
.bar .l{font:800 34px/1.15 Inter;text-transform:uppercase;color:#f6ead2;letter-spacing:.02em}
.cta{flex:none;padding:22px 40px;border-radius:999px;background:linear-gradient(#f6e2a1,#d4ad55);color:#4a0a11;font:700 52px/1 Corm,serif;text-transform:uppercase;box-shadow:0 6px 0 #8a6a25,0 12px 26px #0008}
.url{position:absolute;left:0;right:0;bottom:${h > 1400 ? 70 : 0}px;text-align:center;font:700 40px/1 Corm,serif;color:#f6ead2;display:none}
.foot{position:absolute;left:0;right:0;bottom:30px;text-align:center;font:600 20px/1 Inter;color:#f6ead2cc;letter-spacing:.04em}
${h > 1400 ? ".bar{flex-direction:column;justify-content:center;padding-bottom:40px}.bar .l{text-align:center}" : ".foot{bottom:236px;text-shadow:0 1px 6px #000}"}
`;

const html = (a: Ad, h: number) => `<!doctype html><html><head><meta charset="utf-8"><style>${CSS(h)}</style></head><body><div class="ad">
  <div class="bg"></div><div class="top"></div>
  <div class="head">
    <div class="h1"><b>Zonder</b>tussenhandel</div>
    <div class="band">${a.boxes}</div><br>
    <div class="pricebox"><div class="price"><span class="e">€</span>${a.price.replace("€ ", "")}</div></div>
    <div class="note">Inclusief btw &amp; verzending</div>
    <div class="per">${a.per}</div>
  </div>
  <div class="ground"></div>
  <img class="bottles" src="${file("public/lp/bf/bottles-cut.webp")}">
  <div class="bar"><div class="l">Rechtstreeks van<br>de wijnboer naar<br>je deur</div><div class="cta">Nu bestellen ›</div></div>
  <div class="foot">WINE-PORTUGAL.COM · Galhofa · Douro DOC · 3 rood, 2 wit, 1 rosé · 18+</div>
  <div class="frame"></div>
</div></body></html>`;

mkdirSync(out, { recursive: true });
const tmp = resolve(ROOT, ".ads-tmp");
mkdirSync(tmp, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
for (const a of ADS)
  for (const [fmt, h] of [["4x5", 1350], ["9x16", 1920]] as const) {
    const f = resolve(tmp, `${a.id}-${fmt}.html`);
    writeFileSync(f, html(a, h));
    const page = await browser.newPage({ viewport: { width: 1080, height: h } });
    await page.goto(`file://${f}`, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: resolve(out, `bfg_galhofa_nl_${a.id}_${fmt}.jpg`), type: "jpeg", quality: 90 });
    await page.close();
  }
await browser.close();
rmSync(tmp, { recursive: true, force: true });
console.log("done");
