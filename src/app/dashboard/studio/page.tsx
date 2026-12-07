import { Suspense } from "react";
import Link from "next/link";
import { Studio } from "@/components/studio/studio";
import { getStudioData } from "@/lib/studio";

async function StudioPageContent() {
  const data = await getStudioData();

  if (!data) {
    return (
      <div className="mx-auto max-w-md px-6 py-24 text-center">
        <h2 className="font-display text-2xl text-[#1f1610]">No website to edit yet</h2>
        <p className="mt-3 text-sm leading-6 text-[#6b5f55]">
          Your account isn&apos;t linked to a church site with a home page. Ask your church admin to invite you.
        </p>
        <Link href="/dashboard" className="mt-6 inline-flex h-10 items-center rounded-full bg-[#1b120c] px-4 text-sm font-semibold text-[#fffaf3]">
          Back to overview
        </Link>
      </div>
    );
  }

  return <Studio data={data} />;
}

export default function StudioPage() {
  return (
    <Suspense fallback={<div className="min-h-[calc(100vh-72px)] animate-pulse bg-[#f4ede4] motion-reduce:animate-none" aria-busy="true" aria-label="Loading the website editor" />}>
      <StudioPageContent />
    </Suspense>
  );
}
