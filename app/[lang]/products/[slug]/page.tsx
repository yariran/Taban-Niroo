import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import { LocaleLink } from "@/components/locale-link";
import { ArrowLeft, ArrowUpRight, ChevronRight, Send } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { RevealUp, RevealWords } from "@/components/ui/reveal-words";
import { ScrollPan } from "@/components/ui/scroll-pan";
import {
  techTableBodyCellClass,
  techTableBodyStickyClass,
  techTableClass,
  techTableHeadCellClass,
  techTableHeadStickyClass,
} from "@/components/ui/tech-table";
import { cn } from "@/lib/utils";
import {
  FAMILY_ANCHOR,
  FAMILY_INDEX,
  resolveProductImage,
  type Product,
} from "@/lib/products";
import {
  getAllProductSlugsAsync,
  getProductBySlugAsync,
  getRelatedProductsAsync,
} from "@/lib/cms-products";
import { getSiteUrl } from "@/lib/site-url";
import { absoluteUrl, pageSocial, pageSocialFor } from "@/lib/seo";
import { localeFromParams, LOCALES, type Locale } from "@/lib/i18n";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { familyLabel } from "@/lib/i18n/family-labels";
import { techHeaders } from "@/lib/i18n/tech-table-labels";

type Props = { params: Promise<{ lang: string; slug: string }> };

export const dynamicParams = true;

