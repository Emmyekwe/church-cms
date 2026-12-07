import { Play } from "lucide-react";
import type { RenderKit } from "@/components/blocks/kit";
import { EmptyNote, Section, SectionIntro } from "@/components/blocks/shared";
import { safeHref, type BlockOf } from "@/lib/site/schema";
import type { SermonSummary } from "@/types/site";

const thumbnailClass = "relative flex aspect-[16/10] items-center justify-center overflow-hidden rounded-(--site-radius) bg-(--site-primary)";

/** Links to the recording when there is one; otherwise a plain tile. */
function Thumbnail({ sermon }: { sermon: SermonSummary }) {
  const play = (
    <span className="flex size-12 items-center justify-center rounded-full bg-(--site-on-primary) text-(--site-primary) transition-transform group-hover:scale-105">
      <Play size={16} fill="currentColor" aria-hidden="true" />
    </span>
  );
  const href = sermon.videoUrl ? safeHref(sermon.videoUrl) : "#";
  if (href === "#") return <div className={thumbnailClass}>{play}</div>;
  return (
    <a href={href} target="_blank" rel="noreferrer" className={`group ${thumbnailClass}`} aria-label={`Watch ${sermon.title}`}>
      {play}
    </a>
  );
}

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
              <Thumbnail sermon={sermon} />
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
