/**
 * Tidies a typed e-mail address before it is saved: spaces (also inside, from autocorrect), capitals, a comma instead of a
 * dot, a dot at the end, and the common misspellings of the big mail providers. Anything it does not recognise is kept as typed.
 */
const DOMAIN_FIXES: Record<string, string> = {
  "gmail": "gmail.com",
  "gmial.com": "gmail.com",
  "gmal.com": "gmail.com",
  "gmai.com": "gmail.com",
  "gmaill.com": "gmail.com",
  "gamil.com": "gmail.com",
  "gnail.com": "gmail.com",
  "gmail.co": "gmail.com",
  "gmail.con": "gmail.com",
  "gmail.cm": "gmail.com",
  "gmail.om": "gmail.com",
  "gmail.comm": "gmail.com",
  "hotmial.com": "hotmail.com",
  "hotmal.com": "hotmail.com",
  "hotmail.con": "hotmail.com",
  "hotmail.co": "hotmail.com",
  "outlok.com": "outlook.com",
  "outlook.con": "outlook.com",
  "yahooo.com": "yahoo.com",
  "yaho.com": "yahoo.com",
  "yahoo.con": "yahoo.com",
  "icloud": "icloud.com",
  "iclod.com": "icloud.com",
  "icloud.co": "icloud.com",
  "icloud.con": "icloud.com",
};

export function normalizeEmail(input: string): string {
  let e = input.normalize("NFKC").replace(/[\s​-‍﻿]+/g, "").toLowerCase();
  e = e.replace(/^mailto:/, "").replace(/[.,;]+$/, "");
  const at = e.lastIndexOf("@");
  if (at <= 0) return e;
  const local = e.slice(0, at);
  let domain = e.slice(at + 1).replace(/,/g, ".").replace(/\.{2,}/g, ".").replace(/^\./, "");
  domain = DOMAIN_FIXES[domain] ?? domain;
  return `${local}@${domain}`;
}
