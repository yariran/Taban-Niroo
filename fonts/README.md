# Self-hosted typefaces

Every face this site uses is committed here, **with one exception**: Yekan
Bakh is a commercial Fontiran face and this repository is public, so its
binary is gitignored and has to be installed before the build — see
`yekan-bakh/LICENCE.md`. **Nothing is fetched from Google at build time or at
runtime.**

| Family | Role | Files | Licence |
|--------|------|-------|---------|
| **Inter** | Body / narrator (`--font-inter`, the default `font-sans`) | `inter/inter-latin-wght.woff2` (variable, `wght` 100–900, Latin) | SIL OFL 1.1 — `inter/OFL.txt` |
| **Oswald** | Display / catalogue (`--font-hero`, `--font-headline`, `--font-hero-slogan`) | `oswald/oswald-latin-wght.woff2` (variable, `wght` 200–700, Latin) | SIL OFL 1.1 — `oswald/OFL.txt` |
| **Yekan Bakh** | Everything under `lang=fa` — display *and* body, replacing the former Estedad + Vazirmatn pair | `yekan-bakh/yekan-bakh-wght.woff2` (variable, `wght` 1–1000, Arabic + Latin) — **gitignored, install it before building** | **Proprietary — Fontiran. Not OFL, not redistributable.** See `yekan-bakh/LICENCE.md` |
| **Geist Mono** | Label face, `/style-preview` sandbox only | `geist-mono/geist-mono-latin-wght.woff2` (variable, `wght` 100–900, Latin) | SIL OFL 1.1 — `geist-mono/OFL.txt` |

Loaded via `next/font/local`: `lib/fonts-latin.ts` (Inter, Oswald),
`lib/fonts-fa.ts` (Yekan Bakh), and `app/style-preview/layout.tsx`
(Geist Mono, scoped to that route).

## Why none of these come from `next/font/google`

That loader downloads the file from Google **while the site builds**, so the
build only succeeds when the machine can reach `fonts.gstatic.com`. It failed
here twice in one sitting with nothing wrong in the repository: a clean build
died on `Failed to fetch 'Oswald' from Google Fonts`, and minutes later a dev
server returned 500 on every route because Inter could not be reached. That is
a CI failure no commit explains, so the bytes live in the repository instead.

Geist Mono is included even though its route is an internal noindex sandbox:
`next build` builds that route too, so one Google import there would have kept
the whole build network-dependent.

## If you add or replace a face

- One **variable** file per family, and no `weight` list in the loader.
  Asking Google for static instances of a variable family is what produced the
  dynamic-subset URLs (`/l/font?kit=…&skey=…`) that Turbopack's font replacer
  rejects, filling cold dev starts with resolve errors.
- `latin` subset only, matching what the Google loaders were configured for.
  Characters outside it fall back per glyph, as they always did. Add a
  `-latin-ext-` file beside the existing one if that has to change.
- Commit the licence next to the font. Inter, Oswald and Geist Mono are SIL
  OFL 1.1, which requires the licence to travel with the file. Yekan Bakh is
  not OFL: it is a commercial Fontiran face, and `yekan-bakh/LICENCE.md`
  records what its licence demands — including that **a site serving the font
  needs a web licence registered at fontiran.com**, which is still open.

## A note on the Persian face

Yekan Bakh is the plain cut, not `FaNum`. U+0030–0039 draw as Latin digits and
U+06F0–06F9 as Persian ones. The site's digit convention — Latin digits for
technical values, Persian for prose — rests on that, so a swap to the FaNum cut
would silently render every `6–1000 kV` and `IEC 61109` in Persian numerals,
and no test would catch it, because the source text would be unchanged.
