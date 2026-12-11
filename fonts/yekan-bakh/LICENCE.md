# Yekan Bakh — PROPRIETARY, and deliberately not committed

Yekan Bakh is a commercial typeface by Fontiran (فونت‌ایران), designed by
Reza Bakhtiarifard. It is **not** open source, and unlike every other face
in this directory it carries no SIL OFL.

## Why the font file is not in this repository

`yekan-bakh-wght.woff2` is gitignored. **This repository is public**, so
committing the binary would publish it to anyone who can read the repo —
and the publisher's licence does not grant that:

> شما با خرید این محصول حق تکثیر، توزیع و ایجاد تغییر در فایل‌ها را نخواهید
> داشت.
>
> *Purchasing does not grant the right to copy, redistribute or modify the
> files.*

That is a separate question from serving the font on the site. A Fontiran
web licence covers serving it from your own domain; it does not make the
binary redistributable. Publishing it in a public git history would also be
hard to undo — the blob survives in forks, caches and mirrors.

## Installing it

Put the variable face here, at exactly this path:

    fonts/yekan-bakh/yekan-bakh-wght.woff2

It is `YekanBakh-VF.ttf` v2.000 from the publisher's `Source 4 v2.0`
bundle, converted to woff2. To regenerate it from the `.ttf`:

```bash
python3 -m venv /tmp/fontvenv && /tmp/fontvenv/bin/pip install fonttools brotli
/tmp/fontvenv/bin/python - "$PWD/YekanBakh-VF.ttf" "$PWD/fonts/yekan-bakh/yekan-bakh-wght.woff2" <<'PY'
import sys
from fontTools.ttLib import TTFont
f = TTFont(sys.argv[1]); f.flavor = "woff2"; f.save(sys.argv[2])
PY
```

`scripts/check-fonts.mjs` runs from `prebuild` and stops the build if the
file is absent, naming it. Without that guard the failure is a Turbopack
panic — `TurbopackInternalError: StaticAsset::path: not found` — which
mentions neither the font nor the path and reads like a toolchain bug.

Either way a deploy cannot silently ship the wrong typeface. CI and the
hosting platform need the file injected the same way: from private storage,
a secret, or a private submodule. It must never be committed here.

**Use the plain cut, not `FaNum`.** In this one U+0030–0039 draw as Latin
digits and U+06F0–06F9 as Persian ones, which is what the site's digit
convention depends on. The FaNum cut renders `6–1000 kV` and `IEC 61109`
with Persian numerals and no test would catch the swap.

## Open item

**Confirm a Fontiran web licence is registered to Taban Niroo before the
site goes live with this face.** The licence text states that sites serving
the fonts without a registered licence are treated as infringing
distributors. That registration is the client's to make. Record the licence
reference here once it exists.
