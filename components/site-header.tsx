import { Header } from "@/components/header";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { isBlogEnabledForLocale, type Locale } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { DEFAULT_LOCALE } from "@/lib/i18n/config";

/**
 * Primary nav. Blog – R&D appears only in locales that have posts; see
 * `isBlogEnabledForLocale`.
 *
 * Prefer an explicit `locale` from the page (`params.lang`). Falls back to
 * `setRequestLocale` from `[lang]/layout` so we never need `headers()`.
 */
export async function SiteHeader({ locale }: { locale?: Locale } = {}) {
  const loc = locale ?? getRequestLocale() ?? DEFAULT_LOCALE;
  const dict = await getDictionary(loc);
  return (
    <Header
      brand={dict.brand}
      contactLabel={dict.nav.contact}
      navItems={[
        { label: dict.nav.company, href: "/about", hasMega: false },
        { label: dict.nav.products, href: "/products", hasMega: true },
        { label: dict.nav.projects, href: "/projects", hasMega: false },
        ...(isBlogEnabledForLocale(loc)
          ? [{ label: dict.nav.blog, href: "/blog", hasMega: false }]
          : []),
      ]}
    />
  );
}
