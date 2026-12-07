import { Suspense } from "react";
import { EventManager } from "@/components/dashboard/content/event-manager";
import { ListSkeleton, NoSiteNotice } from "@/components/dashboard/page-states";
import { getCurrentSiteAccess } from "@/lib/current-site";
import { listEvents } from "@/lib/db/content";

async function Events() {
  const access = await getCurrentSiteAccess();
  if (!access) return <NoSiteNotice>Events are kept per church site. Once your account is linked to one, you can add them here.</NoSiteNotice>;
  const events = await listEvents(access.siteId);
  return (
    <div className="mx-auto max-w-[1180px] p-5 sm:p-8">
      <EventManager events={events} />
    </div>
  );
}

export default function EventsPage() {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <Events />
    </Suspense>
  );
}
