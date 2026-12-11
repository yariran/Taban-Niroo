import { headers } from "next/headers";
import {
  DEFAULT_LOCALE,
  isLocale,
  type Locale,
} from "@/lib/i18n";
import {
  getDictionarySync,
  type Dictionary,
} from "@/lib/i18n/dictionary-catalog";
import { getRequestLocale } from "@/lib/i18n/request-locale";

export type { Dictionary };

/**
 * Prefer locale set by `app/[lang]/layout` (static-safe). Fall back to the
 * middleware `x-locale` header only outside that tree (e.g. root 404).
 * Cookie fallback removed — it forced dynamic HTML on every marketing page.
 */
export async function getLocale(): Promise<Locale> {
  const fromLayout = getRequestLocale();
  if (fromLayout) return fromLayout;

  const h = await headers();
  const fromHeader = h.get("x-locale")?.trim() ?? "";
  if (isLocale(fromHeader)) return fromHeader;

  return DEFAULT_LOCALE;
}

export async function getDictionary(locale?: Locale): Promise<Dictionary> {
  const loc = locale ?? (await getLocale());
  return getDictionarySync(loc);
}
