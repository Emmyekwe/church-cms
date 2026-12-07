import Link from "next/link";

/** Shown on site-scoped dashboard pages when the account isn't linked to a church site. */
export function NoSiteNotice({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-md px-6 py-24 text-center">
      <h2 className="font-display text-2xl text-[#1f1610]">No church site yet</h2>
      <p className="mt-3 text-sm leading-6 text-[#6b5f55]">{children}</p>
      <Link href="/dashboard" className="mt-6 inline-flex h-10 items-center rounded-full bg-[#1b120c] px-4 text-sm font-semibold text-[#fffaf3]">Back to overview</Link>
    </div>
  );
}

/** Placeholder rows while a list loads. */
export function ListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="mx-auto max-w-[1180px] space-y-5 p-5 sm:p-8" aria-busy="true" aria-label="Loading">
      <div className="h-10 w-48 animate-pulse rounded-lg bg-[#efe7dc] motion-reduce:animate-none" />
      <div className="overflow-hidden rounded-2xl border border-[#e8ded1] bg-white">
        {Array.from({ length: rows }, (_, index) => (
          <div key={index} className="flex items-center gap-3 border-b border-[#f2ebe2] px-5 py-4 last:border-0">
            <div className="size-10 animate-pulse rounded-lg bg-[#f4ede4] motion-reduce:animate-none" />
            <div className="flex-1 space-y-2">
              <div className="h-3.5 w-1/3 animate-pulse rounded bg-[#efe7dc] motion-reduce:animate-none" />
              <div className="h-3 w-1/2 animate-pulse rounded bg-[#f5efe6] motion-reduce:animate-none" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
