import Link from "next/link";
import { Studio } from "@/components/studio/studio";
import { getStudioData } from "@/lib/studio";

export default async function StudioPage() {
  const data = await getStudioData();

  if (!data) {
    return (
      <div className="mx-auto max-w-md px-6 py-24 text-center">
        <h2 className="font-editorial text-2xl text-[#392719]">No website to edit yet</h2>
        <p className="mt-3 text-sm leading-6 text-[#766b5d]">
          Your account isn&apos;t linked to a church site with a home page. Ask your church admin to invite you.
        </p>
        <Link href="/dashboard" className="mt-6 inline-flex h-10 items-center rounded-lg bg-[#4a2e1b] px-4 text-sm font-semibold text-[#fffaf3]">
          Back to overview
        </Link>
      </div>
    );
  }

  return <Studio data={data} />;
}
