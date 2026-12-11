import type { Locale } from "@/lib/i18n/config";
import type { InteractiveCountryKey } from "@/components/world-map/country-data";

/**
 * Display labels for the world map.
 *
 * `InteractiveCountryKey` is the English country name doing duty as an
 * identifier — it keys `COUNTRY_DATA`, the Natural Earth aliases and the
 * SVG shapes — so it must not be translated. These are the display strings
 * that sit on top of it, which is why they live here and not in
 * `country-data.ts`.
 *
 * Product lines keep their Latin family designations (Long Rod, Line Post,
 * Station Post) for the same reason the catalogue does: that is how the
 * Iranian power sector writes them.
 */
const COUNTRY_NAMES: Record<Locale, Record<InteractiveCountryKey, string>> = {
  en: {
    Iran: "Iran",
    Iraq: "Iraq",
    Turkey: "Turkey",
    Greece: "Greece",
    Morocco: "Morocco",
    Liberia: "Liberia",
    Ghana: "Ghana",
    Somalia: "Somalia",
    Afghanistan: "Afghanistan",
    Peru: "Peru",
    Colombia: "Colombia",
  },
  fa: {
    Iran: "ایران",
    Iraq: "عراق",
    Turkey: "ترکیه",
    Greece: "یونان",
    Morocco: "مراکش",
    Liberia: "لیبریا",
    Ghana: "غنا",
    Somalia: "سومالی",
    Afghanistan: "افغانستان",
    Peru: "پرو",
    Colombia: "کلمبیا",
  },
};

const COUNTRY_PRODUCTS: Record<
  Locale,
  Record<InteractiveCountryKey, readonly string[]>
> = {
  en: {
    Iran: ["Long rod composites", "Post insulators", "Transformer bushings"],
    Iraq: ["Suspension insulators", "Line post", "Creepage extenders"],
    Turkey: ["Hybrid posts", "HV long rods", "Cable accessories"],
    Greece: ["Station posts", "Hybrid insulators", "Fittings"],
    Morocco: ["Pollution-zone long rods", "Hybrid posts", "Covers"],
    Liberia: ["MV composites", "Distribution posts", "Accessories"],
    Ghana: ["Transmission long rods", "Line posts", "Bushings"],
    Somalia: ["MV suspension", "Post insulators", "Field fittings"],
    Afghanistan: ["HV long rods", "Hybrid posts", "Creepage covers"],
    Peru: ["High-altitude long rods", "Station posts", "Hybrid"],
    Colombia: ["Transmission composites", "Hybrid posts", "Accessories"],
  },
  fa: {
    Iran: ["کامپوزیتی Long Rod", "مقرهٔ اتکایی", "بوشینگ ترانسفورماتور"],
    Iraq: ["مقرهٔ آویزی", "Line Post", "افزایندهٔ فاصلهٔ خزشی"],
    Turkey: ["اتکایی هیبریدی", "Long Rod فشار قوی", "سرکابل و مفصل"],
    Greece: ["Station Post", "مقرهٔ هیبریدی", "یراق"],
    Morocco: ["Long Rod پهنهٔ آلوده", "اتکایی هیبریدی", "پوشش"],
    Liberia: ["کامپوزیتی فشار متوسط", "اتکایی توزیع", "متعلقات"],
    Ghana: ["Long Rod انتقال", "Line Post", "بوشینگ"],
    Somalia: ["آویزی فشار متوسط", "مقرهٔ اتکایی", "یراق میدانی"],
    Afghanistan: ["Long Rod فشار قوی", "اتکایی هیبریدی", "پوشش خزشی"],
    Peru: ["Long Rod ارتفاع بالا", "Station Post", "هیبریدی"],
    Colombia: ["کامپوزیتی انتقال", "اتکایی هیبریدی", "متعلقات"],
  },
};

export function countryName(
  key: InteractiveCountryKey,
  locale: Locale,
): string {
  return COUNTRY_NAMES[locale][key] ?? key;
}

export function countryProducts(
  key: InteractiveCountryKey,
  locale: Locale,
): readonly string[] {
  return COUNTRY_PRODUCTS[locale][key] ?? [];
}
