"use client";

import Image from "next/image";

import { RevealBlock, RevealText } from "@/components/ui/reveal-text";
import { useLocale } from "@/components/locale-link";
import type { Locale } from "@/lib/i18n";
import { getDictionarySync } from "@/lib/i18n/dictionary-catalog";
import type { ContentBlock } from "@/lib/cms-content";
import { cmsImage, cmsText } from "@/lib/cms-resolve";
import { pageHeadingScale } from "@/lib/i18n/type-scale";
import { SITE_IMAGES } from "@/lib/site-images";
import { cn } from "@/lib/utils";

/**
 * Vision, Values & Mission — the "why" chapter of the Company page.
 *
 * One switchyard photograph is the section BACKGROUND (not three plates).
 * Vision / Mission / Values stay as labelled text blocks on top of it.
 * The scrim is lighter in the heading band so the yard reads through,
 * then closes behind the denser Vision / Mission / Values copy.
 *
 * Statements are from the Company Profile (2025-2026).
 */

type Value = {
  number: string;
  title: string;
  description: string;
};

const VISION: Record<Locale, string> = {
  en: "To be the reference manufacturer of composite insulation for high-voltage networks across the Middle East, Africa, South America and Eastern Europe — the supplier utilities specify when a line has to stay energised for thirty years.",
  fa: "سازندهٔ مرجع عایق کامپوزیتی برای شبکه‌های فشار قوی در خاورمیانه، آفریقا، آمریکای جنوبی و اروپای شرقی — تأمین‌کننده‌ای که شرکت‌های برق وقتی خطی باید سی سال برق‌دار بماند، نامش را در مشخصات می‌نویسند.",
};

const MISSION: Record<Locale, string> = {
  en: "To design, test and manufacture composite and hybrid insulators, transformer bushings and line hardware to IEC standards from 6 to 1000 kV, and to support them in the field with engineering judgement rather than a catalogue number.",
  fa: "طراحی، آزمون و تولید مقرهٔ کامپوزیتی و هیبریدی، بوشینگ ترانسفورماتور و یراق خط بر اساس استانداردهای IEC در محدودهٔ 6 تا 1000 kV، و پشتیبانی از آن‌ها در میدان با قضاوت مهندسی، نه با شمارهٔ کاتالوگ.",
};

const VALUES: Record<Locale, readonly Value[]> = {
  en: [
    {
      number: "01",
      title: "Excellence in innovation",
      description:
        "Research, tooling and testing capacity are funded ahead of demand, so new insulator families reach the field proven rather than promised.",
    },
    {
      number: "02",
      title: "Leadership by example",
      description:
        "Engineering discipline and workplace safety are set at management level and practised on the shop floor, not delegated to a policy document.",
    },
    {
      number: "03",
      title: "Integrity & transparency",
      description:
        "Test reports, material data and commercial terms are shared in full. Utilities specify our products on evidence, not assurance.",
    },
    {
      number: "04",
      title: "Client focus",
      description:
        "Bespoke fittings, site audits and pollution studies sit inside the relationship — we solve the network problem, not only the purchase order.",
    },
    {
      number: "05",
      title: "Employee-centred approach",
      description:
        "Skilled specialists and technocrats stay for decades. Continuity of people is what makes continuity of product quality possible.",
    },
  ],
  fa: [
    {
      number: "01",
      title: "برتری در نوآوری",
      description:
        "ظرفیت تحقیق، قالب‌سازی و آزمون پیش از تقاضا تأمین می‌شود، تا خانوادهٔ جدید مقره اثبات‌شده به میدان برسد، نه وعده‌داده‌شده.",
    },
    {
      number: "02",
      title: "پیشگامی در عمل",
      description:
        "نظم مهندسی و ایمنی محیط کار در سطح مدیریت تعیین و در سالن تولید اجرا می‌شود، نه واگذار به یک سند خط‌مشی.",
    },
    {
      number: "03",
      title: "درستی و شفافیت",
      description:
        "گزارش تست، داده‌های مواد و شرایط تجاری به‌طور کامل در اختیار قرار می‌گیرد. شرکت‌های برق محصول ما را بر پایهٔ شواهد انتخاب می‌کنند، نه اطمینان‌دادن.",
    },
    {
      number: "04",
      title: "تمرکز بر مشتری",
      description:
        "یراق سفارشی، بازدید سایت و مطالعهٔ آلودگی بخشی از همکاری است — ما مسئلهٔ شبکه را حل می‌کنیم، نه فقط سفارش خرید را.",
    },
    {
      number: "05",
      title: "رویکرد کارمندمحور",
      description:
        "متخصصان و کارشناسان فنی دهه‌ها می‌مانند. پیوستگی نیروی انسانی است که پیوستگی کیفیت محصول را ممکن می‌کند.",
    },
  ],
};

