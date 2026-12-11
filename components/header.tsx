"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { ProductsMegaMenu } from "@/components/products-mega-menu";
import { LanguageSwitcher } from "@/components/language-switcher";
import { LocaleLink, useBarePath, useLocale } from "@/components/locale-link";
import { getDictionarySync } from "@/lib/i18n/dictionary-catalog";
import { cn } from "@/lib/utils";
import { lockBodyScroll, unlockBodyScroll } from "@/lib/body-scroll-lock";
import { trapFocusKeydown } from "@/lib/focus-trap";

const navLinkClass = (onDarkHero: boolean, isActive: boolean) =>
  cn(
    "relative inline-flex items-center whitespace-nowrap text-[12px] font-medium leading-none tracking-[-0.01em]",
    "transition-colors duration-300",
    onDarkHero
      ? isActive
        ? "text-white"
        : "text-white/75 hover:text-white"
      : isActive
        ? "text-brand-navy"
        : "text-foreground/70 hover:text-brand-burgundy",
  );

export type HeaderNavItem = {
  label: string;
  href: string;
  hasMega: boolean;
};

export function Header({
  brand,
  contactLabel,
  navItems,
}: {
  brand: string;
  contactLabel: string;
  navItems: HeaderNavItem[];
}) {
  const barePath = useBarePath();
  const dict = getDictionarySync(useLocale());
  const isHome = barePath === "/";
  const isProjects = barePath === "/projects";
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [overDarkHero, setOverDarkHero] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const firstMobileLinkRef = useRef<HTMLAnchorElement>(null);
  const mobileNavRef = useRef<HTMLDivElement>(null);

  /**
   * `isScrolled` alone used to decide this, on the assumption that 60px of
   * scroll means the dark opening frame has gone. The home hero is now a
   * pinned film that holds the viewport for a full extra screen, so the
   * header would flip to its light surface while still sitting on a dark
   * plate. The hero owns the truth and publishes it as
   * `<html data-tn-dark-hero>`; this reads it.
   *
   * Projects uses a static full-bleed photo hero — treat the first fold
   * as dark until the user scrolls past it onto the light page body.
   */
  const onDarkHero =
    (isHome && (!isScrolled || overDarkHero)) ||
    (isProjects && !isScrolled);

  const closeMobileMenu = useCallback(() => {
    setIsMenuOpen(false);
    requestAnimationFrame(() => {
      menuButtonRef.current?.focus();
    });
  }, []);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 60);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  /** One attribute, observed — no second scroll listener for the same fact. */
  useEffect(() => {
    if (!isHome) {
      setOverDarkHero(false);
      return;
    }
    const root = document.documentElement;
    const read = () => setOverDarkHero(root.dataset.tnDarkHero === "true");
    read();
    const observer = new MutationObserver(read);
    observer.observe(root, {
      attributes: true,
      attributeFilter: ["data-tn-dark-hero"],
    });
    return () => observer.disconnect();
  }, [isHome]);

  useEffect(() => {
    if (!isMenuOpen) return;

    lockBodyScroll();

    const id = requestAnimationFrame(() => {
      firstMobileLinkRef.current?.focus();
    });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeMobileMenu();
        return;
      }
      trapFocusKeydown(e, mobileNavRef.current);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      unlockBodyScroll();
      cancelAnimationFrame(id);
      document.removeEventListener("keydown", onKey);
    };
  }, [isMenuOpen, closeMobileMenu]);

  return (
    <header
      className={cn(
        "pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center",
        "pt-[max(1rem,calc(0.75rem+var(--sat)))] px-4 sm:px-6 lg:px-8",
        "transition-[padding] duration-500 ease-[var(--ease-standard)]",
        isScrolled && "pt-[max(0.65rem,calc(0.45rem+var(--sat)))] px-3 sm:px-5",
      )}
    >
      <div
        className={cn(
          "glass-header-pill pointer-events-auto",
          "grid w-full max-w-[64rem] grid-cols-[1fr_auto_1fr] items-center",
          "rounded-full border px-3.5 sm:px-4 lg:px-5",
          "transition-[height,max-width,padding,border-color,box-shadow,background-color,backdrop-filter] duration-500 ease-[var(--ease-standard)]",
          isScrolled
            ? "glass-header-pill--compact h-9 max-w-[52rem] px-3 sm:px-3.5 lg:px-4"
            : "h-10 sm:h-11",
          onDarkHero ? "glass-header-pill--hero" : "glass-header-pill--default",
        )}
      >
        <LocaleLink
          href="/"
          className={cn(
            "justify-self-start shrink-0 font-semibold uppercase tracking-[0.2em]",
            "transition-[font-size,color] duration-500",
            isScrolled ? "text-[10px]" : "text-[11px]",
            onDarkHero ? "text-white" : "text-brand-navy",
          )}
        >
          {brand}
        </LocaleLink>

        <nav
          aria-label={dict.ui.primaryNavAria}
          className={cn(
            "hidden items-center justify-center md:flex",
            "transition-[gap] duration-500",
            isScrolled ? "gap-4 lg:gap-5" : "gap-5 lg:gap-7",
          )}
        >
          {navItems.map(({ label, href, hasMega }) => {
            const isActive =
              barePath === href || barePath.startsWith(`${href}/`);

            if (hasMega) {
              return (
                <ProductsMegaMenu
                  key={href}
                  isActive={isActive}
                  onDarkHero={onDarkHero}
                  label={label}
                />
              );
            }

            return (
              <LocaleLink
                key={href}
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={navLinkClass(onDarkHero, isActive)}
              >
                {label}
              </LocaleLink>
            );
          })}
        </nav>

        <div className="hidden items-center justify-end gap-4 md:flex lg:gap-5">
          <LanguageSwitcher onDarkHero={onDarkHero} />
          <ThemeToggle
            variant="ghost"
            compact
            className={cn(
              "rounded-full transition-[width,height] duration-500",
              isScrolled ? "size-7" : "size-8",
              onDarkHero
                ? "border-transparent bg-transparent text-white hover:bg-white/15"
                : "text-foreground hover:bg-foreground/10",
            )}
          />
          <LocaleLink
            href="/contact"
            className={cn(
              "group inline-flex items-center gap-1.5 rounded-full font-medium leading-none",
              "transition-[height,padding,font-size,colors,box-shadow] duration-500",
              isScrolled
                ? "h-7 px-2.5 text-[11px]"
                : "pill-elevate h-7 px-3 text-[12px] sm:h-8 sm:px-3.5",
              onDarkHero
                ? "bg-white text-[#0A0B0D] hover:bg-white/90"
                : "bg-primary text-primary-foreground hover:bg-brand-burgundy",
            )}
          >
            {contactLabel}
            <ArrowRight
              size={isScrolled ? 11 : 12}
              aria-hidden
              className="transition-transform group-hover:translate-x-0.5"
            />
          </LocaleLink>
        </div>

        <div className="col-start-3 flex items-center justify-end gap-2.5 md:hidden">
          <LanguageSwitcher onDarkHero={onDarkHero} />
          <ThemeToggle
            variant="ghost"
            compact
            className={cn(
              "touch-target size-10 rounded-full",
              onDarkHero
                ? "border-transparent bg-transparent text-white hover:bg-white/15"
                : "text-foreground hover:bg-foreground/10",
            )}
          />
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className={cn(
              "touch-target inline-flex size-10 items-center justify-center rounded-full transition-colors",
              onDarkHero
                ? "text-white hover:bg-white/15"
                : "text-foreground hover:bg-foreground/10",
            )}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-primary-nav"
            aria-label={isMenuOpen ? dict.ui.closeMenu : dict.ui.openMenu}
          >
            {isMenuOpen ? (
              <X size={18} aria-hidden />
            ) : (
              <Menu size={18} aria-hidden />
            )}
          </button>
        </div>
      </div>

      {isMounted &&
        isMenuOpen &&
        createPortal(
          <>
            <button
              type="button"
              className="glass-mobile-scrim pointer-events-auto fixed inset-0 z-[48] md:hidden"
              aria-label={dict.ui.closeMenu}
              onClick={closeMobileMenu}
            />
            <div
              ref={mobileNavRef}
              id="mobile-primary-nav"
              className={cn(
                "glass-mobile-menu pointer-events-auto fixed inset-x-0 bottom-0 z-[49] md:hidden",
                "top-[calc(4.5rem+var(--sat))]",
                "flex flex-col overflow-y-auto overscroll-contain rounded-t-[1.35rem] border-t px-4 pt-2",
                "pb-[max(1rem,var(--sab))]",
                "[-webkit-overflow-scrolling:touch]",
                "ps-[max(1rem,env(safe-area-inset-inline-start,0px))] pe-[max(1rem,env(safe-area-inset-inline-end,0px))]",
                onDarkHero
                  ? "glass-mobile-menu--hero border-white/10 text-white"
                  : "glass-mobile-menu--default border-border bg-background text-foreground",
              )}
              role="dialog"
              aria-modal="true"
              aria-label={dict.ui.siteMenuAria}
              data-lenis-prevent
            >
              <nav
                className={cn(
                  "flex flex-col divide-y",
                  onDarkHero ? "divide-white/10" : "divide-border/50",
                )}
                aria-label={dict.ui.mobileNavAria}
              >
                {navItems.map(({ label, href }, index) => {
                  const isActive =
                    barePath === href || barePath.startsWith(`${href}/`);

                  return (
                    <LocaleLink
                      key={href}
                      ref={index === 0 ? firstMobileLinkRef : undefined}
                      href={href}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "touch-target flex min-h-12 items-center justify-between py-3 text-[15px] font-medium tracking-tight transition-colors",
                        onDarkHero
                          ? isActive
                            ? "text-white"
                            : "text-white/72 active:text-white"
                          : isActive
                            ? "text-brand-navy"
                            : "text-foreground/70 active:text-brand-burgundy",
                      )}
                      onClick={closeMobileMenu}
                    >
                      <span>{label}</span>
                    </LocaleLink>
                  );
                })}
              </nav>

              <div
                className={cn(
                  "mt-3 flex flex-col gap-3 border-t pt-3",
                  onDarkHero ? "border-white/10" : "border-border/50",
                )}
              >
                <div className="flex items-center justify-between gap-3 px-0.5">
                  <span
                    className={cn(
                      "text-[11px] font-medium tracking-[0.14em] uppercase",
                      onDarkHero ? "text-white/55" : "text-muted-foreground",
                    )}
                  >
                    {dict.language.label}
                  </span>
                  <LanguageSwitcher
                    onDarkHero={onDarkHero}
                    onNavigate={closeMobileMenu}
                  />
                </div>
                <LocaleLink
                  href="/contact"
                  onClick={closeMobileMenu}
                  className={cn(
                    "touch-target flex min-h-11 items-center justify-center gap-2 rounded-full text-[11px] font-medium uppercase tracking-[0.2em] transition-colors",
                    onDarkHero
                      ? "border border-white/20 bg-white/10 text-white hover:bg-white/16"
                      : "bg-primary text-primary-foreground hover:bg-brand-burgundy",
                  )}
                >
                  {contactLabel}
                  <ArrowRight size={12} aria-hidden />
                </LocaleLink>
              </div>
            </div>
          </>,
          document.body,
        )}
    </header>
  );
}
