import { MapPin } from "lucide-react";
import type { RenderKit } from "@/components/blocks/kit";
import { EmptyNote, Section, SectionIntro } from "@/components/blocks/shared";
import type { BlockOf } from "@/lib/site/schema";
import type { EventSummary } from "@/types/site";

export function UpcomingEvents({ block, id, events, kit }: { block: BlockOf<"UpcomingEvents">; id?: string; events: EventSummary[]; kit: RenderKit }) {
  const { eyebrow, heading, subtitle, showCount } = block.props;
  const shown = events.slice(0, showCount);

  return (
    <Section id={id}>
      <SectionIntro block={block} kit={kit} eyebrow={eyebrow} heading={heading} text={{ path: "subtitle", value: subtitle }} />
      {shown.length === 0 ? (
        <EmptyNote>Upcoming events will appear here soon.</EmptyNote>
      ) : (
        <ul className="mt-9 grid gap-4 @xl:grid-cols-2 @4xl:grid-cols-3">
          {shown.map((event) => (
            <li key={event.id} className="rounded-(--site-radius) border border-(--site-text)/10 bg-(--site-surface) p-5">
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-(--site-radius) bg-(--site-bg) px-2.5 py-1.5 text-[11px] font-semibold tabular-nums text-(--site-accent)">{event.dateLabel}</span>
                <span className="text-[11px] text-(--site-text)/60">{event.category}</span>
              </div>
              <h3 className="mt-5 text-base font-semibold">{event.title}</h3>
              <p className="mt-2 flex items-center gap-1.5 text-[13px] text-(--site-text)/70 tabular-nums">
                {event.timeLabel}
                {event.location && <><MapPin size={13} aria-hidden="true" className="ml-1" /> {event.location}</>}
              </p>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
