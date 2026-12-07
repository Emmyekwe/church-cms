import { z } from "zod";

/*
 * Shapes of a church website: the theme and the page blocks. Shared by the studio (client),
 * the server actions that save it, and the Firestore converters, so all three agree.
 *
 * Every block prop has a default, so documents written before a prop existed still parse.
 */

export const BLOCK_TYPES = ["HeroBanner", "ServiceTimes", "SermonShowcase", "UpcomingEvents", "MinistriesGrid", "GivingSection"] as const;
export const FONT_PAIRINGS = ["editorial-serif", "modern-sans", "warm-humanist"] as const;
export const HEADER_STYLES = ["centered", "split", "transparent"] as const;
export const BORDER_RADII = ["none", "md", "xl"] as const;
export const ALIGNMENTS = ["left", "center", "right"] as const;
export const LOGO_SIZES = ["sm", "md", "lg"] as const;
/** Fonts a site can use. Loaded in src/components/blocks/site-fonts.ts; labels and CSS variables in theme.ts. */
export const FONT_IDS = [
  "lora", "playfair", "fraunces", "garamond", "cormorant", "baskerville", "source-serif", "merriweather",
  "jakarta", "inter", "dm-sans", "montserrat", "nunito", "outfit",
] as const;

/** Selection id for the site header in the studio (blocks use their own ids). */
export const HEADER_ID = "__header";
export const MAX_NAV_ITEMS = 8;
/** Largest logo accepted, as a data URL. The studio resizes uploads well below this. */
export const MAX_LOGO_LENGTH = 200_000;
export const TEXT_SIZE_STEPS = [0.75, 0.875, 1, 1.125, 1.25, 1.5, 1.75, 2, 2.5] as const;

export const MAX_BLOCKS = 30;
export const SHORT_TEXT = 160;
export const LONG_TEXT = 600;

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Colors must be 6-digit hex values like #4A2E1B.");
const shortText = (fallback: string) => z.string().max(SHORT_TEXT).default(fallback);
const longText = (fallback: string) => z.string().max(LONG_TEXT).default(fallback);
const showCount = (fallback: number) => z.number().int().min(1).max(6).default(fallback);

/** Per-text overrides set from the studio's text toolbar. Null means "use the theme default". */
export const textStyleSchema = z.object({
  font: z.enum(FONT_IDS).nullable().default(null),
  /** Multiplier of the element's default size. */
  size: z.number().min(0.5).max(3).nullable().default(null),
  color: hexColor.nullable().default(null),
});

/** Text styles keyed by the text's props path, e.g. "headline" or "schedules.0.time". */
const textStylesSchema = z.record(z.string().max(64), textStyleSchema).default({});

const navItemSchema = z.object({
  id: z.string().min(1).max(32),
  label: z.string().max(40),
  href: z.string().max(300),
});

export const headerSchema = z.object({
  /** A small image as a data URL (resized in the browser before upload), or null for no logo. */
  logo: z
    .string()
    .max(MAX_LOGO_LENGTH, "The logo image is too large.")
    .regex(/^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/, "The logo must be a PNG, WebP or JPEG image.")
    .nullable()
    .default(null),
  logoSize: z.enum(LOGO_SIZES).default("md"),
  showName: z.boolean().default(true),
  /** Text beside the logo. Empty means the church name. */
  brandText: shortText(""),
  /** Menu links. Null means "follow the page sections automatically". */
  navigation: z.array(navItemSchema).max(MAX_NAV_ITEMS).nullable().default(null),
  ctaLabel: shortText(""),
  ctaHref: shortText(""),
  textStyles: textStylesSchema,
});

export const themeConfigSchema = z.object({
  primaryColor: hexColor,
  accentColor: hexColor,
  backgroundColor: hexColor,
  surfaceColor: hexColor,
  textColor: hexColor,
  /** Preset; headingFont and bodyFont override it when set. */
  fontPairing: z.enum(FONT_PAIRINGS),
  headingFont: z.enum(FONT_IDS).nullable().default(null),
  bodyFont: z.enum(FONT_IDS).nullable().default(null),
  headerStyle: z.enum(HEADER_STYLES),
  borderRadius: z.enum(BORDER_RADII),
  header: headerSchema.prefault({}),
});

