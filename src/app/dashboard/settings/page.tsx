import { Suspense } from "react";
import { ListSkeleton } from "@/components/dashboard/page-states";
import { PayoutForm } from "@/components/dashboard/payout-form";
import { SiteInfoForm } from "@/components/dashboard/site-info-form";
import { requireAuthenticatedUser } from "@/lib/auth-session";
import { collections } from "@/lib/db/collections";
import { findPrimaryMembership } from "@/lib/db/sites";
import { isPaystackConfigured, listBanks, type PaystackBank } from "@/lib/paystack";

async function loadPayoutSettings() {
  const user = await requireAuthenticatedUser();
  const membership = await findPrimaryMembership(user.id);
  if (!membership) return null;
  const site = (await collections.churchSites().doc(membership.churchSiteId).get()).data();
  const configured = isPaystackConfigured();
  let banks: PaystackBank[] = [];
  if (configured) {
    banks = await listBanks().catch((error: unknown) => {
      console.error("Loading banks from Paystack failed:", error instanceof Error ? error.message : error);
      return [];
    });
  }
  const payout = site?.payout;
  return {
    configured,
    canEdit: membership.role === "CHURCH_ADMIN",
    current: payout ? { bankName: payout.bankName, accountName: payout.accountName, accountNumberLast4: payout.accountNumberLast4 } : null,
    banks,
  };
}

async function SettingsPageContent() {
  const payouts = await loadPayoutSettings();
  return (
    <div className="mx-auto max-w-[760px] space-y-6 p-5 sm:p-8">
      <SiteInfoForm canEdit={payouts?.canEdit ?? false} />
      {payouts && <PayoutForm {...payouts} />}
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<ListSkeleton rows={3} />}>
      <SettingsPageContent />
    </Suspense>
  );
}
