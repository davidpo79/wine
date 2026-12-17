// Customer reviews are shown in the page's language only: a review written in Dutch on the German or Spanish
// landing page or checkout reads as a page in the wrong language (Amir, 17/12/2026). Reviews are never translated
// or invented, so a page whose language has no review yet simply shows none.

type ReviewLike = { locale: string; title?: string | null; text?: string | null };

/** A review with words in it is shown only on pages in its own language; a stars-only review has no language. */
export function inPageLanguage(r: ReviewLike, locale: string) {
  return r.locale === locale || (!r.title && !r.text);
}
