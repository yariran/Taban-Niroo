import { cache } from "react";
import type { Locale } from "@/lib/i18n/config";

/**
 * Per-request locale set from `app/[lang]/layout` via `params.lang`.
 *
 * Root layout must NOT call `headers()`/`cookies()` for locale — that forced
 * every HTML response to `private, no-store` (x-vercel-cache: MISS). Child
 * layouts run after the root, so root uses a path-based bootstrap script;
 * everything under `[lang]` reads this cache instead of dynamic APIs.
 */
const localeState = cache((): { current: Locale | undefined } => ({
  current: undefined,
}));

export function setRequestLocale(locale: Locale): void {
  localeState().current = locale;
}

export function getRequestLocale(): Locale | undefined {
  return localeState().current;
}
