import Link from "next/link";
import type { ReactNode } from "react";
import { ExternalLink, PanelsTopLeft } from "lucide-react";

const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const weekdayDay = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
const clock = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: "UTC" });

/** Whether the public site is live, with the two things people do next: edit it or look at it. */
export function SiteStatus({ slug, published }: { slug: string; published: boolean }) {
  return (
    <section className="relative isolate flex flex-col gap-6 overflow-hidden rounded-3xl bg-[#1b120c] p-6 text-white sm:p-8 md:flex-row md:items-end md:justify-between">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(70%_120%_at_100%_0%,rgb(242,166,90,0.22),transparent_60%)]" />
      <div className="min-w-0">
        <p className="inline-flex items-center gap-2 rounded-full bg-white/[0.08] px-3 py-1 text-[12px] font-medium text-white/80">
          <span className={`size-2 rounded-full ${published ? "bg-[#9cc78a]" : "bg-[#f2a65a]"}`} aria-hidden="true" />
          {published ? "Live" : "Not published yet"}
        </p>
        <h2 className="mt-4 font-display text-[clamp(1.6rem,3vw,2.2rem)] leading-[1.05]">
          {published ? "Your website is live." : "Your website is almost ready."}
        </h2>
        <p className={`mt-2 text-[14px] text-white/65 ${published ? "truncate" : ""}`}>
          {published ? `/site/${slug}` : "Make it yours in the website editor, then publish when you're ready."}
        </p>
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        {published && (
          <a href={`/site/${slug}`} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center gap-2 rounded-full border border-white/20 px-5 text-[14px] font-medium transition-colors hover:bg-white/10">
            View site <ExternalLink size={14} aria-hidden="true" />
          </a>
        )}
        <Link href="/dashboard/studio" className="inline-flex h-11 items-center gap-2 rounded-full bg-[#f2a65a] px-5 text-[14px] font-semibold text-[#1b120c] transition-colors hover:bg-[#f5b878]">
          <PanelsTopLeft size={14} aria-hidden="true" /> Open website editor
        </Link>
      </div>
    </section>
  );
}

function Panel({ title, href, linkLabel, children }: { title: string; href: string; linkLabel: string; children: ReactNode }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-[#e8ded1] bg-white">
      <div className="flex items-center justify-between border-b border-[#efe7dc] px-5 py-3.5">
        <h2 className="font-display text-[17px] text-[#1f1610]">{title}</h2>
        <Link href={href} className="text-[12px] font-semibold text-[#a1561a] hover:text-[#1b120c]">{linkLabel}</Link>
      </div>
      {children}
    </section>
  );
}

const empty = (text: string, href: string, action: string) => (
  <p className="px-5 py-8 text-center text-[13px] text-[#6b5f55]">
    {text} <Link href={href} className="font-semibold text-[#a1561a] underline-offset-2 hover:underline">{action}</Link>
  </p>
);

export function RecentSermons({ sermons, total }: { sermons: { id: string; title: string; speaker: string; date: string }[]; total: number }) {
  return (
    <Panel title="Recent sermons" href="/dashboard/sermons" linkLabel={total ? `All ${total}` : "Manage"}>
      {sermons.length === 0 ? empty("No sermons yet.", "/dashboard/sermons", "Add your first") : (
        <ul className="divide-y divide-[#f2ebe2]">
          {sermons.map((sermon) => (
            <li key={sermon.id} className="flex items-baseline gap-3 px-5 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-medium text-[#1f1610]">{sermon.title}</p>
                <p className="mt-0.5 truncate text-[12px] text-[#6b5f55]">{sermon.speaker}</p>
              </div>
              <p className="shrink-0 text-[12px] text-[#6b5f55] tabular-nums">{day.format(new Date(`${sermon.date}T00:00:00Z`))}</p>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

export function ComingUp({ events, total }: { events: { id: string; title: string; date: string; time: string; location: string | null }[]; total: number }) {
  return (
    <Panel title="Coming up" href="/dashboard/events" linkLabel={total ? `All ${total}` : "Manage"}>
      {events.length === 0 ? empty("Nothing scheduled.", "/dashboard/events", "Add an event") : (
        <ul className="divide-y divide-[#f2ebe2]">
          {events.map((event) => {
            const start = new Date(`${event.date}T${event.time}:00Z`);
            return (
              <li key={event.id} className="px-5 py-3">
                <p className="truncate text-[14px] font-medium text-[#1f1610]">{event.title}</p>
                <p className="mt-0.5 truncate text-[12px] text-[#6b5f55]">
                  <span className="tabular-nums">{weekdayDay.format(start)}, {clock.format(start)}</span>{event.location ? ` · ${event.location}` : ""}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
