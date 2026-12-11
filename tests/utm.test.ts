import { test } from "node:test";
import assert from "node:assert/strict";
const { landsWithUtm, utmFromSearch } = await import("../src/lib/utm");

test("ad landing pages record the UTM: home, language homes and Black Friday pages", () => {
  for (const p of ["/", "/es", "/nl", "/fr", "/de", "/es/", "/black-friday", "/es/black-friday", "/nl/black-friday/galhofa"]) assert.equal(landsWithUtm(p), true, p);
});

test("other pages never set the first-touch UTM", () => {
  for (const p of ["/checkout", "/obrigado", "/xx", "/es/sobre-nosotros", "/admin", "/api/checkout", "/oferta"]) assert.equal(landsWithUtm(p), false, p);
});

test("the XMAS2 ES ad link yields its UTM", () => {
  const sp = new URL("https://x/es?utm_source=facebook&utm_medium=paid&utm_campaign=XMAS2_ES_2160&utm_content=presenter_dec10").searchParams;
  assert.equal(utmFromSearch(sp)?.utm_campaign, "XMAS2_ES_2160");
});
