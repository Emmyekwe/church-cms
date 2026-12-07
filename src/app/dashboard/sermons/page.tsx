import { Suspense } from "react";
import { SermonManager } from "@/components/dashboard/content/sermon-manager";
import { ListSkeleton, NoSiteNotice } from "@/components/dashboard/page-states";
import { getCurrentSiteAccess } from "@/lib/current-site";
import { listSermons } from "@/lib/db/content";

async function Sermons() {
  const access = await getCurrentSiteAccess();
  if (!access) return <NoSiteNotice>Sermons are kept per church site. Once your account is linked to one, you can add them here.</NoSiteNotice>;
  const sermons = await listSermons(access.siteId);
  return (
    <div className="mx-auto max-w-[1180px] p-5 sm:p-8">
      <SermonManager sermons={sermons} />
    </div>
  );
}

export default function SermonsPage() {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <Sermons />
    </Suspense>
  );
}
