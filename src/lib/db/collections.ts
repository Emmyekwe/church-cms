import "server-only";
import { createHash } from "node:crypto";
import { Timestamp, type DocumentData, type FirestoreDataConverter } from "firebase-admin/firestore";
import { z } from "zod";
import { getDb } from "@/lib/firebase";
import { pageBlocksSchema, themeConfigSchema } from "@/lib/site/schema";
import { MEMBERSHIP_ROLES, USER_ROLES } from "@/types/roles";

/*
 * Firestore data model (see docs/data-model.md):
 *
 *   users/{userId}
 *   userEmails/{sha256(email)}         -> { userId }   unique-email index
 *   churchSites/{siteId}
 *     pages/{pageSlug}                 page slug is the document id, so it is unique per site
 *     sermons/{sermonId}
 *     events/{eventId}
 *     mediaAssets/{assetId}
 *     donations/{paystackReference}
 *     givingMonths/{YYYY-MM}         running totals of successful gifts
 *   siteSlugs/{slug}                   -> { siteId }   unique-slug index
 *   siteMemberships/{siteId}_{userId}  one membership per user per site
 *
 * Firestore has no unique constraints; the index collections enforce them when
 * written with `transaction.create`, which fails if the document already exists.
 */

const timestamp = z.instanceof(Timestamp);

export const userDocSchema = z.object({
  name: z.string().nullable(),
  email: z.string(),
  passwordHash: z.string().nullable(),
  role: z.enum(USER_ROLES),
  createdAt: timestamp,
  updatedAt: timestamp,
});

export const userEmailDocSchema = z.object({ userId: z.string() });

/** Where Paystack settles the church's gifts: a Paystack subaccount tied to the church's bank account. */
export const payoutSchema = z.object({
  subaccountCode: z.string(),
  bankCode: z.string(),
  bankName: z.string(),
  accountName: z.string(),
  /** Only the last four digits are kept; Paystack holds the full number. */
  accountNumberLast4: z.string().regex(/^\d{4}$/),
  updatedAt: timestamp,
});

export const churchSiteDocSchema = z.object({
  name: z.string(),
  slug: z.string(),
  customDomain: z.string().nullable(),
  templateId: z.string(),
  themeConfig: themeConfigSchema,
  publishedThemeConfig: themeConfigSchema.nullable(),
  isPublished: z.boolean(),
  /** Null until a church admin sets up payouts. Online giving is off until then. */
  payout: payoutSchema.nullable().default(null),
  createdAt: timestamp,
  updatedAt: timestamp,
});

export const DONATION_STATUSES = ["pending", "success", "failed", "abandoned"] as const;

/** One gift. The document id is the Paystack transaction reference. */
export const donationDocSchema = z.object({
  reference: z.string(),
  fundId: z.string(),
  fundLabel: z.string(),
  amountKobo: z.number().int().positive(),
  currency: z.literal("NGN"),
  email: z.string(),
  name: z.string().nullable(),
  status: z.enum(DONATION_STATUSES),
  channel: z.string().nullable(),
  feesKobo: z.number().int().nullable(),
  paidAt: timestamp.nullable(),
  createdAt: timestamp,
  updatedAt: timestamp,
});

/** Running totals of successful gifts for one calendar month (Africa/Lagos); the document id is "YYYY-MM". */
export const givingMonthDocSchema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}$/),
  totalKobo: z.number().int(),
  count: z.number().int(),
  /** Totals keyed by fund label at the time of the gift. */
  byFund: z.record(z.string(), z.number().int()),
  updatedAt: timestamp,
});

export const siteSlugDocSchema = z.object({ siteId: z.string() });

export const siteMembershipDocSchema = z.object({
  userId: z.string(),
  churchSiteId: z.string(),
  role: z.enum(MEMBERSHIP_ROLES),
  createdAt: timestamp,
});

export const pageDocSchema = z.object({
  title: z.string(),
  slug: z.string(),
  blocks: pageBlocksSchema,
  publishedBlocks: pageBlocksSchema.nullable(),
  isHomePage: z.boolean(),
  createdAt: timestamp,
  updatedAt: timestamp,
});

