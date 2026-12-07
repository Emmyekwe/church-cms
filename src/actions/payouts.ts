"use server";

import { updateTag } from "next/cache";
import { Timestamp } from "firebase-admin/firestore";
import { z } from "zod";
import { auth } from "@/auth";
import { collections } from "@/lib/db/collections";
import { findPrimaryMembership, siteCacheTag } from "@/lib/db/sites";
import { createSubaccount, isPaystackConfigured, listBanks, PaystackError, resolveAccount, updateSubaccount } from "@/lib/paystack";

const accountSchema = z.object({
  bankCode: z.string().min(1, "Choose your bank.").max(20),
  accountNumber: z.string().regex(/^\d{10}$/, "Enter the 10-digit account number."),
});

export type PayoutAccountInput = z.input<typeof accountSchema>;
export type LookupResult = { ok: true; accountName: string } | { ok: false; error: string };
export type SavePayoutResult = { ok: true; bankName: string; accountName: string; accountNumberLast4: string } | { ok: false; error: string };

/** Only a church admin of the user's site may change where gifts are paid. */
async function authorize(input: PayoutAccountInput) {
  if (!isPaystackConfigured()) return { ok: false as const, error: "Paystack isn't connected yet. Add PAYSTACK_SECRET_KEY to the server's environment." };
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return { ok: false as const, error: "Your session has ended. Sign in again." };
  const membership = await findPrimaryMembership(userId);
  if (!membership) return { ok: false as const, error: "Your account isn't linked to a church site." };
  if (membership.role !== "CHURCH_ADMIN") return { ok: false as const, error: "Only a church admin can change payout details." };

  const parsed = accountSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Check the account details." };
  const bank = (await listBanks()).find((item) => item.code === parsed.data.bankCode);
  if (!bank) return { ok: false as const, error: "Choose your bank from the list." };
  return { ok: true as const, siteId: membership.churchSiteId, bank, accountNumber: parsed.data.accountNumber };
}

function paystackMessage(error: unknown, fallback: string) {
  if (error instanceof PaystackError) {
    console.error("Paystack:", error.message);
    return /resolve|account/i.test(error.message) ? "Paystack couldn't find that account. Check the bank and account number." : fallback;
  }
  console.error(fallback, error instanceof Error ? error.message : error);
  return fallback;
}

/** Shows the account holder's name so the admin can confirm before saving. */
export async function lookupAccountAction(input: PayoutAccountInput): Promise<LookupResult> {
  const access = await authorize(input);
  if (!access.ok) return access;
  try {
    return { ok: true, accountName: await resolveAccount(access.accountNumber, access.bank.code) };
  } catch (error) {
    return { ok: false, error: paystackMessage(error, "The account couldn't be checked. Try again.") };
  }
}

/** Creates or updates the church's Paystack subaccount, then turns on online giving for the site. */
export async function savePayoutAction(input: PayoutAccountInput): Promise<SavePayoutResult> {
  const access = await authorize(input);
  if (!access.ok) return access;
  const { siteId, bank, accountNumber } = access;

  try {
    const siteRef = collections.churchSites().doc(siteId);
    const site = (await siteRef.get()).data();
    if (!site) return { ok: false, error: "Church site not found." };

    const accountName = await resolveAccount(accountNumber, bank.code);
    const details = { businessName: site.name, bankCode: bank.code, accountNumber };
    const subaccountCode = site.payout
      ? await updateSubaccount(site.payout.subaccountCode, details)
      : await createSubaccount(details);

    const payout = { subaccountCode, bankCode: bank.code, bankName: bank.name, accountName, accountNumberLast4: accountNumber.slice(-4), updatedAt: Timestamp.now() };
    await siteRef.update({ payout, updatedAt: payout.updatedAt });
    // The public site shows the giving form only once payouts exist.
    updateTag(siteCacheTag(site.slug));
    return { ok: true, bankName: bank.name, accountName, accountNumberLast4: payout.accountNumberLast4 };
  } catch (error) {
    return { ok: false, error: paystackMessage(error, "The payout account couldn't be saved. Try again.") };
  }
}
