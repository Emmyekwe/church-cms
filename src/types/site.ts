import type { PageBlock, ThemeConfig } from "@/lib/site/schema";

export interface SermonSummary {
  id: string;
  title: string;
  speaker: string;
  series: string | null;
  dateLabel: string;
  /** https link to a recording, if the church added one. */
  videoUrl: string | null;
}

export interface EventSummary {
  id: string;
  title: string;
  dateLabel: string;
  timeLabel: string;
  location: string | null;
  category: string;
}

/** What the Giving section needs to take gifts through Paystack. */
export interface GivingContext {
  siteSlug: string;
  /** True once the church has set up payouts and the server has a Paystack key. */
  online: boolean;
}

/** Live content that sermon, event and giving blocks pull in. */
export interface SiteContent {
  sermons: SermonSummary[];
  events: EventSummary[];
  giving: GivingContext;
}

/** A theme and its blocks: what the studio edits and what gets published. */
export interface SiteDesign {
  theme: ThemeConfig;
  blocks: PageBlock[];
}

/** Everything the studio needs to open a site. */
export interface StudioInitialData {
  siteId: string;
  siteName: string;
  slug: string;
  draft: SiteDesign;
  /** Null until the site is first published. */
  published: SiteDesign | null;
  content: SiteContent;
}
