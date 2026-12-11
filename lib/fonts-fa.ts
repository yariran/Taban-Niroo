import localFont from "next/font/local";

/**
 * Persian typeface — Yekan Bakh (Fontiran), one variable file.
 *
 * Replaces the Estedad + Vazirmatn pair. Yekan Bakh covers both roles that
 * pair split between them — display (Oswald's seat under `lang=fa`) and body
 * (Inter's seat) — and carries Latin well enough to sit in front of Inter in
 * the fallback chain, so `lang=fa` no longer needs two families.
 *
 * One variable file at `wght 1–1000`, which is what `fonts/README.md` asks
 * for: 49 KB against the 489 KB the eight static files cost.
 *
 * Latin digits are Latin. This is the plain cut, not `FaNum` — U+0030–0039
 * draw as 0123456789 and U+06F0–06F9 as ۰۱۲۳۴۵۶۷۸۹, which is what the digit
 * convention in `HANDOFF-fa-ui-sweep.md` depends on. If this file is ever
 * swapped for the FaNum cut, every `6–1000 kV` and `IEC 61109` on the site
 * silently renders with Persian numerals and no test will catch it.
 *
 * **Proprietary.** See `fonts/yekan-bakh/LICENCE.md` — a registered Fontiran
 * web licence is required before this ships.
 */
export const yekanBakh = localFont({
  src: [
    {
      path: "../fonts/yekan-bakh/yekan-bakh-wght.woff2",
      weight: "100 900",
      style: "normal",
    },
  ],
  variable: "--font-yekan-bakh",
  display: "swap",
  adjustFontFallback: false,
  /* Root layout is locale-agnostic for CDN HTML; FA path bootstrap + CSS
     discover Yekan. Preloading here also wasted bytes on every /en page. */
  preload: false,
  /**
   * Yekan Bakh has a notably small x-height — 450 per 1000 em, against
   * Vazirmatn's 528 and Inter's 546. Dropped in at the same px it reads
   * about 15% smaller than the Persian text it replaces, which on body copy
   * is a legibility regression rather than a style choice.
   *
   * `size-adjust` corrects it at the face instead of in the type scale:
   * 528/450 ≈ 117%, so Persian keeps the optical size it had under
   * Vazirmatn. Doing it here means the shared HIG sizes, the hero clamps in
   * `lib/i18n/type-scale.ts` and every per-call-site arbitrary value all
   * follow, instead of each needing its own Persian number.
   *
   * It scales glyphs, not line-height: leading stays at the declared
   * multiple of font-size, which for Persian at 1.7–1.8 is still roomy.
   */
  declarations: [{ prop: "size-adjust", value: "117%" }],
});
