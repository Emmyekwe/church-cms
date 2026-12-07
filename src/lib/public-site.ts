import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { collections } from "@/lib/db/collections";
import { givingContext, HOME_PAGE_ID, loadSiteContent, siteCacheTag } from "@/lib/db/sites";
import type { SiteContent, SiteDesign } from "@/types/site";

export interface PublishedSite {
  name: string;
  design: SiteDesign;
  content: SiteContent;
}

/**
 * The published version of a church site, or null if the slug is unknown or the site is unpublished.
 * Cached per slug; publishing calls updateTag(siteCacheTag(slug)) so changes show immediately.
 * The hourly lifetime keeps the "upcoming events" list from going stale between publishes.
 */
export async function getPublishedSite(slug: string): Promise<PublishedSite | null> {
  "use cache";
  cacheTag(siteCacheTag(slug));
  cacheLife("hours");

  const index = (await collections.siteSlugs().doc(slug).get()).data();
  if (!index) return null;

  const [siteSnapshot, pageSnapshot] = await Promise.all([
    collections.churchSites().doc(index.siteId).get(),
    collections.pages(index.siteId).doc(HOME_PAGE_ID).get(),
  ]);
  const site = siteSnapshot.data();
  const page = pageSnapshot.data();
  if (!site?.isPublished || !site.publishedThemeConfig || !page?.publishedBlocks) return null;

  return {
    name: site.name,
    design: { theme: site.publishedThemeConfig, blocks: page.publishedBlocks },
    content: await loadSiteContent(index.siteId, givingContext(site)),
  };
}
