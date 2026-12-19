import { test } from "node:test";
import assert from "node:assert/strict";
const { linkCountrySwitch } = await import("../src/lib/checkout-country");
const { COUNTRIES_FOR_LOCALE, MARKETS, defaultCountry } = await import("../src/lib/markets");
const { countryFor } = await import("../src/lib/visitor");

const nlOffered = ["NL", "BE", "PT", "DE", "LU", "ES"] as const;
const noVisitor = { ipCountry: null, savedLocale: null, browserLocale: null };

test("/nl?c=BE: the landing page and a new checkout get Belgium (Bancontact, not iDEAL)", () => {
  assert.equal(countryFor("nl", noVisitor, "BE"), "BE");
  assert.equal(countryFor("nl", { ...noVisitor, ipCountry: "NL" }, "BE"), "BE");
  assert.equal(defaultCountry("nl"), "NL"); // without ?c= the Dutch page stays on the Netherlands
  assert.deepEqual(MARKETS.BE.stripeRedirectMethods, ["bancontact"]);
  assert.deepEqual(MARKETS.NL.stripeRedirectMethods, ["ideal"]);
});

test("/nl?c=BE reopening a saved Netherlands checkout switches it to Belgium", () => {
  assert.equal(linkCountrySwitch("BE", "NL", nlOffered), "BE");
  assert.equal(linkCountrySwitch("be", "NL", nlOffered), "BE");
});

test("/fr?c=BE: Belgium, as before", () => {
  assert.equal(countryFor("fr", noVisitor, "BE"), "BE");
  assert.equal(linkCountrySwitch("BE", "BE", nlOffered), null); // already Belgium: nothing to change
});

test("The link's country changes nothing when missing, unknown or not offered", () => {
  assert.equal(linkCountrySwitch(null, "NL", nlOffered), null);
  assert.equal(linkCountrySwitch("", "NL", nlOffered), null);
  assert.equal(linkCountrySwitch("XX", "NL", nlOffered), null);
  assert.equal(linkCountrySwitch("BE", "NL", ["NL"]), null);
  assert.ok(COUNTRIES_FOR_LOCALE.nl.includes("BE"));
});