export async function generateStaticParams() {
  const slugs = await getAllProductSlugsAsync();
  return LOCALES.flatMap((lang) => slugs.map((slug) => ({ lang, slug })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const lang = await localeFromParams(params);
  const product = await getProductBySlugAsync(slug, lang);
  if (!product) {
    return pageSocialFor("notFound", lang, { noIndex: true });
  }

  const title = `${product.name}${product.voltageClass ? ` · ${product.voltageClass}` : ""}`;
  const description = product.summary;
  const thumbnail = resolveProductImage(product);
  const imageAbs = thumbnail ? absoluteUrl(thumbnail) : undefined;

  return pageSocial({
    title,
    description,
    path: `/products/${product.id}`,
    imageUrl: imageAbs,
    imageAlt: product.name,
    locale: lang,
  });
}

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params;
  const lang = await localeFromParams(params);
  const [product, dict] = await Promise.all([
    getProductBySlugAsync(slug, lang),
    getDictionary(lang),
  ]);
  if (!product) notFound();
  const th = techHeaders();

  const related = await getRelatedProductsAsync(product.id, 3, lang);
  const familyIdx = FAMILY_INDEX[product.family];
  const thumbnail = resolveProductImage(product);
  const siteUrl = getSiteUrl();

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.summary,
    url: `${siteUrl}/products/${product.id}`,
    category: product.family,
    sku: product.id,
    mpn: product.catalogueRef || product.id,
    brand: {
      "@type": "Brand",
      name: "Taban Niroo · DPL",
    },
    manufacturer: {
      "@type": "Organization",
      name: "Taban Niroo",
      url: siteUrl,
    },
    ...(thumbnail
      ? { image: absoluteUrl(thumbnail, siteUrl) }
      : {}),
    offers: {
      "@type": "Offer",
      url: `${siteUrl}/contact?ref=${encodeURIComponent(product.id)}`,
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
      businessFunction: "https://schema.org/Sell",
    },
    additionalProperty: [
      product.voltageClass && {
        "@type": "PropertyValue",
        name: "Voltage class",
        value: product.voltageClass,
      },
      product.standard && {
        "@type": "PropertyValue",
        name: "Standards",
        value: product.standard,
      },
      product.subFamily && {
        "@type": "PropertyValue",
        name: "Sub-family",
        value: product.subFamily,
      },
    ].filter(Boolean),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: siteUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Products",
        item: `${siteUrl}/products`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: product.family,
        item: `${siteUrl}/products#${FAMILY_ANCHOR[product.family]}`,
      },
      {
        "@type": "ListItem",
        position: 4,
        name: product.name,
        item: `${siteUrl}/products/${product.id}`,
      },
    ],
  };

  const benefits = deriveBenefits(product, lang);

  return (
    <main id="main-content" className="min-h-screen bg-background">
      <SiteHeader />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Hero */}
      <section className="relative overflow-hidden bg-background pb-16 pt-32 md:pb-24 md:pt-40">
        <div className="grain-layer opacity-30" aria-hidden />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[520px]"
          style={{
            backgroundImage:
              "radial-gradient(120% 70% at 50% 0%, rgb(var(--accent-volt) / 0.10), transparent 55%)",
          }}
        />

        <div className="relative mx-auto grid w-full max-w-7xl grid-cols-1 gap-10 px-6 md:px-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14 lg:px-20">
          <div>
            <nav
              aria-label={dict.ui.breadcrumbAria}
              className="flex flex-wrap items-center gap-1.5 text-[11px] uppercase tracking-[0.22em] text-muted-foreground"
            >
              <LocaleLink
                href="/"
                className="transition-colors hover:text-foreground"
              >
                {dict.ui.home}
              </LocaleLink>
              <ChevronRight size={11} aria-hidden strokeWidth={1.7} />
              <LocaleLink
                href="/products"
                className="transition-colors hover:text-foreground"
              >
                {dict.nav.products}
              </LocaleLink>
              <ChevronRight size={11} aria-hidden strokeWidth={1.7} />
              <LocaleLink
                href={`/products#${FAMILY_ANCHOR[product.family]}`}
                className="transition-colors hover:text-foreground"
              >
                {familyLabel(product.family, lang)}
              </LocaleLink>
              <ChevronRight size={11} aria-hidden strokeWidth={1.7} />
              <span className="text-foreground" aria-current="page">
                {product.name}
              </span>
            </nav>

            <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.28em] text-muted-foreground">
              {familyIdx} · {product.subFamily}
            </p>

            <RevealWords
              as="h1"
              className="mt-5 block font-medium leading-[1.04] tracking-tight text-foreground text-[clamp(2.25rem,5.5vw,3.85rem)]"
            >
              {product.name}
            </RevealWords>

            <RevealUp delay={140}>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">
                {product.summary}
              </p>
            </RevealUp>

            <RevealUp delay={220}>
              <div className="mt-9 flex flex-wrap items-center gap-3">
                <LocaleLink
                  href={`/contact?ref=${encodeURIComponent(product.id)}`}
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-brand-burgundy"
                >
                  <Send size={14} aria-hidden strokeWidth={1.75} />
                  {dict.productsUi.requestQuote}
                </LocaleLink>
                <LocaleLink
                  href={`/products#${FAMILY_ANCHOR[product.family]}`}
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-foreground"
                >
                  <ArrowLeft size={14} aria-hidden strokeWidth={1.75} />
                  {dict.productsUi.backToFamily}
                </LocaleLink>
              </div>
            </RevealUp>
          </div>

          {/* Visual block */}
          <RevealUp delay={260}>
            <div className="product-plate relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-border/40 shadow-elevate dark:border-white/[0.08]">
              <Image
                src={thumbnail}
                alt={`${product.family} — ${product.name}`}
                fill
                sizes="(min-width: 1024px) 40vw, (min-width: 640px) 60vw, 100vw"
                quality={92}
                className="object-contain object-center p-4 md:p-5"
                priority
              />

              <div className="absolute start-4 top-4 z-[1] rounded-full border border-brand-navy/15 bg-white/90 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-brand-navy backdrop-blur-sm dark:border-white/25 dark:bg-black/40 dark:text-white">
                DPL · {product.catalogueRef}
              </div>

              {product.voltageClass && (
                <div className="absolute end-4 top-4 z-[1] rounded-full border border-brand-navy/15 bg-white/90 px-3 py-1 text-[10px] uppercase tracking-[0.22em] text-brand-navy backdrop-blur-sm dark:border-white/25 dark:bg-black/40 dark:text-white">
                  {product.voltageClass}
                </div>
              )}
            </div>
          </RevealUp>
        </div>
      </section>

      {/* Spec strip */}
      <section className="border-y border-border/50 bg-muted/20 dark:border-white/[0.06] dark:bg-white/[0.025]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-px px-6 md:grid-cols-4 md:px-12 lg:px-20">
          <SpecTile
            label={dict.productsUi.family}
            value={familyLabel(product.family, lang)}
          />
          <SpecTile label={dict.productsUi.subFamily} value={product.subFamily} />
          <SpecTile
            label={dict.productsUi.voltageClass}
            value={product.voltageClass ?? "—"}
            tabular
          />
          <SpecTile
            label={dict.productsUi.standards}
            value={product.standard ?? "—"}
            small
          />
        </div>
      </section>

      {/* Body */}
      <section className="bg-background py-20 md:py-28">
        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-12 px-6 md:px-12 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-16 lg:px-20">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-muted-foreground">
              01 · {dict.productsUi.briefEyebrow}
            </p>
            <RevealUp>
              <div className="mt-6 space-y-5 text-base leading-relaxed text-foreground/85 md:text-[17px] md:leading-[1.7]">
                <p>{product.summary}</p>
                <p>
                  <span className="font-medium text-foreground">
                    {dict.productsUi.typicalApplications}
                  </span>{" "}
                  {product.applications}
                  {product.voltageClass &&
                    ` ${dict.productsUi.voltageClassSentence.replace(
                      "{value}",
                      product.voltageClass,
                    )}`}
                </p>
                {product.standard && (
                  <p>
                    <span className="font-medium text-foreground">
                      {dict.productsUi.standardsAndTesting}
                    </span>{" "}
                    {product.standard}.
                  </p>
                )}
              </div>
            </RevealUp>
          </div>

          <RevealUp delay={140}>
            <aside>
              <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-muted-foreground">
                02 · {dict.productsUi.whyEyebrow}
              </p>
              <ul className="mt-6 space-y-4">
                {benefits.map((b) => (
                  <li
                    key={b.title}
                    className="card-spotlight rounded-xl border border-border/50 bg-card/70 p-4 dark:border-white/[0.06] dark:bg-card/40"
                  >
                    <p className="text-[10.5px] font-mono uppercase tracking-[0.22em] text-muted-foreground">
                      {b.tag}
                    </p>
                    <p className="mt-1.5 text-sm font-semibold tracking-tight text-foreground">
                      {b.title}
                    </p>
                    <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                      {b.body}
                    </p>
                  </li>
                ))}
              </ul>
            </aside>
          </RevealUp>
        </div>
      </section>

      {/* Variants */}
      {product.variants && product.variants.length > 0 && (
        <section className="border-t border-border/60 bg-muted/15 py-20 dark:border-white/[0.06] dark:bg-white/[0.02] md:py-24">
          <div className="mx-auto w-full max-w-7xl px-6 md:px-12 lg:px-20">
            <div className="mb-10 flex items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-muted-foreground">
                  03 · {dict.productsUi.technicalEyebrow}
                </p>
                <h2 className="mt-3 font-medium leading-tight tracking-tight text-foreground text-[clamp(1.6rem,3.4vw,2.25rem)]">
                  {dict.productsUi.availableReferences}
                </h2>
              </div>
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
                {product.variants.length} {dict.productsUi.refsSuffix}
              </span>
            </div>

            <div className="rounded-2xl border border-border/50 bg-card/60 shadow-elevate dark:border-white/[0.08] dark:bg-card/40">
              <ScrollPan
                ariaLabel={`${product.name} technical data`}
                fadeFrom="from-card"
                className="rounded-2xl"
                passVerticalScroll
              >
                {product.variants.some((v) => v.technical) ? (
                  <ProductTechnicalTable product={product} />
                ) : (
                  <table className={cn(techTableClass, "min-w-[640px] tabular")}>
                    <thead>
                      <tr>
                        <th scope="col" className={techTableHeadStickyClass}>
                          {th.type}
                        </th>
                        <th scope="col" className={techTableHeadCellClass}>
                          {th.ratedVoltage}
                        </th>
                        <th scope="col" className={techTableHeadCellClass}>
                          {th.sectionLength}
                        </th>
                        <th scope="col" className={techTableHeadCellClass}>
                          {th.creepageDistance}
                        </th>
                        <th scope="col" className={techTableHeadCellClass}>
                          {th.notes}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {product.variants.map((v) => (
                        <tr
                          key={v.code}
                          className="border-t border-border/40 transition-colors hover:bg-muted/20 dark:border-white/[0.05] dark:hover:bg-white/[0.025]"
                        >
                          <td className="px-5 py-3 font-medium text-foreground">
                            {v.code}
                          </td>
                          <td className="px-5 py-3 text-foreground/85">
                            {v.voltage}
                          </td>
                          <td className="px-5 py-3 text-muted-foreground">
                            {v.sectionLength ?? "—"}
                          </td>
                          <td className="px-5 py-3 text-muted-foreground">
                            {v.creepage ?? "—"}
                          </td>
                          <td className="px-5 py-3 text-muted-foreground">
                            {v.notes ?? "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </ScrollPan>
            </div>

            <p className="mt-3 text-[11px] text-muted-foreground md:hidden">
              {dict.productsUi.swipeHint}
            </p>
            <p className="mt-3 hidden text-[11px] text-muted-foreground md:block">
              {dict.productsUi.dragHint}
            </p>
          </div>
        </section>
      )}

      {/* Related */}
      {related.length > 0 && (
        <section className="bg-background py-20 md:py-24">
          <div className="mx-auto w-full max-w-7xl px-6 md:px-12 lg:px-20">
            <div className="mb-10 flex items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-muted-foreground">
                  04 · {dict.productsUi.sameFamilyEyebrow}
                </p>
                <h2 className="mt-3 font-medium leading-tight tracking-tight text-foreground text-[clamp(1.5rem,3vw,2.1rem)]">
                  {dict.productsUi.relatedReferences}
                </h2>
              </div>
              <LocaleLink
                href={`/products#${FAMILY_ANCHOR[product.family]}`}
                className="hidden items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-foreground transition-colors hover:text-foreground/70 md:inline-flex"
              >
                {dict.productsUi.viewFamily}
                <ArrowUpRight size={12} aria-hidden />
              </LocaleLink>
            </div>

            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <li key={r.id}>
                  <LocaleLink
                    href={`/products/${r.id}`}
                    className="group interactive-lift flex h-full flex-col overflow-hidden rounded-2xl border border-border/40 bg-card/80 dark:border-white/[0.08] dark:bg-card/40"
                  >
                    <div className="product-plate relative aspect-[4/3] w-full overflow-hidden">
                      <Image
                        src={resolveProductImage(r)}
                        alt={r.name}
                        fill
                        sizes="(min-width: 1024px) 28vw, (min-width: 640px) 45vw, 92vw"
                        quality={92}
                        className="object-contain object-center p-3"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                        {FAMILY_INDEX[r.family]} · {r.subFamily}
                      </p>
                      <p className="mt-2 text-base font-semibold tracking-tight text-foreground">
                        {r.name}
                      </p>
                      <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-muted-foreground">
                        {r.summary}
                      </p>
                      <span className="mt-auto inline-flex items-center gap-1 pt-4 text-[10.5px] font-medium uppercase tracking-[0.18em] text-foreground/70 transition-colors group-hover:text-foreground">
                        {dict.productsUi.viewDetail}
                        <ArrowUpRight size={11} aria-hidden />
                      </span>
                    </div>
                  </LocaleLink>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <SiteFooter locale={lang} />
    </main>
  );
}

/** Same column order as the catalogue modal tech table. */
const TECH_CORE_COLUMNS = [
  "ratedVoltage",
  "sml",
  "sectionLength",
  "arcingDistance",
  "shedDiameter",
  "minimumCreepage",
] as const;

const TECH_FULL_ELECTRICAL = [
  "impulseWithstand",
  "impulseNegative",
  "dryWithstand",
  "wetWithstand",
] as const;

/** All non-MV-24/36 products: Switching + Lightning + Power. */
const TECH_HV_ELECTRICAL = [
  "switchingWithstand",
  "impulseWithstand",
  "wetWithstand",
] as const;

const FULL_ELECTRICAL_SUBHEADER_IDS = new Set([
  "line-post-24-36",
  "suspension-tension-24-36",
]);

const BUSHING_TECH_IDS = new Set(["hollow-core-insulator"]);

const BUSHING_BODY_COLUMNS = [
  "ratedVoltage",
  "ratedCurrent",
  "wetWithstand",
  "impulseWithstand",
  "minimumCreepage",
  "arcingDistance",
  "weight",
] as const;

function techBodyColumns(productId: string) {
  if (BUSHING_TECH_IDS.has(productId)) {
    return [...BUSHING_BODY_COLUMNS] as const;
  }
  if (FULL_ELECTRICAL_SUBHEADER_IDS.has(productId)) {
    return [...TECH_CORE_COLUMNS, ...TECH_FULL_ELECTRICAL, "weight"] as const;
  }
  return [...TECH_CORE_COLUMNS, ...TECH_HV_ELECTRICAL, "weight"] as const;
}

function ProductTechnicalTable({ product }: { product: Product }) {
  const th = techHeaders();
  const rows = product.variants ?? [];
  const isBushing = BUSHING_TECH_IDS.has(product.id);
  const fullElectrical =
    !isBushing && FULL_ELECTRICAL_SUBHEADER_IDS.has(product.id);
  const hasSwitching = !isBushing && !fullElectrical;
  const bodyColumns = techBodyColumns(product.id);
  const rowSpan = fullElectrical ? 2 : 1;

  if (isBushing) {
    return (
      <table className={cn(techTableClass, "min-w-[980px] tabular")}>
        <thead>
          <tr>
            <th scope="col" className={techTableHeadStickyClass}>
              {th.type}
            </th>
            <th scope="col" className={techTableHeadCellClass}>
              Rated Voltage [kV]
            </th>
            <th scope="col" className={techTableHeadCellClass}>
              Rated Current [A]
            </th>
            <th scope="col" className={techTableHeadCellClass}>
              PF [kV]
            </th>
            <th scope="col" className={techTableHeadCellClass}>
              BIL [kV]
            </th>
            <th scope="col" className={techTableHeadCellClass}>
              CD [mm]
            </th>
            <th scope="col" className={techTableHeadCellClass}>
              Arcing distance [mm]
            </th>
            <th scope="col" className={techTableHeadCellClass}>
              Weight [kg]
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, idx) => {
            const isLast = idx === rows.length - 1;
            const tech = row.technical;
            return (
              <tr key={row.code} className="bg-background">
                <td
                  className={cn(
                    techTableBodyStickyClass,
                    !isLast && "border-b border-border/70",
                  )}
                >
                  {row.code}
                </td>
                {bodyColumns.map((key, i) => {
                  const value = tech?.[key];
                  return (
                    <td
                      key={key}
                      className={cn(
                        techTableBodyCellClass,
                        i !== bodyColumns.length - 1 &&
                          "border-e border-border/70",
                        !isLast && "border-b border-border/70",
                      )}
                    >
                      {value && value.trim().length > 0 ? (
                        value
                      ) : (
                        <span className="text-muted-foreground/50">—</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    );
  }

  return (
    <table
      className={cn(
        techTableClass,
        fullElectrical || hasSwitching
          ? "min-w-[980px] tabular"
          : "min-w-[820px] tabular",
      )}
    >
      <thead>
        <tr>
          <th rowSpan={rowSpan} scope="col" className={techTableHeadStickyClass}>
            {th.type}
          </th>
          <th rowSpan={rowSpan} scope="col" className={techTableHeadCellClass}>
            {th.ratedVoltage}
          </th>
          <th rowSpan={rowSpan} scope="col" className={techTableHeadCellClass}>
            {th.sml}
          </th>
          <th rowSpan={rowSpan} scope="col" className={techTableHeadCellClass}>
            {th.sectionLength}
          </th>
          <th rowSpan={rowSpan} scope="col" className={techTableHeadCellClass}>
            {th.arcingDistance}
          </th>
          <th rowSpan={rowSpan} scope="col" className={techTableHeadCellClass}>
            {th.shedDiameter}
          </th>
          <th rowSpan={rowSpan} scope="col" className={techTableHeadCellClass}>
            {th.creepageDistance}
          </th>
          {fullElectrical ? (
            <>
              <th colSpan={2} scope="colgroup" className={techTableHeadCellClass}>
                {th.lightningImpulse}
              </th>
              <th colSpan={2} scope="colgroup" className={techTableHeadCellClass}>
                {th.powerFrequency}
              </th>
            </>
          ) : (
            <>
              {hasSwitching ? (
                <th scope="col" className={techTableHeadCellClass}>
                  {th.switchingImpulse}
                </th>
              ) : null}
              <th scope="col" className={techTableHeadCellClass}>
                {th.lightningImpulse}
              </th>
              <th scope="col" className={techTableHeadCellClass}>
                {th.wetPowerFrequency}
              </th>
            </>
          )}
          <th rowSpan={rowSpan} scope="col" className={techTableHeadCellClass}>
            {th.weight}
          </th>
        </tr>
        {fullElectrical ? (
          <tr>
            <th scope="col" className={techTableHeadCellClass}>
              {th.positive}
            </th>
            <th scope="col" className={techTableHeadCellClass}>
              {th.negative}
            </th>
            <th scope="col" className={techTableHeadCellClass}>
              {th.dry}
            </th>
            <th scope="col" className={techTableHeadCellClass}>
              {th.wet}
            </th>
          </tr>
        ) : null}
      </thead>
      <tbody>
        {rows.map((row, idx) => {
          const isLast = idx === rows.length - 1;
          const tech = row.technical;
          return (
            <tr key={row.code} className="bg-background">
              <td
                className={cn(
                  techTableBodyStickyClass,
                  !isLast && "border-b border-border/70",
                )}
              >
                {row.code}
              </td>
              {bodyColumns.map((key, i) => {
                const value = tech?.[key];
                return (
                  <td
                    key={key}
                    className={cn(
                      techTableBodyCellClass,
                      i !== bodyColumns.length - 1 &&
                        "border-e border-border/70",
                      !isLast && "border-b border-border/70",
                    )}
                  >
                    {value && value.trim().length > 0 ? (
                      value
                    ) : (
                      <span className="text-muted-foreground/50">—</span>
                    )}
                  </td>
                );
              })}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function SpecTile({
  label,
  value,
  small,
  tabular,
}: {
  label: string;
  value: string;
  small?: boolean;
  tabular?: boolean;
}) {
  return (
    <div className="bg-background px-5 py-6 dark:bg-background/40 md:px-7 md:py-8">
      <p className="font-mono text-[10.5px] uppercase tracking-[0.22em] text-muted-foreground">
        {label}
      </p>
      <p
        className={`mt-2 leading-tight tracking-tight text-foreground ${
          small ? "text-[13.5px] leading-snug" : "text-base font-medium md:text-lg"
        } ${tabular ? "tabular" : ""}`}
      >
        {value}
      </p>
    </div>
  );
}

/**
 * Lightweight, deterministic benefit derivation.
 *
 * Instead of authoring a separate "benefits" array on every product (which
 * ages quickly), the page synthesises three short value props from the
 * product's family and subFamily. Stable, hand-curated copy per category.
 */
type Benefit = { tag: string; title: string; body: string };

/** Hand-curated benefit copy per locale; keys are shared across both. */
const BENEFIT_COPY: Record<
  Locale,
  {
    base: [Benefit, Benefit, Benefit];
    hybridCore: Benefit;
    bushingSafety: Benefit;
    cableSealing: Benefit;
    feederOperability: Benefit;
    creepageRetrofit: Benefit;
  }
> = {
  en: {
    base: [
      {
        tag: "Hydrophobicity",
        title: "Self-cleaning silicone housing",
        body: "HTV silicone sheds repel pollution, salt and moisture so leakage currents stay low between cleanings.",
      },
      {
        tag: "Mechanical",
        title: "ECR fiberglass core",
        body: "Boron-free ECR fiberglass rod absorbs cantilever and tension loads with no creep over the design life.",
      },
      {
        tag: "Service life",
        title: "Sealed triple-junction point",
        body: "End fittings are hermetically sealed against moisture infiltration, the most common failure mode in HV insulators.",
      },
    ],
    hybridCore: {
      tag: "Dielectric",
      title: "Porcelain core, silicone skin",
      body: "Mechanical rigidity of ceramic with the hydrophobic surface of silicone — engineered for polluted environments.",
    },
    bushingSafety: {
      tag: "Safety",
      title: "Explosion-resistant housing",
      body: "Composite housing absorbs internal pressure rises far better than ceramic; no shattering at fault.",
    },
    cableSealing: {
      tag: "Sealing",
      title: "Stress-controlled silicone",
      body: "Molded silicone insert manages the electrical stress at the conductor-screen junction without lubricant migration.",
    },
    feederOperability: {
      tag: "Operability",
      title: "Field-serviceable hardware",
      body: "Composite-bodied switchgear designed for fast field swaps with standard hot-line tools.",
    },
    creepageRetrofit: {
      tag: "Retrofit",
      title: "Drop-in upgrade path",
      body: "Adds creepage to an existing fleet without replacing core hardware — extends asset life by years.",
    },
  },
  fa: {
    base: [
      {
        tag: "آب‌گریزی",
        title: "محفظهٔ سیلیکونی خودتمیزشونده",
        body: "چترک‌های سیلیکون HTV آلودگی، نمک و رطوبت را پس می‌زنند، بنابراین جریان نشتی بین دو شست‌وشو پایین می‌ماند.",
      },
      {
        tag: "مکانیکی",
        title: "هستهٔ فایبرگلاس ECR",
        body: "میلهٔ فایبرگلاس ECR بدون بور، بارهای خمشی و کششی را در تمام عمر طراحی بدون خزش تحمل می‌کند.",
      },
      {
        tag: "عمر بهره‌برداری",
        title: "نقطهٔ اتصال سه‌گانهٔ آب‌بند",
        body: "یراق انتهایی به‌صورت هرمتیک در برابر نفوذ رطوبت آب‌بند شده است — شایع‌ترین مود خرابی در مقره‌های فشار قوی.",
      },
    ],
    hybridCore: {
      tag: "دی‌الکتریک",
      title: "هستهٔ پرسلان، پوست سیلیکونی",
      body: "صلبیت مکانیکی سرامیک همراه با سطح آب‌گریز سیلیکون — مهندسی‌شده برای محیط‌های آلوده.",
    },
    bushingSafety: {
      tag: "ایمنی",
      title: "محفظهٔ مقاوم در برابر انفجار",
      body: "محفظهٔ کامپوزیتی افزایش فشار داخلی را بسیار بهتر از سرامیک جذب می‌کند؛ در خطا خرد نمی‌شود.",
    },
    cableSealing: {
      tag: "آب‌بندی",
      title: "سیلیکون با کنترل تنش",
      body: "قطعهٔ سیلیکونی قالب‌گیری‌شده تنش الکتریکی را در محل اتصال هادی و شیلد، بدون مهاجرت روان‌کار مدیریت می‌کند.",
    },
    feederOperability: {
      tag: "بهره‌برداری",
      title: "یراق قابل سرویس در میدان",
      body: "کلیدزنی با بدنهٔ کامپوزیتی، طراحی‌شده برای تعویض سریع در میدان با ابزار استاندارد هات‌لاین.",
    },
    creepageRetrofit: {
      tag: "نوسازی",
      title: "مسیر ارتقای جانشین‌پذیر",
      body: "فاصلهٔ خزشی را به تجهیزات موجود می‌افزاید، بدون تغییر یراق اصلی — عمر دارایی را سال‌ها بیشتر می‌کند.",
    },
  },
};

function deriveBenefits(p: Product, locale: Locale): Benefit[] {
  const copy = BENEFIT_COPY[locale];
  const base: Benefit[] = [...copy.base];

  if (p.family === "Hybrid Insulators") base[1] = copy.hybridCore;
  if (p.family === "Transformer Bushings") base[2] = copy.bushingSafety;
  if (p.family === "Cable Accessories") base[0] = copy.cableSealing;
  if (p.family === "Overhead Feeder Line Composite")
    base[2] = copy.feederOperability;
  if (p.family === "Creepage Extenders & Covers")
    base[1] = copy.creepageRetrofit;

  return base;
}
