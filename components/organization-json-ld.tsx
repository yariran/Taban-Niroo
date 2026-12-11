import { getSiteUrl } from "@/lib/site-url";
import { ORGANIZATION_SAME_AS, brandMark, pageSeoCopy } from "@/lib/seo";
import { localeHtmlLang, type Locale } from "@/lib/i18n";

/**
 * Locale-aware Organization / WebSite JSON-LD. Lives under `[lang]` so the
 * root layout can stay free of `headers()` / `cookies()`.
 */
export function OrganizationJsonLd({ locale }: { locale: Locale }) {
  const siteUrl = getSiteUrl();
  const lang = localeHtmlLang(locale);
  const home = pageSeoCopy("home", locale);
  const brand = brandMark(locale);

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteUrl}#organization`,
        name: locale === "fa" ? "تابان نیرو" : "Taban Niroo",
        alternateName: locale === "fa" ? "Taban Niroo" : "تابان نیرو",
        legalName: "Taban Niroo · Dena Power Line Insulators",
        url: `${siteUrl}/${locale}`,
        logo: `${siteUrl}/icon-512.png`,
        image: `${siteUrl}/icon-512.png`,
        foundingDate: "1997",
        description: home.description,
        inLanguage: lang,
        areaServed: [
          "IR",
          "IQ",
          "AF",
          "TR",
          "GH",
          "LR",
          "MA",
          "SO",
          "GR",
          "PE",
          "CO",
        ],
        knowsAbout:
          locale === "fa"
            ? [
                "مقره کامپوزیتی فشار قوی",
                "مقره هیبریدی",
                "بوشینگ ترانسفورماتور",
                "متعلقات کابل",
                "IEC 61109",
                "IEC 62217",
              ]
            : [
                "High-voltage composite insulators",
                "Hybrid insulators",
                "Transformer bushings",
                "Cable accessories",
                "IEC 61109",
                "IEC 62217",
              ],
        address: [
          {
            "@type": "PostalAddress",
            name: locale === "fa" ? "دفتر مرکزی" : "Headquarters",
            streetAddress: "Taban Niroo Bldg, Shiraz Especial Economic Zone",
            addressLocality: "Shiraz",
            addressRegion: "Fars",
            addressCountry: "IR",
          },
          {
            "@type": "PostalAddress",
            name: locale === "fa" ? "دفتر تهران" : "Tehran office",
            streetAddress: "Office 9, No. 64, Saeedi Ave, Africa Blvd",
            addressLocality: "Tehran",
            addressCountry: "IR",
          },
        ],
        contactPoint: [
          {
            "@type": "ContactPoint",
            telephone: "+98-71-3717-5115",
            contactType: "sales",
            email: "info@taban-niroo.com",
            areaServed: "Worldwide",
            availableLanguage: ["en", "fa"],
          },
        ],
        sameAs: [...ORGANIZATION_SAME_AS],
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}#website`,
        url: `${siteUrl}/${locale}`,
        name: brand,
        publisher: { "@id": `${siteUrl}#organization` },
        inLanguage: lang,
        description: home.description,
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(structuredData),
      }}
    />
  );
}
