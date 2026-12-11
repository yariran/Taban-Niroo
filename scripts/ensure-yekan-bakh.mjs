#!/usr/bin/env node
/**
 * Materialise the gitignored Yekan Bakh .woff2 when a CI/host provides it
 * via env. Used by `prebuild` so Vercel and GitHub Actions can build without
 * committing the commercial Fontiran binary.
 *
 * Secrets are split (YEKAN_BAKH_WOFF2_A + YEKAN_BAKH_WOFF2_B) because a single
 * base64 blob exceeds GitHub Actions' 64 KB secret limit.
 *
 * Locally: leave the env unset and keep the file on disk (see
 * fonts/yekan-bakh/LICENCE.md). This script is a no-op when the file exists.
 */

import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const FONT_REL = "fonts/yekan-bakh/yekan-bakh-wght.woff2";
const fontPath = resolve(process.cwd(), FONT_REL);

if (existsSync(fontPath)) {
  process.exit(0);
}

const partA = process.env.YEKAN_BAKH_WOFF2_A ?? "";
const partB = process.env.YEKAN_BAKH_WOFF2_B ?? "";

if (!partA || !partB) {
  // check-fonts.mjs will print the human-readable failure next.
  process.exit(0);
}

let bytes;
try {
  bytes = Buffer.from(`${partA}${partB}`, "base64");
} catch {
  console.error("ensure-yekan-bakh: invalid base64 in YEKAN_BAKH_WOFF2_A/B");
  process.exit(1);
}

if (bytes.length < 4 || bytes.subarray(0, 4).toString("ascii") !== "wOF2") {
  console.error(
    "ensure-yekan-bakh: decoded payload is not a woff2 (missing wOF2 tag)",
  );
  process.exit(1);
}

mkdirSync(dirname(fontPath), { recursive: true });
writeFileSync(fontPath, bytes);
console.log(`ensure-yekan-bakh: wrote ${FONT_REL} (${bytes.length} bytes)`);
