import type { Metadata } from "next";
import Image from "next/image";
import { LocaleLink } from "@/components/locale-link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { RnDCinemaOpening } from "@/components/sections/rnd-cinema-opening";
import { RnDOverviewSection } from "@/components/sections/rnd-overview-section";
import { RnDCinemaCriteria } from "@/components/sections/rnd-cinema-criteria";
import { HybridDevelopmentSection } from "@/components/sections/hybrid-development-section";
import { PatentsSection } from "@/components/sections/patents-section";
import { getPublishedPosts } from "@/lib/cms-blog";
import { getSiteContent } from "@/lib/cms-content";
import { pageSocialFor } from "@/lib/seo";
import { isBlogEnabledForLocale, localeFromParams } from "@/lib/i18n";
import { getDictionary } from "@/lib/i18n/get-dictionary";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const lang = await localeFromParams(params);
  // The page stays reachable, but an empty index should not be indexed.
  return pageSocialFor("blog", lang, {
    noIndex: !isBlogEnabledForLocale(lang),
  });
}

export default async function BlogPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const lang = await localeFromParams(params);
  const [posts, content, dict] = await Promise.all([
    getPublishedPosts(lang),
    getSiteContent(lang),
    getDictionary(lang),
  ]);
  return (
    <main id="main-content" className="min-h-screen bg-background">
      <SiteHeader />

      {/* R&D story — the engineering the article list reports on. Sits
          above the articles so the page reads as a capability page first
          and a feed second.

          Order is an argument: the overview claims the work starts as a
          calculation, the next two sections evidence the two efforts it
          names, and Patents closes with what those efforts got registered
          as — outcome last, so the claim is paid off before the feed.

          Acts I and II carry that argument cinematically; both collapse to
          their original static rendering under reduced motion. */}
      <RnDCinemaOpening cms={content.blog?.hero} />
      <RnDOverviewSection cms={content.blog?.rndOverview} />
      <RnDCinemaCriteria cms={content.blog?.pollution} />
      <HybridDevelopmentSection cms={content.blog?.hybrid} />
      <PatentsSection cms={content.blog?.patents} />

      <section className="bg-background">
        <div className="px-6 pb-24 md:px-12 md:pb-28 lg:px-20 lg:pb-32">
          <p className="mb-10 border-t border-border pt-12 text-xs font-semibold uppercase tracking-widest text-brand-burgundy md:mb-12 md:pt-16">
            {dict.sections.blogArticlesEyebrow}
          </p>
          {posts.length > 0 ? (
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <article
                  key={post.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-border/80 bg-background/60 backdrop-blur"
                >
                  <LocaleLink
                    href={`/blog/${post.slug}`}
                    className="relative block aspect-[16/10] overflow-hidden bg-brand-navy-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-burgundy"
                    aria-label={post.title}
                  >
                    {post.coverImage ? (
                      <Image
                        src={post.coverImage}
                        alt=""
                        fill
                        className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      />
                    ) : (
                      <span
                        className="absolute inset-0 bg-gradient-to-br from-brand-navy-soft via-brand-navy/15 to-brand-burgundy/20"
                        aria-hidden
                      />
                    )}
                  </LocaleLink>
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-widest text-brand-burgundy">
                        {post.publishedAt
                          ? new Date(post.publishedAt).toLocaleDateString(
                              lang === "fa" ? "fa-IR" : "en-GB",
                              {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                              },
                            )
                          : dict.sections.blogArticleFallback}
                      </p>
                      <h2 className="mt-3 text-xl font-semibold text-brand-navy">
                        <LocaleLink
                          href={`/blog/${post.slug}`}
                          className="hover:underline underline-offset-2"
                        >
                          {post.title}
                        </LocaleLink>
                      </h2>
                      {post.excerpt ? (
                        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                          {post.excerpt}
                        </p>
                      ) : null}
                    </div>
                    <LocaleLink
                      href={`/blog/${post.slug}`}
                      className="mt-6 text-xs font-medium uppercase tracking-wider text-brand-burgundy hover:text-brand-burgundy-strong"
                    >
                      {dict.sections.blogReadArticle}
                    </LocaleLink>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mx-auto max-w-xl rounded-2xl border border-border/80 px-6 py-14 text-center">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
                {dict.sections.blogEmptyEyebrow}
              </p>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                {dict.sections.blogEmptyBody}
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <LocaleLink
                  href="/products"
                  className="inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-brand-burgundy"
                >
                  {dict.home.explore}
                </LocaleLink>
                <LocaleLink
                  href="/contact"
                  className="inline-flex min-h-11 items-center justify-center rounded-full border border-brand-navy/25 px-5 py-2.5 text-sm font-medium text-brand-navy transition-colors hover:border-brand-navy/50 hover:bg-brand-navy-soft"
                >
                  {dict.sections.contactEngineering}
                </LocaleLink>
              </div>
            </div>
          )}
        </div>
      </section>

      <SiteFooter cms={content.footer} />
    </main>
  );
}
