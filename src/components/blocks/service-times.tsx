import { Clock, MapPin } from "lucide-react";
import type { RenderKit } from "@/components/blocks/kit";
import { Section, SectionIntro } from "@/components/blocks/shared";
import { SHORT_TEXT, type BlockOf } from "@/lib/site/schema";

export function ServiceTimes({ block, id, kit }: { block: BlockOf<"ServiceTimes">; id?: string; kit: RenderKit }) {
  const { eyebrow, heading, campusName, address } = block.props;
  const { Text, ListItemControls, AddListItem, editing } = kit;
  // Keep each schedule's original index: it is the edit path. Blank rows are only hidden on the public site.
  const schedules = block.props.schedules
    .map((schedule, index) => ({ schedule, index }))
    .filter(({ schedule }) => editing || schedule.day.trim() || schedule.time.trim());
  const count = block.props.schedules.length;

  const location = (editing || campusName.trim() || address.trim()) && (
    <p className="flex items-start gap-2 text-sm text-(--site-text)/70">
      <MapPin size={16} className="mt-0.5 shrink-0 text-(--site-accent)" aria-hidden="true" />
      <span>
        <Text scope={block} path="campusName" value={campusName} placeholder="Venue" maxLength={SHORT_TEXT} />
        {(editing || (campusName.trim() && address.trim())) && " · "}
        <Text scope={block} path="address" value={address} placeholder="Address" maxLength={SHORT_TEXT} />
      </span>
    </p>
  );

  return (
    <Section id={id} className="bg-(--site-surface)">
      <div className="grid gap-8 @3xl:grid-cols-[0.8fr_1.2fr] @3xl:items-start">
        <SectionIntro block={block} kit={kit} eyebrow={eyebrow} heading={heading} extra={{ location }} />
        <div>
          <ul className="grid gap-3 @xl:grid-cols-2">
            {schedules.map(({ schedule, index }) => (
              <li key={index} className="relative rounded-(--site-radius) border border-(--site-text)/10 bg-(--site-bg) p-5">
                <ListItemControls block={block} path="schedules" index={index} count={count} />
                <Text scope={block} path={`schedules.${index}.day`} value={schedule.day} as="p" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-(--site-accent)" placeholder="Day" maxLength={40} />
                <p className="mt-2 flex items-center gap-2 text-lg font-semibold tabular-nums">
                  <Clock size={15} className="shrink-0 text-(--site-text)/40" aria-hidden="true" />
                  <Text scope={block} path={`schedules.${index}.time`} value={schedule.time} placeholder="Time" maxLength={40} />
                </p>
                <Text scope={block} path={`schedules.${index}.label`} value={schedule.label} as="p" className="mt-1 text-sm text-(--site-text)/70" placeholder="Description" maxLength={SHORT_TEXT} />
              </li>
            ))}
          </ul>
          <AddListItem block={block} path="schedules" label="Add gathering" />
        </div>
      </div>
    </Section>
  );
}
