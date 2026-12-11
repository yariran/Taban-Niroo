"use client";

import Image from "next/image";
import { useRef } from "react";
import { PollutionPerformanceSection } from "@/components/sections/pollution-performance-section";
import { BlurReveal } from "@/components/ui/blur-reveal";
import { useLocale } from "@/components/locale-link";
import type { ContentBlock } from "@/lib/cms-content";
import { cmsText } from "@/lib/cms-resolve";
import { SITE_IMAGES } from "@/lib/site-images";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { useScrollScene } from "@/lib/use-scroll-scene";

type Criterion = {
  number: string;
  title: string;
  description: string;
};

/**
 * The six IEC/TS 60815-3 shed-profile criteria, kept verbatim from
 * `PollutionPerformanceSection` so the cinematic and static renderings never
 * drift. CMS items override them the same way.
 */
const CRITERIA = {
  en: [
    {
      number: "01",
      title: "Alternating shed classification",
      description:
        "Verifying shed overhang differences meet the standard's thresholds for effective self-cleaning.",
    },
    {
      number: "02",
      title: "Spacing versus shed overhang (s/p)",
      description:
        "Ensuring shed geometry avoids the risk of shed-to-shed arcing.",
    },
    {
      number: "03",
      title: "Minimum distance between sheds",
      description:
        "One of the most critical checks in profile evaluation — insufficient spacing can negate the benefit of added creepage distance entirely.",
    },
    {
      number: "04",
      title: "Creepage versus clearance (l/d)",
      description:
        "A localised check against arc bridging in deep, narrow sections of the profile.",
    },
    {
      number: "05",
      title: "Shed angle",
      description:
        "Balanced to allow effective natural washing without compromising creepage performance.",
    },
    {
      number: "06",
      title: "Creepage factor (CF)",
      description:
        "A global density check confirming the design meets pollution severity class requirements across SPS Class a through e.",
    },
  ],
  fa: [
    {
      number: "01",
      title: "طبقه‌بندی چترهای متناوب",
      description:
        "تأیید اینکه اختلاف بیرون‌زدگی چترها با آستانه‌های استاندارد برای خودتمیزشوندگی مؤثر هم‌خوان است.",
    },
    {
      number: "02",
      title: "فاصله در برابر بیرون‌زدگی چتر (s/p)",
      description: "اطمینان از هندسه‌ای که خطر قوس بین‌چتری را کم کند.",
    },
    {
      number: "03",
      title: "حداقل فاصله بین چترها",
      description:
        "یکی از حیاتی‌ترین کنترل‌های ارزیابی پروفیل — فاصلهٔ ناکافی می‌تواند سود فاصلهٔ خزشی اضافه را بی‌اثر کند.",
    },
    {
      number: "04",
      title: "خزش در برابر فاصلهٔ آزاد (l/d)",
      description:
        "کنترل موضعی در برابر پل‌زدن قوس در بخش‌های عمیق و باریک پروفیل.",
    },
    {
      number: "05",
      title: "زاویهٔ چتر",
      description: "تعادل میان شستشوی طبیعی مؤثر و حفظ عملکرد خزشی.",
    },
    {
      number: "06",
      title: "ضریب خزش (CF)",
      description:
        "کنترل سراسری چگالی برای اطمینان از برآورده‌شدن الزامات کلاس شدت آلودگی از SPS Class a تا e.",
    },
  ],
} as const satisfies Record<"en" | "fa", readonly Criterion[]>;

/**
 * Act II — the pinned criteria runway.
 *
 * Six IEC plates crossfade under a slow Ken Burns push while the criteria
 * advance one frame at a time. The reader stops moving through a list and
 * instead watches a scene resolve — one image per profile check.
 *
 * Under `prefers-reduced-motion` this collapses entirely to the existing
 * `PollutionPerformanceSection`, so every criterion stays in the DOM, in
 * order, with no runway and no video-style motion.
 */
