import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeEmail } from "../src/lib/email-normalize";

test("normalizeEmail tidies common typing mistakes", () => {
  assert.equal(normalizeEmail("  Marie.Dupont@Gmail.com "), "marie.dupont@gmail.com");
  assert.equal(normalizeEmail("marie dupont@gmail.com"), "mariedupont@gmail.com");
  assert.equal(normalizeEmail("jan@gmail,com"), "jan@gmail.com");
  assert.equal(normalizeEmail("jan@gmail.com."), "jan@gmail.com");
  assert.equal(normalizeEmail("jan@gmial.com"), "jan@gmail.com");
  assert.equal(normalizeEmail("jan@gmail"), "jan@gmail.com");
  assert.equal(normalizeEmail("jan@hotmail..be"), "jan@hotmail.be");
  assert.equal(normalizeEmail("jan@telenet.be"), "jan@telenet.be");
  assert.equal(normalizeEmail("no-at-sign"), "no-at-sign");
});
