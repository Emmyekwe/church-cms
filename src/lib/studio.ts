import "server-only";
import { requireAuthenticatedUser } from "@/lib/auth-session";
import { collections } from "@/lib/db/collections";
import { findPrimaryMembership, givingContext, HOME_PAGE_ID, loadSiteContent } from "@/lib/db/sites";
import type { StudioInitialData } from "@/types/site";

/** Loads the signed-in user's site for the studio, or null if they have no site or no home page. */
export async function getStudioData(): Promise<StudioInitialData | null> {
  const user = await requireAuthenticatedUser();
  const membership = await findPrimaryMembership(user.id);
  if (!membership) return null;

  const siteId = membership.churchSiteId;
  const [siteSnapshot, pageSnapshot] = await Promise.all([
    collections.churchSites().doc(siteId).get(),
    collections.pages(siteId).doc(HOME_PAGE_ID).get(),
  ]);
  const site = siteSnapshot.data();
  const page = pageSnapshot.data();
  if (!site || !page) return null;
  const content = await loadSiteContent(siteId, givingContext(site));

  return {
    siteId,
    siteName: site.name,
    slug: site.slug,
    draft: { theme: site.themeConfig, blocks: page.blocks },
    published:
      site.isPublished && site.publishedThemeConfig && page.publishedBlocks
        ? { theme: site.publishedThemeConfig, blocks: page.publishedBlocks }
        : null,
    content,
  };
}
