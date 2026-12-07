import "server-only";
import { randomBytes } from "node:crypto";
import { Timestamp } from "firebase-admin/firestore";
import { collections, type DonationDoc, type DonationStatus } from "@/lib/db/collections";
import { HOME_PAGE_ID } from "@/lib/db/sites";
import { getDb } from "@/lib/firebase";
import { verifyTransaction } from "@/lib/paystack";
import type { BlockOf, PageBlock } from "@/lib/site/schema";

export class GivingUnavailableError extends Error {}

/** References this app creates: "cf-" and 24 hex characters. Anything else is not one of our gifts. */
export const DONATION_REFERENCE = /^cf-[0-9a-f]{24}$/;

const monthFormat = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos", year: "numeric", month: "2-digit" });

/** "YYYY-MM" in Nigerian time, so a gift late on the 31st counts toward the month the church saw it in. */
export function lagosMonth(date: Date) {
  return monthFormat.format(date).slice(0, 7);
}

/** The visible, published Paystack giving sections of a site. Gifts are checked against these, not against what the browser sends. */
function publishedGivingBlocks(blocks: PageBlock[] | null): BlockOf<"GivingSection">[] {
  return (blocks ?? [])
    .filter((block): block is BlockOf<"GivingSection"> => block.type === "GivingSection")
    .filter((block) => block.visible && block.props.mode === "paystack");
}

/** Records a pending gift for a published site and returns what Paystack needs to start the payment. */
export async function createPendingDonation(slug: string, input: { fundId: string; amountNaira: number; email: string; name: string | null }) {
  const index = (await collections.siteSlugs().doc(slug).get()).data();
  if (!index) throw new GivingUnavailableError("This church site doesn't exist.");
  const siteId = index.siteId;

  const [siteSnapshot, pageSnapshot] = await Promise.all([
    collections.churchSites().doc(siteId).get(),
    collections.pages(siteId).doc(HOME_PAGE_ID).get(),
  ]);
  const site = siteSnapshot.data();
  if (!site?.isPublished || !site.payout) throw new GivingUnavailableError("This church isn't accepting online gifts yet.");

  const block = publishedGivingBlocks(pageSnapshot.data()?.publishedBlocks ?? null).find((item) => item.props.funds.some((fund) => fund.id === input.fundId));
  const fund = block?.props.funds.find((item) => item.id === input.fundId);
  if (!block || !fund) throw new GivingUnavailableError("That giving option is no longer available. Refresh the page and try again.");
  if (input.amountNaira < block.props.minAmount) {
    throw new GivingUnavailableError(`The smallest gift is ₦${block.props.minAmount.toLocaleString("en-NG")}.`);
  }

  // Paystack references allow letters, digits, "-", "." and "=".
  const reference = `cf-${randomBytes(12).toString("hex")}`;
  const now = Timestamp.now();
  const donation: DonationDoc = {
    reference,
    fundId: fund.id,
    fundLabel: fund.label,
    amountKobo: input.amountNaira * 100,
    currency: "NGN",
    email: input.email,
    name: input.name,
    status: "pending",
    channel: null,
    feesKobo: null,
    paidAt: null,
    createdAt: now,
    updatedAt: now,
  };
  await collections.donations(siteId).doc(reference).create(donation);

  return { siteId, siteName: site.name, subaccount: site.payout.subaccountCode, donation };
}

export async function markDonationFailed(siteId: string, reference: string) {
  await collections.donations(siteId).doc(reference).update({ status: "failed", updatedAt: Timestamp.now() });
}

function statusFromPaystack(status: string): DonationStatus {
  if (status === "success" || status === "failed" || status === "abandoned") return status;
  return "pending";
}

/**
 * Confirms a gift with Paystack and records the outcome. Safe to call any number of times
 * (from the webhook and the thank-you page): a gift is counted in the monthly totals once,
 * when it first moves to "success". Returns null if the reference isn't a gift to this site.
 */
export async function settleDonation(siteId: string, reference: string): Promise<DonationDoc | null> {
  const donationRef = collections.donations(siteId).doc(reference);
  const existing = (await donationRef.get()).data();
  if (!existing) return null;
  if (existing.status === "success") return existing;

  const verified = await verifyTransaction(reference);
  let status = statusFromPaystack(verified.status);
  if (status === "success" && (verified.amount !== existing.amountKobo || verified.currency !== existing.currency)) {
    console.error(`Gift ${reference}: Paystack amount ${verified.amount} ${verified.currency} doesn't match the recorded ${existing.amountKobo} ${existing.currency}.`);
    status = "failed";
  }

  return getDb().runTransaction(async (transaction) => {
    const current = (await transaction.get(donationRef)).data();
    if (!current) return null;
    if (current.status === "success" || current.status === status) return current;

    const now = Timestamp.now();
    const paidAt = verified.paid_at ? Timestamp.fromDate(new Date(verified.paid_at)) : now;
    const update = {
      status,
      channel: verified.channel ?? null,
      feesKobo: verified.fees ?? null,
      paidAt: status === "success" ? paidAt : null,
      updatedAt: now,
    };

    if (status === "success") {
      const month = lagosMonth(paidAt.toDate());
      const monthRef = collections.givingMonths(siteId).doc(month);
      const totals = (await transaction.get(monthRef)).data();
      const byFund = { ...(totals?.byFund ?? {}) };
      byFund[current.fundLabel] = (byFund[current.fundLabel] ?? 0) + current.amountKobo;
      transaction.set(monthRef, {
        month,
        totalKobo: (totals?.totalKobo ?? 0) + current.amountKobo,
        count: (totals?.count ?? 0) + 1,
        byFund,
        updatedAt: now,
      });
    }
    transaction.update(donationRef, update);
    return { ...current, ...update };
  });
}

export interface DonationRow {
  reference: string;
  fundLabel: string;
  amountKobo: number;
  email: string;
  name: string | null;
  status: DonationStatus;
  channel: string | null;
  createdAt: string;
  paidAt: string | null;
}

function toRow(donation: DonationDoc): DonationRow {
  return {
    reference: donation.reference,
    fundLabel: donation.fundLabel,
    amountKobo: donation.amountKobo,
    email: donation.email,
    name: donation.name,
    status: donation.status,
    channel: donation.channel,
    createdAt: donation.createdAt.toDate().toISOString(),
    paidAt: donation.paidAt?.toDate().toISOString() ?? null,
  };
}

/** Monthly totals (newest first) and the latest gifts, for the dashboard. */
export async function loadGivingOverview(siteId: string, months = 6, recent = 50) {
  const [monthSnapshot, recentSnapshot] = await Promise.all([
    collections.givingMonths(siteId).orderBy("month", "desc").limit(months).get(),
    collections.donations(siteId).orderBy("createdAt", "desc").limit(recent).get(),
  ]);
  return {
    months: monthSnapshot.docs.map((doc) => {
      const { month, totalKobo, count, byFund } = doc.data();
      return { month, totalKobo, count, byFund };
    }),
    recent: recentSnapshot.docs.map((doc) => toRow(doc.data())),
  };
}

/** Successful gifts, newest first, for the CSV export. Filtered in memory to avoid a composite index. */
export async function loadSuccessfulDonations(siteId: string, limit = 5000) {
  const snapshot = await collections.donations(siteId).orderBy("createdAt", "desc").limit(limit).get();
  return snapshot.docs.map((doc) => doc.data()).filter((donation) => donation.status === "success").map(toRow);
}
