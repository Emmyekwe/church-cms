import { Suspense } from "react";
import { ComingUp, RecentSermons, SiteStatus } from "@/components/dashboard/overview/overview-panels";
import { SetupChecklist } from "@/components/dashboard/overview/setup-checklist";
import { ListSkeleton, NoSiteNotice } from "@/components/dashboard/page-states";
import { getCurrentSiteAccess } from "@/lib/current-site";
import { collections } from "@/lib/db/collections";
import { loadContentSummary } from "@/lib/db/content";

async function Overview() {
  const access = await getCurrentSiteAccess();
  if (!access) return <NoSiteNotice>Your overview fills in once your account is linked to a church site.</NoSiteNotice>;

  const [site, summary] = await Promise.all([
    collections.churchSites().doc(access.siteId).get().then((snapshot) => snapshot.data()),
    loadContentSummary(access.siteId),
  ]);
  if (!site) return <NoSiteNotice>Your church site couldn&apos;t be found.</NoSiteNotice>;

  const steps = [
    { label: "Publish your website", detail: "Choose your words, colours and sections, then publish.", href: "/dashboard/studio", done: site.isPublished },
    { label: "Add a sermon", detail: "Recent messages appear in your website's Sermons section.", href: "/dashboard/sermons", done: summary.sermonCount > 0 },
    { label: "Add an upcoming event", detail: "Let visitors know what's on this week.", href: "/dashboard/events", done: summary.upcomingEventCount > 0 },
    { label: "Set up online giving", detail: "Add the bank account Paystack pays gifts into.", href: "/dashboard/settings#payouts", done: site.payout !== null },
  ];

  return (
    <div className="mx-auto max-w-[1180px] space-y-5 p-5 sm:p-8">
      <SiteStatus slug={site.slug} published={site.isPublished} />
      <SetupChecklist steps={steps} />
      <div className="grid gap-5 lg:grid-cols-2">
        <RecentSermons sermons={summary.recentSermons} total={summary.sermonCount} />
        <ComingUp events={summary.nextEvents} total={summary.upcomingEventCount} />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<ListSkeleton rows={3} />}>
      <Overview />
    </Suspense>
  );
}
