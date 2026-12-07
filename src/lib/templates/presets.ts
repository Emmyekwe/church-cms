import { pageBlocksSchema, themeConfigSchema } from "@/lib/site/schema";
import type { ChurchTemplate, ChurchTemplateInput } from "@/types/cms";

const TEMPLATES: ChurchTemplateInput[] = [
  {
    id: "grace-cathedral",
    name: "Grace Cathedral",
    category: "Traditional",
    description:
      "Editorial serif headings, liturgical service schedules, and warm parchment surfaces designed for historic and traditional congregations.",
    previewTagline: "Rooted in Scripture. Welcoming Every Generation.",
    themeConfig: {
      primaryColor: "#4A2E1B",
      accentColor: "#8B5A2B",
      backgroundColor: "#FAF7F2",
      surfaceColor: "#F3ECE1",
      textColor: "#24150C",
      fontPairing: "editorial-serif",
      headerStyle: "centered",
      borderRadius: "md",
    },
    defaultBlocks: [
      {
        id: "hero-1",
        type: "HeroBanner",
        visible: true,
        props: {
          eyebrow: "SUNDAY WORSHIP AT 9:00 AM & 11:15 AM",
          headline: "A Place to Belong, Believe, and Grow in Grace",
          subheadline:
            "Join us this Sunday for reverent worship, biblical teaching, and warm fellowship for the whole family.",
          primaryCtaLabel: "Plan Your Visit",
          primaryCtaHref: "#visit",
          secondaryCtaLabel: "Watch Latest Sermon",
          secondaryCtaHref: "#sermons",
        },
      },
      {
        id: "services-1",
        type: "ServiceTimes",
        visible: true,
        props: {
          heading: "Gather With Us This Week",
          campusName: "Main Sanctuary",
          address: "142 Heritage Avenue",
          schedules: [
            { day: "Sunday", time: "9:00 AM", label: "Traditional Liturgical Service" },
            { day: "Sunday", time: "11:15 AM", label: "Contemporary Family Worship" },
            { day: "Wednesday", time: "6:30 PM", label: "Midweek Prayer & Bible Study" },
          ],
        },
      },
      {
        id: "sermons-1",
        type: "SermonShowcase",
        visible: true,
        props: {
          heading: "Recent Messages",
          subtitle: "Catch up on our current teaching series from Sunday morning.",
          showCount: 3,
        },
      },
      {
        id: "giving-1",
        type: "GivingSection",
        visible: true,
        props: {
          heading: "Generosity & Stewardship",
          description:
            "Your faithful giving supports local outreach, global missions, and the ongoing ministry of our church.",
          ctaLabel: "Give Online",
          givingUrl: "/give",
        },
      },
    ],
  },
  {
    id: "citylight-fellowship",
    name: "CityLight Fellowship",
    category: "Modern",
    description:
      "Clean geometric sans typography, high-contrast espresso dark headers, and bold sermon media grids built for urban churches.",
    previewTagline: "Jesus at the Center. Hope for Our City.",
    themeConfig: {
      primaryColor: "#24150C",
      accentColor: "#A66E38",
      backgroundColor: "#FDFCFA",
      surfaceColor: "#F0E6DC",
      textColor: "#160C07",
      fontPairing: "modern-sans",
      headerStyle: "split",
      borderRadius: "none",
    },
    defaultBlocks: [
      {
        id: "hero-2",
        type: "HeroBanner",
        visible: true,
        props: {
          eyebrow: "WELCOME HOME",
          headline: "Following Jesus Together in the Heart of the City",
          subheadline:
            "Whether you are exploring faith for the first time or looking for a church family, there is a seat saved for you.",
          primaryCtaLabel: "I'm New Here",
          primaryCtaHref: "#visit",
          secondaryCtaLabel: "Explore Ministries",
          secondaryCtaHref: "#ministries",
        },
      },
      {
        id: "sermons-2",
        type: "SermonShowcase",
        visible: true,
        props: {
          heading: "Latest Teaching Series",
          subtitle: "Watch or listen to full Sunday messages on demand.",
          showCount: 4,
        },
      },
      {
        id: "events-2",
        type: "UpcomingEvents",
        visible: true,
        props: {
          heading: "What's Happening Next",
          subtitle: "Find a gathering, dinner, or volunteer opportunity this month.",
          showCount: 3,
        },
      },
    ],
  },
  {
    id: "harvest-community",
    name: "Harvest Community",
    category: "Family & Community",
    description:
      "Soft rounded cards, welcoming warm sand surfaces, and prominent small-group & family ministry directories.",
    previewTagline: "Growing Together in Faith & Community.",
    themeConfig: {
      primaryColor: "#6E4520",
      accentColor: "#8B5A2B",
      backgroundColor: "#FAF7F2",
      surfaceColor: "#FFFFFF",
      textColor: "#2A1B12",
      fontPairing: "warm-humanist",
      headerStyle: "centered",
      borderRadius: "xl",
    },
    defaultBlocks: [
      {
        id: "hero-3",
        type: "HeroBanner",
        visible: true,
        props: {
          eyebrow: "SUNDAYS AT 10:00 AM",
          headline: "Real People. Authentic Faith. Loving Community.",
          subheadline:
            "Safe, engaging environments for kids and students alongside encouraging Sunday worship.",
          primaryCtaLabel: "Plan a Sunday Visit",
          primaryCtaHref: "#visit",
          secondaryCtaLabel: "Find a Small Group",
          secondaryCtaHref: "#ministries",
        },
      },
      {
        id: "ministries-3",
        type: "MinistriesGrid",
        visible: true,
        props: {
          heading: "Ministries for Every Stage of Life",
          subtitle: "Connect with kids, youth, young adults, and neighborhood groups.",
          items: ["Harvest Kids", "Students", "Young Adults", "Home Groups"],
        },
      },
      {
        id: "events-3",
        type: "UpcomingEvents",
        visible: true,
        props: {
          heading: "Upcoming Church Events",
          subtitle: "Mark your calendar and RSVP for upcoming gatherings.",
          showCount: 4,
        },
      },
      {
        id: "services-3",
        type: "ServiceTimes",
        visible: true,
        props: {
          heading: "Sunday Morning Details",
          campusName: "Harvest Campus",
          address: "880 Meadowbrook Road",
          schedules: [
            { day: "Sunday", time: "10:00 AM", label: "Main Worship & Harvest Kids" },
            { day: "Thursday", time: "7:00 PM", label: "Home Groups Across the City" },
          ],
        },
      },
    ],
  },
];

/** Templates with every block filled out to the full schema (defaults applied). */
export const CHURCH_TEMPLATES: ChurchTemplate[] = TEMPLATES.map((template) => ({
  ...template,
  themeConfig: themeConfigSchema.parse(template.themeConfig),
  defaultBlocks: pageBlocksSchema.parse(template.defaultBlocks),
}));
