import "server-only";
import { cache } from "react";
import { Timestamp } from "firebase-admin/firestore";
import { collections, membershipId } from "@/lib/db/collections";
import { getDb } from "@/lib/firebase";
import type { PageBlock, ThemeConfig } from "@/lib/site/schema";
import type { GivingContext, SiteContent } from "@/types/site";

export const HOME_PAGE_ID = "home";

/** Cache tag for everything the public site at `/site/{slug}` renders. */
export function siteCacheTag(slug: string) {
  return `site:${slug}`;
}

/** The site a user works on: their earliest membership. Deduplicated per request. */
export const findPrimaryMembership = cache(async (userId: string) => {
  // Equality-only query, so it needs no composite index; users have few memberships, so sort in memory.
  const snapshot = await collections.siteMemberships().where("userId", "==", userId).get();
  return snapshot.docs
    .map((doc) => doc.data())
    .sort((a, b) => a.createdAt.toMillis() - b.createdAt.toMillis())[0] ?? null;
});

/** Returns the user's membership of a site, or null. Use before every tenant-scoped write. */
export async function getMembership(siteId: string, userId: string) {
  const snapshot = await collections.siteMemberships().doc(membershipId(siteId, userId)).get();
  return snapshot.data() ?? null;
}

const dateLabel = new Intl.DateTimeFormat("en-US", { month: "short", day: "2-digit", timeZone: "UTC" });
const timeLabel = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: "UTC" });

/** Whether a site can take gifts online. */
export function givingContext(site: { slug: string; payout: unknown }): GivingContext {
  return { siteSlug: site.slug, online: site.payout !== null && Boolean(process.env.PAYSTACK_SECRET_KEY) };
}

/** Latest sermons and upcoming events, shaped for the block renderer. */
export async function loadSiteContent(siteId: string, giving: GivingContext, limit = 6): Promise<SiteContent> {
  const [sermons, events] = await Promise.all([
    collections.sermons(siteId).orderBy("date", "desc").limit(limit).get(),
    collections.events(siteId).where("startDate", ">=", Timestamp.now()).orderBy("startDate").limit(limit).get(),
  ]);

  return {
    giving,
    sermons: sermons.docs.map((doc) => {
      const sermon = doc.data();
      return { id: doc.id, title: sermon.title, speaker: sermon.speaker, series: sermon.series, dateLabel: dateLabel.format(sermon.date.toDate()), videoUrl: sermon.videoUrl };
    }),
    events: events.docs.map((doc) => {
      const event = doc.data();
      const start = event.startDate.toDate();
      return {
        id: doc.id,
        title: event.title,
        dateLabel: dateLabel.format(start).toUpperCase(),
        timeLabel: timeLabel.format(start),
        location: event.location,
        category: event.category,
      };
    }),
  };
}

/** Writes the draft theme and home page blocks. The caller must have checked membership. */
export async function saveSiteDraft(siteId: string, theme: ThemeConfig, blocks: PageBlock[]) {
  const now = Timestamp.now();
  const batch = getDb().batch();
  batch.update(collections.churchSites().doc(siteId), { themeConfig: theme, updatedAt: now });
  batch.update(collections.pages(siteId).doc(HOME_PAGE_ID), { blocks, updatedAt: now });
  await batch.commit();
  return now.toDate();
}

/** Saves the draft and copies it to the published fields. Returns the site slug. */
export async function publishSite(siteId: string, theme: ThemeConfig, blocks: PageBlock[]) {
  const siteRef = collections.churchSites().doc(siteId);
  return getDb().runTransaction(async (transaction) => {
    const site = (await transaction.get(siteRef)).data();
    if (!site) throw new Error("Church site not found.");
    const now = Timestamp.now();
    transaction.update(siteRef, { themeConfig: theme, publishedThemeConfig: theme, isPublished: true, updatedAt: now });
    transaction.update(collections.pages(siteId).doc(HOME_PAGE_ID), { blocks, publishedBlocks: blocks, updatedAt: now });
    return { slug: site.slug, publishedAt: now.toDate() };
  });
}