const heroPropsSchema = z.object({
  eyebrow: shortText("SUNDAYS AT 10:00 AM"),
  headline: shortText("A place to belong"),
  subheadline: longText("Join us this Sunday for worship, teaching, and fellowship for the whole family."),
  primaryCtaLabel: shortText("Plan a visit"),
  primaryCtaHref: shortText("#visit"),
  secondaryCtaLabel: shortText(""),
  secondaryCtaHref: shortText(""),
});

const scheduleSchema = z.object({
  day: z.string().max(40),
  time: z.string().max(40),
  label: z.string().max(SHORT_TEXT),
});

const serviceTimesPropsSchema = z.object({
  eyebrow: shortText("Join us"),
  heading: shortText("Gather with us"),
  campusName: shortText(""),
  address: shortText(""),
  schedules: z.array(scheduleSchema).max(12).default([{ day: "Sunday", time: "10:00 AM", label: "Morning worship" }]),
});

const sermonShowcasePropsSchema = z.object({
  eyebrow: shortText("Messages"),
  heading: shortText("Recent messages"),
  subtitle: longText("Catch up on our latest Sunday teaching."),
  showCount: showCount(3),
});

const upcomingEventsPropsSchema = z.object({
  eyebrow: shortText("What's happening"),
  heading: shortText("Upcoming events"),
  subtitle: longText("Find a gathering to join this month."),
  showCount: showCount(3),
});

const ministriesGridPropsSchema = z.object({
  eyebrow: shortText("Find your place"),
  heading: shortText("Ministries for every stage of life"),
  subtitle: longText("Find your place to serve and grow."),
  items: z.array(z.string().max(60)).max(12).default(["Kids", "Youth", "Worship", "Outreach"]),
});

export const GIVING_MODES = ["link", "paystack"] as const;
export const MAX_GIVING_FUNDS = 8;
export const MAX_SUGGESTED_AMOUNTS = 6;
/** Largest single gift in naira. Amounts are whole naira; Paystack receives kobo (x100). */
export const MAX_GIFT_NAIRA = 10_000_000;
const nairaAmount = z.number().int().min(100).max(MAX_GIFT_NAIRA);

export const givingFundSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]{1,32}$/),
  label: z.string().trim().min(1).max(40),
});

const givingPropsSchema = z.object({
  eyebrow: shortText("Generosity"),
  heading: shortText("Generosity"),
  description: longText("Your giving supports local outreach, missions, and the ministry of our church."),
  ctaLabel: shortText("Give online"),
  givingUrl: shortText(""),
  /** "link" sends visitors to `givingUrl`; "paystack" shows a giving form paid through Paystack. */
  mode: z.enum(GIVING_MODES).default("link"),
  funds: z
    .array(givingFundSchema)
    .min(1)
    .max(MAX_GIVING_FUNDS)
    .refine((funds) => new Set(funds.map((fund) => fund.id)).size === funds.length, "Fund ids must be unique.")
    .default([{ id: "tithe", label: "Tithe" }, { id: "offering", label: "Offering" }]),
  amounts: z.array(nairaAmount).max(MAX_SUGGESTED_AMOUNTS).default([1000, 5000, 10000, 50000]),
  minAmount: nairaAmount.default(100),
}).transform((props) =>
  // Sites made from an early template link to "/give", a page the app never had. Show the giving form instead.
  props.mode === "link" && props.givingUrl.trim() === "/give" ? { ...props, mode: "paystack" as const, givingUrl: "" } : props,
);