export function VisionValuesSection({ cms }: { cms?: ContentBlock } = {}) {
  const locale = useLocale();
  const dict = getDictionarySync(locale);
  const eyebrow = cmsText(
    cms,
    "eyebrow",
    locale === "fa" ? "چشم‌انداز، ارزش‌ها و مأموریت" : "Vision, Values & Mission",
  );
  const title = cmsText(
    cms,
    "title",
    locale === "fa"
      ? "ساخته‌شده برای شبکه، نه برای فصل مالی."
      : "Built to carry the grid, not the quarter.",
  );
  const vision = cmsText(cms, "body", VISION[locale]);
  /** `ContentBlock` has a single body slot — vision owns it, mission stays fixed. */
  const mission = MISSION[locale];
  const plate = cmsImage(cms, SITE_IMAGES.visionSwitchyard) ?? SITE_IMAGES.visionSwitchyard;

  const cmsItems = cms?.items?.filter((i) => i.label.trim() && i.body?.trim()) ?? [];
  const values: readonly Value[] =
    cmsItems.length > 0
      ? cmsItems.map((i, idx) => ({
          number: String(idx + 1).padStart(2, "0"),
          title: i.label,
          description: i.body!.trim(),
        }))
      : VALUES[locale];

  return (
    <section
      className="relative isolate overflow-hidden bg-background"
      aria-labelledby="vision-heading"
    >
      {/*
        One photograph for the whole chapter — background, not a figure.

        `alt=""`: decorative ground. The eyebrow and heading carry the
        announcement; a screen reader should not hear a corona-ring caption
        first.

        Scrim is lighter than the previous wash so the blue sky and posts
        stay visible in the heading band, then closes behind Vision /
        Mission / Values where the type runs dense. Keyed to `background`
        so both themes keep designed contrast.
      */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-x-0 top-0 h-[22rem] [mask-image:linear-gradient(to_bottom,black_62%,transparent)] md:inset-0 md:h-auto md:[mask-image:none]">
          <Image
            src={plate}
            alt=""
            fill
            sizes="100vw"
            quality={88}
            className="object-cover object-[center_22%] [filter:contrast(1.1)_saturate(1.22)_brightness(1.08)]"
          />
        </div>
        {/*
          Light scrim: photograph stays visible through the heading band;
          opacity only rises where Vision / Mission / Values type is dense.
          Horizontal wash only on the reading edge of the title.
        */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/40 via-[36%] to-background/[0.92] dark:from-background/10 dark:via-background/55 dark:via-[36%] dark:to-background/[0.94]" />
        <div className="absolute inset-x-0 top-0 h-[38%] bg-gradient-to-r from-background/45 via-background/15 via-[45%] to-transparent dark:from-background/50 dark:via-background/18" />
      </div>

      <div className="px-6 py-20 md:px-12 md:py-24 lg:px-20 lg:py-28">
        <div className="border-t border-border pt-12 md:pt-16">
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-burgundy">
            {eyebrow}
          </p>

          <h2 id="vision-heading" className="mt-4 max-w-3xl">
            <RevealText
              as="span"
              className={cn(
                "block font-hero-slogan text-brand-heading font-bold uppercase leading-[1.05] tracking-tight",
                pageHeadingScale(locale),
              )}
            >
              {title}
            </RevealText>
          </h2>

          <div className="mt-12 grid gap-10 border-t border-border pt-10 md:mt-16 md:grid-cols-2 md:gap-16 md:pt-12">
            <RevealBlock>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-burgundy">
                {dict.sections.vision}
              </p>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
                {vision}
              </p>
            </RevealBlock>
            <RevealBlock delayMs={220}>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-burgundy">
                {dict.sections.mission}
              </p>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
                {mission}
              </p>
            </RevealBlock>
          </div>

          <p className="mt-16 text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-burgundy md:mt-20">
            {dict.sections.values}
          </p>
          <RevealBlock as="ul" className="mt-6">
            {values.map((value) => (
              <li
                key={value.number}
                className="grid gap-2 border-t border-border py-6 md:grid-cols-[4rem_minmax(0,14rem)_minmax(0,1fr)] md:items-baseline md:gap-8 md:py-7"
              >
                <span className="font-mono text-xs tabular text-muted-foreground">
                  {value.number}
                </span>
                <h3 className="text-base font-medium text-brand-heading md:text-lg">
                  {value.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground md:text-base">
                  {value.description}
                </p>
              </li>
            ))}
          </RevealBlock>
        </div>
      </div>
    </section>
  );
}
