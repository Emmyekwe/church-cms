import { Play } from "lucide-react";
import type { RenderKit } from "@/components/blocks/kit";
import { EmptyNote, Section, SectionIntro } from "@/components/blocks/shared";
import type { BlockOf } from "@/lib/site/schema";
import type { SermonSummary } from "@/types/site";

export function SermonShowcase({ block, id, sermons, kit }: { block: BlockOf<"SermonShowcase">; id?: string; sermons: SermonSummary[]; kit: RenderKit }) {
  const { eyebrow, heading, subtitle, showCount } = block.props;
  const shown = sermons.slice(0, showCount);

  return (
    <Section id={id}>
      <SectionIntro block={block} kit={kit} eyebrow={eyebrow} heading={heading} text={{ path: "subtitle", value: subtitle }} />
      {shown.length === 0 ? (
        <EmptyNote>New messages will appear here soon.</EmptyNote>
      ) : (
        <ul className="mt-9 grid gap-5 @xl:grid-cols-2 @4xl:grid-cols-3">
          {shown.map((sermon) => (
            <li key={sermon.id}>
              <div className="relative flex aspect-[16/10] items-center justify-center overflow-hidden rounded-(--site-radius) bg-(--site-primary)">
                <span className="flex size-12 items-center justify-center rounded-full bg-(--site-on-primary) text-(--site-primary)">
                  <Play size={16} fill="currentColor" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-(--site-accent) tabular-nums">
                {sermon.dateLabel}{sermon.series ? ` · ${sermon.series}` : ""}
              </p>
              <h3 className="site-heading mt-2 text-xl">{sermon.title}</h3>
              <p className="mt-1 text-sm text-(--site-text)/70">{sermon.speaker}</p>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
