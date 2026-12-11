"use client";

import { useLocale } from "@/components/locale-link";
import { getDictionarySync } from "@/lib/i18n/dictionary-catalog";

export function SkipToContent() {
  const locale = useLocale();
  const dict = getDictionarySync(locale);
  return (
    <a
      href="#main-content"
      className="fixed start-4 top-4 z-[100] -translate-y-[150%] rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background outline-offset-4 transition-transform duration-200 focus-visible:translate-y-0"
    >
      {dict.skipToContent}
    </a>
  );
}