export function RnDCinemaCriteria({ cms }: { cms?: ContentBlock } = {}) {
  const locale = useLocale();
  const loc = locale === "fa" ? "fa" : "en";
  const trackRef = useRef<HTMLDivElement>(null);
  const reduceMotion = usePrefersReducedMotion();
  const { band } = useScrollScene(trackRef, { disabled: reduceMotion });

  const cmsItems =
    cms?.items?.filter((i) => i.label.trim() && i.body?.trim()) ?? [];
  const criteria: readonly Criterion[] =
    cmsItems.length > 0
      ? cmsItems.map((i, idx) => ({
          number: String(idx + 1).padStart(2, "0"),
          title: i.label,
          description: i.body!.trim(),
        }))
      : CRITERIA[loc];

  const introPlate = SITE_IMAGES.pollutionCriteriaIntro;
  const plates = SITE_IMAGES.pollutionCriteria;
  const title = cmsText(
    cms,
    "title",
    loc === "fa" ? "هر پروفیل چتری،" : "Every shed profile,",
  );
  const titleLine2 = cmsText(
    cms,
    "titleLine2",
    loc === "fa"
      ? "در برابر IEC 60815-3 محاسبه می‌شود"
      : "calculated against IEC 60815-3",
  );

  // Reduced motion: hand the whole act back to the verified static section.
  if (reduceMotion) {
    return <PollutionPerformanceSection cms={cms} />;
  }

  /**
   * Runway budget: an opening title beat on its own plate, then one equal
   * band per criterion. Intro must not reuse criterion 01 — otherwise the
   * first two on-screen frames look identical.
   */
  const intro = band(0.02, 0.1);
  const frameSpan = 0.86 / criteria.length;
  const framesStart = 0.12;
  const introPlateOpacity =
    1 - band(framesStart - 0.02, framesStart + frameSpan * 0.2);

  /** Opacity of criterion plate `i` — each criterion owns one unique plate. */
  const plateOpacity = (i: number) => {
    const start = framesStart + i * frameSpan;
    const enter = band(start, start + frameSpan * 0.28);
    const exit =
      i === criteria.length - 1
        ? 0
        : band(start + frameSpan * 0.78, start + frameSpan);
    return enter * (1 - exit);
  };

  return (
    <section
      className="relative bg-brand-navy-deep"
      aria-labelledby="pollution-cinema-heading"
    >
      <h2 id="pollution-cinema-heading" className="sr-only">
        {title} {titleLine2}
      </h2>

      {/*
        Track and stage are both `svh` — see the unit note in
        `cinematic-hero.module.css`. `vh` resolves to the LARGE viewport
        (toolbar hidden), so on a phone the track was laid out against one
        height while `useScrollScene` divided by another, and the last
        criterion in the sequence never finished arriving.
      */}
      <div
        ref={trackRef}
        className="relative"
        style={{ height: `${120 + criteria.length * 70}svh` }}
      >
        <div className="sticky top-0 h-[100svh] isolate overflow-hidden">
          {/* Crossfading plates — slow push for the length of the runway.
              `.cine-grade` sets `position: relative`, so it nests inside the
              absolutely-positioned wrapper rather than sharing an element
              with it (which would collapse the plate to zero height). */}
          <div
            className="absolute inset-0 will-change-transform"
            style={{ transform: `scale(${1.04 + intro * 0.06})` }}
            aria-hidden
          >
            <div
              className="absolute inset-0"
              style={{
                opacity: introPlateOpacity,
                visibility: introPlateOpacity > 0.02 ? "visible" : "hidden",
              }}
            >
              {/*
                `.cine-grade` forces `position: relative` — keep it on an
                inner shell so the outer plate can stay `absolute inset-0`
                and actually fill the sticky stage (otherwise height
                collapses to 0 and every Image disappears).
              */}
              <div className="cine-grade cine-grade--lift h-full w-full">
                <Image
                  src={introPlate}
                  alt=""
                  fill
                  className="object-cover object-right"
                  sizes="100vw"
                  quality={92}
                  priority
                />
              </div>
            </div>
            {criteria.map((criterion, i) => {
              const src = plates[i % plates.length]!;
              const opacity = plateOpacity(i);
              return (
                <div
                  key={criterion.number}
                  className="absolute inset-0"
                  style={{
                    opacity,
                    visibility: opacity > 0.02 ? "visible" : "hidden",
                  }}
                >
                  <div className="cine-grade cine-grade--lift h-full w-full">
                    <Image
                      src={src}
                      alt=""
                      fill
                      className="object-cover object-right"
                      sizes="100vw"
                      quality={92}
                      priority={i === 0}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          {/*
            Left-weighted scrim: cream copy needs contrast on the text
            column, while the product (object-right) stays open. A flat
            /72 navy wash crushed these already low-key studio plates.
          */}
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-brand-navy-deep/70 via-brand-navy-deep/38 to-brand-navy-deep/18"
            aria-hidden
          />
          <div className="grain-layer" aria-hidden />

          {/* Opening title beat */}
          <div className="absolute inset-0 flex items-center px-6 md:px-12 lg:px-20">
            <div
              className="mx-auto w-full max-w-6xl"
              style={{ opacity: 1 - band(0.1, 0.16) }}
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-brand-orange md:text-[11px]">
                {cmsText(
                  cms,
                  "eyebrow",
                  loc === "fa"
                    ? "مهندسی عملکرد در آلودگی"
                    : "Pollution performance engineering",
                )}
              </p>
              <BlurReveal
                as="p"
                splitBy="char"
                className="type-cinema mt-6 max-w-4xl text-[clamp(1.8rem,5vw,4rem)] text-brand-cream"
              >
                {`${title} ${titleLine2}`}
              </BlurReveal>
            </div>
          </div>

          {/* Criterion frames */}
          {criteria.map((criterion, i) => {
            const start = framesStart + i * frameSpan;
            const enter = band(start, start + frameSpan * 0.28);
            const exit =
              i === criteria.length - 1
                ? 0
                : band(start + frameSpan * 0.78, start + frameSpan);
            const opacity = enter * (1 - exit);

            return (
              <div
                key={criterion.number}
                className="absolute inset-0 flex items-center px-6 md:px-12 lg:px-20"
                style={{
                  opacity,
                  visibility: opacity > 0.02 ? "visible" : "hidden",
                }}
                aria-hidden={opacity <= 0.5}
              >
                <div className="mx-auto grid w-full max-w-6xl gap-6 md:grid-cols-12 md:items-baseline md:gap-10">
                  <p className="font-mono text-[clamp(2.5rem,7vw,5rem)] font-light leading-none text-brand-orange md:col-span-3">
                    {criterion.number}
                  </p>
                  <div className="md:col-span-9">
                    <h3 className="type-cinema text-[clamp(1.5rem,3.6vw,2.75rem)] text-brand-cream">
                      {criterion.title}
                    </h3>
                    <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-brand-cream/70 md:text-base">
                      {criterion.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Runway position — which of the six frames is on screen. */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-8 flex justify-center gap-2 px-6"
            aria-hidden
          >
            {criteria.map((c, i) => {
              const start = framesStart + i * frameSpan;
              const on = band(start, start + frameSpan * 0.28) > 0.5;
              return (
                <span
                  key={c.number}
                  className="h-px w-8 transition-colors duration-300"
                  style={{
                    backgroundColor: on
                      ? "var(--brand-orange)"
                      : "rgb(243 238 230 / 0.22)",
                  }}
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
