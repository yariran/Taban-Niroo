import React from "react";
import type { Metadata, Viewport } from "next";
import { ThemeProvider } from "@/components/theme-provider";
import { LenisProvider } from "@/components/lenis-provider";
import { CookieConsent } from "@/components/cookie-consent";
import { ConsentAnalytics } from "@/components/consent-analytics";
import { SiteIntro } from "@/components/site-intro";
import { LocaleDocumentSync } from "@/components/locale-document-sync";
import { SkipToContent } from "@/components/skip-to-content";
import { getSiteUrl } from "@/lib/site-url";
import { brandMark, hreflangAlternates, pageSeoCopy } from "@/lib/seo";
import { yekanBakh } from "@/lib/fonts-fa";
import { inter, oswald } from "@/lib/fonts-latin";
import "./globals.css";

const siteUrl = getSiteUrl();
const defaultLocale = "en" as const;
const home = pageSeoCopy("home", defaultLocale);
const brand = brandMark(defaultLocale);

/**
 * Root shell is intentionally locale-agnostic: no `headers()` / `cookies()`.
 * Locale-specific title/OG/JSON-LD live under `app/[lang]/`. A tiny blocking
 * script mirrors the URL segment onto `lang` / `dir` / body font class before
 * paint so FA does not flash LTR/Inter.
 */
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: home.title,
    template: `%s | ${brand}`,
  },
  description: home.description,
  applicationName: brand,
  authors: [{ name: "Taban Niroo · Dena Power Line Insulators" }],
  creator: brand,
  publisher: brand,
  keywords: [
    "composite insulator",
    "high-voltage insulator",
    "silicone insulator",
    "hybrid insulator",
    "transformer bushing",
    "cable accessories",
    "IEC 61109",
    "IEC 62217",
    "DPL",
    "Dena Power Line",
    "power transmission",
    "Iran insulator manufacturer",
    "عایق کامپوزیتی",
    "تابان نیرو",
  ],
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "en_US",
    alternateLocale: ["fa_IR"],
    siteName: brand,
    title: home.title,
    description: home.description,
    url: `/${defaultLocale}`,
  },
  twitter: {
    card: "summary_large_image",
    title: home.title,
    description: home.description,
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48" },
      { url: "/favicon-32x32.png", type: "image/png", sizes: "32x32" },
      { url: "/favicon-48x48.png", type: "image/png", sizes: "48x48" },
      { url: "/icon-512.png", type: "image/png", sizes: "512x512" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    shortcut: "/favicon.ico",
    apple: { url: "/apple-touch-icon.png", sizes: "180x180" },
    other: [{ rel: "mask-icon", url: "/safari-pinned-tab.svg", color: "#15171A" }],
  },
  alternates: {
    canonical: `/${defaultLocale}`,
    languages: hreflangAlternates("/"),
  },
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? {
        verification: {
          google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
        },
      }
    : {}),
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  colorScheme: "dark light",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F4F5F6" },
    { media: "(prefers-color-scheme: dark)", color: "#0A0B0D" },
  ],
};

const LOCALE_BOOTSTRAP = `(function(){try{var s=location.pathname.split("/")[1]||"";var fa=s==="fa";var h=document.documentElement;h.lang=fa?"fa":"en";h.setAttribute("dir",fa?"rtl":"ltr");var b=document.body;if(b){if(fa){b.classList.add("font-fa");b.classList.remove("font-sans")}else{b.classList.add("font-sans");b.classList.remove("font-fa")}}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      dir="ltr"
      className={`${inter.variable} ${oswald.variable} ${yekanBakh.variable} ${inter.className}`}
      suppressHydrationWarning
    >
      {/*
        `suppressHydrationWarning` here is for BROWSER EXTENSIONS, not for
        anything this app renders. Grammarly and friends write their own
        attributes onto <body> (`data-gr-ext-installed`,
        `data-new-gr-c-s-check-loaded`) before React hydrates, and React
        reports the difference as a hydration mismatch in every console
        that has one installed. Nothing in the page is actually wrong, and
        there is no way to stop an extension touching the document.

        The flag on <html> above does not cover this: it is ONE LEVEL deep
        — an element's own attributes and its direct text children — so it
        guards <html> (which `ThemeProvider` writes a theme class onto
        before hydration) and nothing below it. <body> needs its own.

        What this costs: a genuine mismatch in <body>'s OWN attributes
        would no longer warn. That is a narrow blind spot — the only
        attribute here is a className derived from the path bootstrap /
        LocaleDocumentSync, which settles to the URL locale. Mismatches
        anywhere inside the body still report normally.
      */}
      <body className="font-sans antialiased" suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: LOCALE_BOOTSTRAP }} />
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <script
            dangerouslySetInnerHTML={{
              __html: `(function(){try{if(sessionStorage.getItem("tn-intro-v2")==="1")document.documentElement.dataset.tnIntro="done"}catch(e){}})();`,
            }}
          />
          <SkipToContent />
          <LenisProvider />
          <LocaleDocumentSync />
          <SiteIntro />
          {children}
          <CookieConsent />
          <ConsentAnalytics />
        </ThemeProvider>
      </body>
    </html>
  );
}