export const sermonDocSchema = z.object({
  title: z.string(),
  speaker: z.string(),
  series: z.string().nullable(),
  date: timestamp,
  videoUrl: z.string().nullable(),
  audioUrl: z.string().nullable(),
  notes: z.string().nullable(),
  createdAt: timestamp,
  updatedAt: timestamp,
});

export const eventDocSchema = z.object({
  title: z.string(),
  description: z.string().nullable(),
  startDate: timestamp,
  endDate: timestamp.nullable(),
  location: z.string().nullable(),
  category: z.string(),
  recurrenceRule: z.string().nullable(),
  createdAt: timestamp,
  updatedAt: timestamp,
});

export const mediaAssetDocSchema = z.object({
  url: z.string(),
  fileName: z.string(),
  type: z.enum(["IMAGE", "VIDEO", "AUDIO", "DOCUMENT"]),
  createdAt: timestamp,
});

export type UserDoc = z.infer<typeof userDocSchema>;
export type UserEmailDoc = z.infer<typeof userEmailDocSchema>;
export type ChurchSiteDoc = z.infer<typeof churchSiteDocSchema>;
export type SiteSlugDoc = z.infer<typeof siteSlugDocSchema>;
export type SiteMembershipDoc = z.infer<typeof siteMembershipDocSchema>;
export type PageDoc = z.infer<typeof pageDocSchema>;
export type SermonDoc = z.infer<typeof sermonDocSchema>;
export type EventDoc = z.infer<typeof eventDocSchema>;
export type MediaAssetDoc = z.infer<typeof mediaAssetDocSchema>;
export type PayoutConfig = z.infer<typeof payoutSchema>;
export type DonationDoc = z.infer<typeof donationDocSchema>;
export type DonationStatus = DonationDoc["status"];
export type GivingMonthDoc = z.infer<typeof givingMonthDocSchema>;

/** Validates documents on read so malformed data fails loudly instead of spreading through the app. */
function zodConverter<T extends z.ZodObject>(schema: T): FirestoreDataConverter<z.infer<T>, DocumentData> {
  return {
    // Writes are already typed as z.infer<T> by the converter's generics, so they pass through as-is.
    toFirestore: (data: DocumentData) => data,
    fromFirestore: (snapshot) => schema.parse(snapshot.data()),
  };
}

const converters = {
  user: zodConverter(userDocSchema),
  userEmail: zodConverter(userEmailDocSchema),
  churchSite: zodConverter(churchSiteDocSchema),
  siteSlug: zodConverter(siteSlugDocSchema),
  siteMembership: zodConverter(siteMembershipDocSchema),
  page: zodConverter(pageDocSchema),
  sermon: zodConverter(sermonDocSchema),
  event: zodConverter(eventDocSchema),
  mediaAsset: zodConverter(mediaAssetDocSchema),
  donation: zodConverter(donationDocSchema),
  givingMonth: zodConverter(givingMonthDocSchema),
};

/** Document id for the unique-email index. Hashing keeps ids free of characters Firestore forbids. */
export function emailIndexId(email: string) {
  return createHash("sha256").update(email.trim().toLowerCase()).digest("hex");
}

export function membershipId(siteId: string, userId: string) {
  return `${siteId}_${userId}`;
}

export const collections = {
  users: () => getDb().collection("users").withConverter(converters.user),
  userEmails: () => getDb().collection("userEmails").withConverter(converters.userEmail),
  churchSites: () => getDb().collection("churchSites").withConverter(converters.churchSite),
  siteSlugs: () => getDb().collection("siteSlugs").withConverter(converters.siteSlug),
  siteMemberships: () => getDb().collection("siteMemberships").withConverter(converters.siteMembership),
  pages: (siteId: string) => collections.churchSites().doc(siteId).collection("pages").withConverter(converters.page),
  sermons: (siteId: string) => collections.churchSites().doc(siteId).collection("sermons").withConverter(converters.sermon),
  events: (siteId: string) => collections.churchSites().doc(siteId).collection("events").withConverter(converters.event),
  mediaAssets: (siteId: string) => collections.churchSites().doc(siteId).collection("mediaAssets").withConverter(converters.mediaAsset),
  donations: (siteId: string) => collections.churchSites().doc(siteId).collection("donations").withConverter(converters.donation),
  givingMonths: (siteId: string) => collections.churchSites().doc(siteId).collection("givingMonths").withConverter(converters.givingMonth),
};