const blockBase = {
  id: z.string().min(1).max(64),
  visible: z.boolean(),
  /** Text alignment of the section's intro (eyebrow, heading, text, buttons). */
  align: z.enum(ALIGNMENTS).default("left"),
  /** Order of the section's reorderable elements; ids from BLOCK_ELEMENTS. Unknown ids are ignored. */
  order: z.array(z.string().max(32)).max(12).default([]),
  textStyles: textStylesSchema,
};

export const pageBlockSchema = z.discriminatedUnion("type", [
  z.object({ ...blockBase, type: z.literal("HeroBanner"), props: heroPropsSchema }),
  z.object({ ...blockBase, type: z.literal("ServiceTimes"), props: serviceTimesPropsSchema }),
  z.object({ ...blockBase, type: z.literal("SermonShowcase"), props: sermonShowcasePropsSchema }),
  z.object({ ...blockBase, type: z.literal("UpcomingEvents"), props: upcomingEventsPropsSchema }),
  z.object({ ...blockBase, type: z.literal("MinistriesGrid"), props: ministriesGridPropsSchema }),
  z.object({ ...blockBase, type: z.literal("GivingSection"), props: givingPropsSchema }),
]);

export const pageBlocksSchema = z.array(pageBlockSchema).max(MAX_BLOCKS);

export type ThemeConfig = z.infer<typeof themeConfigSchema>;
export type ThemeConfigInput = z.input<typeof themeConfigSchema>;
export type HeaderConfig = ThemeConfig["header"];
export type NavItem = NonNullable<HeaderConfig["navigation"]>[number];
export type TextStyle = z.infer<typeof textStyleSchema>;
export type TextStyles = Record<string, TextStyle>;
export type FontId = (typeof FONT_IDS)[number];
export type FontPairing = ThemeConfig["fontPairing"];
export type PageBlock = z.infer<typeof pageBlockSchema>;
export type BlockType = PageBlock["type"];
export type BlockOf<T extends BlockType> = Extract<PageBlock, { type: T }>;
export type PageBlockInput = z.input<typeof pageBlockSchema>;
export type Alignment = PageBlock["align"];

/** Elements of each block that can be dragged into a different order, in their default order. */
export const BLOCK_ELEMENTS: Record<BlockType, readonly string[]> = {
  HeroBanner: ["eyebrow", "headline", "subheadline", "buttons"],
  ServiceTimes: ["eyebrow", "heading", "location"],
  SermonShowcase: ["eyebrow", "heading", "subtitle"],
  UpcomingEvents: ["eyebrow", "heading", "subtitle"],
  MinistriesGrid: ["eyebrow", "heading", "subtitle"],
  GivingSection: ["eyebrow", "heading", "description"],
};

/** The block's element order: saved ids first (unknown ones dropped), then any missing defaults. */
export function elementOrder(block: PageBlock) {
  const known = BLOCK_ELEMENTS[block.type];
  const saved = block.order.filter((id, index) => known.includes(id) && block.order.indexOf(id) === index);
  return [...saved, ...known.filter((id) => !saved.includes(id))];
}

export const BLOCK_LABELS: Record<BlockType, string> = {
  HeroBanner: "Hero banner",
  ServiceTimes: "Service times",
  SermonShowcase: "Sermons",
  UpcomingEvents: "Upcoming events",
  MinistriesGrid: "Ministries",
  GivingSection: "Giving",
};

/** A new block of the given type with every prop at its default value. */
export function createBlock(type: BlockType, id: string): PageBlock {
  // Saved Giving sections without a mode keep their link button; new ones start with the Paystack form.
  const props = type === "GivingSection" ? { mode: "paystack" } : {};
  return pageBlockSchema.parse({ id, type, visible: true, props });
}

/**
 * Only allow link targets that cannot run script: in-page anchors, site-relative paths,
 * http(s), mailto and tel. Anything else renders as an inert "#".
 */
export function safeHref(value: string) {
  const href = value.trim();
  if (/^(#|\/(?!\/))/.test(href) || /^(https?:\/\/|mailto:|tel:)/i.test(href)) return href;
  return "#";
}
