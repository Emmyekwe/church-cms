import type { SiteContent } from "@/types/site";

/** Example sermons and events so template previews look like a church that's up and running. */
export const SAMPLE_CONTENT: SiteContent = {
  sermons: [
    { id: "s1", title: "Walking in the Light", speaker: "Pastor Ada Okafor", series: "Advent", dateLabel: "DEC 07", videoUrl: null },
    { id: "s2", title: "Rooted and Grounded", speaker: "Rev. Tunde Bello", series: "Advent", dateLabel: "NOV 30", videoUrl: null },
    { id: "s3", title: "A Table for Everyone", speaker: "Pastor Ada Okafor", series: null, dateLabel: "NOV 23", videoUrl: null },
  ],
  events: [
    { id: "e1", title: "Carol Service", dateLabel: "DEC 20", timeLabel: "5:00 PM", location: "Main sanctuary", category: "Worship" },
    { id: "e2", title: "Youth Night", dateLabel: "DEC 12", timeLabel: "6:30 PM", location: "The Loft", category: "Youth" },
    { id: "e3", title: "Watch Night Service", dateLabel: "DEC 31", timeLabel: "10:00 PM", location: "Main sanctuary", category: "Worship" },
  ],
  giving: { siteSlug: "example", online: true },
};
