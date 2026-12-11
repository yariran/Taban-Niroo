#!/usr/bin/env node
/**
 * Fails the build if a licensed, gitignored font is missing.
 *
 * Yekan Bakh is a commercial Fontiran face and this repository is public,
 * so its binary is not committed (see `fonts/yekan-bakh/LICENCE.md`). A
 * fresh clone or a CI runner therefore does not have it.
 *
 * Without this check the failure is a Turbopack panic —
 * `TurbopackInternalError: StaticAsset::path: not found` — which names
 * neither the font nor the file, and reads like a toolchain bug rather
 * than a missing asset. Runs from `prebuild`.
 */

import { existsSync } from "node:fs";
import { resolve } from "node:path";

/** Faces that are referenced by the app but deliberately not in git. */
const REQUIRED_UNCOMMITTED_FONTS = [
  {
    path: "fonts/yekan-bakh/yekan-bakh-wght.woff2",
    family: "Yekan Bakh",
    notes: "fonts/yekan-bakh/LICENCE.md",
  },
];

const missing = REQUIRED_UNCOMMITTED_FONTS.filter(
  (font) => !existsSync(resolve(process.cwd(), font.path)),
);

if (missing.length > 0) {
  console.error("\n  Missing licensed font file(s):\n");
  for (const font of missing) {
    console.error(`    ${font.family}`);
    console.error(`      expected at: ${font.path}`);
    console.error(`      see:         ${font.notes}\n`);
  }
  console.error(
    "  These are gitignored on purpose: the repository is public and the\n" +
      "  licence does not permit redistributing the binary. Install the file\n" +
      "  at the path above — locally by hand, in CI from private storage —\n" +
      "  and build again.\n",
  );
  process.exit(1);
}
