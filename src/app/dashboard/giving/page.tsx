import { Suspense } from "react";
import { ListSkeleton } from "@/components/dashboard/page-states";
import Link from "next/link";
import { GivingOverview } from "@/components/dashboard/giving-overview";
import { requireAuthenticatedUser } from "@/lib/auth-session";
import { collections } from "@/lib/db/collections";
import { lagosMonth, loadGivingOverview } from "@/lib/db/giving";
import { findPrimaryMembership } from "@/lib/db/sites";
import { isPaystackConfigured } from "@/lib/paystack";

function monthBefore(month: string) {
  const [year, value] = month.split("-").map(Number);
  return value === 1 ? `${year - 1}-12` : `${year}-${String(value - 1).padStart(2, "0")}`;
}

async function GivingPageContent() {
  const user = await requireAuthenticatedUser();
  const membership = await findPrimaryMembership(user.id);
  if (!membership) {
    return (
      <div className="mx-auto max-w-md px-6 py-24 text-center">
        <h2 className="font-display text-2xl text-[#1f1610]">No church site yet</h2>
        <p className="mt-3 text-sm leading-6 text-[#6b5f55]">Gifts appear here once your account is linked to a church site.</p>
        <Link href="/dashboard" className="mt-6 inline-flex h-10 items-center rounded-full bg-[#1b120c] px-4 text-sm font-semibold text-[#fffaf3]">Back to overview</Link>
      </div>
    );
  }

  const siteId = membership.churchSiteId;
  const [site, overview] = await Promise.all([
    collections.churchSites().doc(siteId).get().then((snapshot) => snapshot.data()),
    loadGivingOverview(siteId),
  ]);
  const currentMonth = lagosMonth(new Date());

  return (
    <div className="mx-auto max-w-[1180px] p-5 sm:p-8">
      <GivingOverview
        currentMonth={currentMonth}
        previousMonth={monthBefore(currentMonth)}
        months={overview.months}
        recent={overview.recent}
        payoutReady={Boolean(site?.payout) && isPaystackConfigured()}
      />
    </div>
  );
}

export default function GivingPage() {
  return (
    <Suspense fallback={<ListSkeleton rows={3} />}>
      <GivingPageContent />
    </Suspense>
  );
}
