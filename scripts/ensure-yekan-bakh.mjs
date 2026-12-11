#!/usr/bin/env node
/**
 * Materialise the gitignored Yekan Bakh .woff2 when a CI/host provides it.
 * Used by `prebuild` so Vercel and GitHub Actions can build without committing
 * the commercial Fontiran binary.
 *
 * Sources (first match wins):
 * 1. File already on disk (local installs)
 * 2. Single base64 env YEKAN_BAKH_WOFF2 (Vercel — keep the woff2 ≤ ~48 KB so
 *    base64 fits the 64 KB total env budget when shared across environments)
 * 3. Split base64 env YEKAN_BAKH_WOFF2_A + YEKAN_BAKH_WOFF2_B (GitHub Actions;
 *    a single base64 blob can exceed GH's 64 KB per-secret limit)
 * 4. Private Vercel Blob pathname `yekan-bakh-wght.woff2` when
 *    BLOB_READ_WRITE_TOKEN is set (fallback if the store is active)
 *
 * Locally: leave the env unset and keep the file on disk (see
 * fonts/yekan-bakh/LICENCE.md). This script is a no-op when the file exists.
 */

import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const FONT_REL = "fonts/yekan-bakh/yekan-bakh-wght.woff2";
const BLOB_PATH = "yekan-bakh-wght.woff2";
const fontPath = resolve(process.cwd(), FONT_REL);

function writeFont(bytes, source) {
  if (bytes.length < 4 || bytes.subarray(0, 4).toString("ascii") !== "wOF2") {
    console.error(
      `ensure-yekan-bakh: decoded payload from ${source} is not a woff2 (missing wOF2 tag)`,
    );
    process.exit(1);
  }
  mkdirSync(dirname(fontPath), { recursive: true });
  writeFileSync(fontPath, bytes);
  console.log(
    `ensure-yekan-bakh: wrote ${FONT_REL} (${bytes.length} bytes via ${source})`,
  );
}

function decodeBase64Font(b64, source) {
  let bytes;
  try {
    bytes = Buffer.from(b64, "base64");
  } catch {
    console.error(`ensure-yekan-bakh: invalid base64 in ${source}`);
    process.exit(1);
  }
  writeFont(bytes, source);
  return true;
}

async function fromSingleEnv() {
  const whole = process.env.YEKAN_BAKH_WOFF2 ?? "";
  if (!whole) return false;
  return decodeBase64Font(whole, "YEKAN_BAKH_WOFF2");
}

async function fromSplitEnv() {
  const partA = process.env.YEKAN_BAKH_WOFF2_A ?? "";
  const partB = process.env.YEKAN_BAKH_WOFF2_B ?? "";
  if (!partA || !partB) return false;
  return decodeBase64Font(`${partA}${partB}`, "YEKAN_BAKH_WOFF2_A/B");
}

async function fromVercelBlob() {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return false;
  const { get } = await import("@vercel/blob");
  const result = await get(BLOB_PATH, { access: "private" });
  if (!result || result.statusCode !== 200 || !result.stream) {
    console.error(
      `ensure-yekan-bakh: blob ${BLOB_PATH} not found or empty (status ${result?.statusCode ?? "null"})`,
    );
    process.exit(1);
  }
  const bytes = Buffer.from(await new Response(result.stream).arrayBuffer());
  writeFont(bytes, `vercel-blob:${BLOB_PATH}`);
  return true;
}

if (existsSync(fontPath)) {
  process.exit(0);
}

if (await fromSingleEnv()) {
  process.exit(0);
}

if (await fromSplitEnv()) {
  process.exit(0);
}

if (await fromVercelBlob()) {
  process.exit(0);
}

// check-fonts.mjs will print the human-readable failure next.
process.exit(0);
