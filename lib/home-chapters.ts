/**
 * The chapters of the home page, in three acts.
 *
 * Kept in a plain module — not in a `"use client"` component — because
 * the server-rendered page reads this list to feed `ChapterRail`.
 * Exporting it from a client module hands the server a client reference
 * proxy instead of the array (symptom: `chapters.forEach is not a
 * function`). Same reasoning as `lib/company-chapters.ts`.
 *
 * Array order IS page order IS the rail numbering. That is deliberate:
 * the previous design passed `index` / `total` / `chapter` by hand to
 * eleven wrappers, which drifted into `index={3}` being skipped and
 * `total={12}` claimed while thirteen sections rendered. Nothing read
 * those props, so nothing caught it. Deriving all three from one array
 * makes that class of bug unrepresentable.
 */

import type { Locale } from "@/lib/i18n/config";

export type HomeChapter = {
  /** Anchor id on the section, and the `data-chapter-id` sentinel value. */
  id: string;
  label: string;
  /** 1 = who we are · 2 = what we make and why it matters · 3 = proof. */
  act: 1 | 2 | 3;
};

export const HOME_CHAPTERS: readonly HomeChapter[] = [
  { id: "hero", label: "Opening", act: 1 },
  { id: "proof", label: "By the numbers", act: 1 },

  { id: "philosophy", label: "Composite & Hybrid", act: 2 },
  { id: "featured-products", label: "Product range", act: 2 },
  { id: "engineering", label: "Engineering DNA", act: 2 },
  { id: "materials", label: "Materials", act: 2 },
  { id: "technology", label: "Standards", act: 2 },

  { id: "timeline", label: "Our journey", act: 3 },
  { id: "plant", label: "On the factory floor", act: 3 },
  { id: "installations", label: "Global footprint", act: 3 },
  { id: "why-taban", label: "Why Taban Niroo", act: 3 },
  { id: "ceo", label: "From the CEO", act: 3 },
] as const;

/** Chapter labels per locale, keyed by chapter id. */
const CHAPTER_LABELS: Record<Locale, Record<string, string>> = {
  en: {
    hero: "Opening",
    proof: "By the numbers",
    philosophy: "Composite & Hybrid",
    "featured-products": "Product range",
    engineering: "Engineering DNA",
    materials: "Materials",
    technology: "Standards",
    timeline: "Our journey",
    plant: "On the factory floor",
    installations: "Global footprint",
    "why-taban": "Why Taban Niroo",
    ceo: "From the CEO",
  },
  fa: {
    hero: "آغاز",
    proof: "به عدد",
    philosophy: "کامپوزیتی و هیبریدی",
    "featured-products": "سبد محصول",
    engineering: "DNA مهندسی",
    materials: "مواد",
    technology: "استانداردها",
    timeline: "مسیر ما",
    plant: "در سالن تولید",
    installations: "گسترهٔ جهانی",
    "why-taban": "چرا تابان نیرو",
    ceo: "پیام مدیرعامل",
  },
};

/** Home chapters with locale-appropriate labels. */
export function homeChapters(locale: Locale): HomeChapter[] {
  return HOME_CHAPTERS.map((chapter) => ({
    ...chapter,
    label: CHAPTER_LABELS[locale][chapter.id] ?? chapter.label,
  }));
}
