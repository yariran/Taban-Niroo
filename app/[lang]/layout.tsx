import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { OrganizationJsonLd } from "@/components/organization-json-ld";
import {
  isLocale,
  LOCALES,
  localeFromParams,
  localeOg,
  type Locale,
} from "@/lib/i18n";
import { setRequestLocale } from "@/lib/i18n/request-locale";
import { brandMark, hreflangAlternates, pageSeoCopy } from "@/lib/seo";
import { getSiteUrl } from "@/lib/site-url";

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

/** ISR so Blob CMS edits appear without a full redeploy. */
export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const locale = await localeFromParams(params);
  const home = pageSeoCopy("home", locale);
  const brand = brandMark(locale);
  const siteUrl = getSiteUrl();

  return {
    title: {
      default: home.title,
      template: `%s | ${brand}`,
    },
    description: home.description,
    applicationName: brand,
    openGraph: {
      type: "website",
      locale: localeOg(locale),
      alternateLocale: locale === "fa" ? ["en_US"] : ["fa_IR"],
      siteName: brand,
      title: home.title,
      description: home.description,
      url: `${siteUrl}/${locale}`,
    },
    twitter: {
      card: "summary_large_image",
      title: home.title,
      description: home.description,
    },
    alternates: {
      canonical: `/${locale}`,
      languages: hreflangAlternates("/"),
    },
    ...(locale === "fa"
      ? {
          keywords: [
            "مقره کامپوزیتی",
            "عایق فشار قوی",
            "مقره سیلیکونی",
            "مقره هیبریدی",
            "بوشینگ ترانسفورماتور",
            "متعلقات کابل",
            "IEC 61109",
            "IEC 62217",
            "تابان نیرو",
            "تولیدکننده مقره ایران",
          ],
        }
      : {}),
  };
}

export default async function LangLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const locale: Locale = lang;
  setRequestLocale(locale);

  return (
    <>
      <OrganizationJsonLd locale={locale} />
      {children}
    </>
  );
}
