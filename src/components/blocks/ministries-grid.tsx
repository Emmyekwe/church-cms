import { Heart } from "lucide-react";
import type { RenderKit } from "@/components/blocks/kit";
import { Section, SectionIntro } from "@/components/blocks/shared";
import type { BlockOf } from "@/lib/site/schema";

export function MinistriesGrid({ block, id, kit }: { block: BlockOf<"MinistriesGrid">; id?: string; kit: RenderKit }) {
  const { eyebrow, heading, subtitle } = block.props;
  const { Text, ListItemControls, AddListItem, editing } = kit;
  // Keep original indexes: they are the edit paths. Blank items are only hidden on the public site.
  const items = block.props.items.map((item, index) => ({ item, index })).filter(({ item }) => editing || item.trim());
  const count = block.props.items.length;

  return (
    <Section id={id} className="bg-(--site-surface)">
      <SectionIntro block={block} kit={kit} eyebrow={eyebrow} heading={heading} text={{ path: "subtitle", value: subtitle }} />
      {items.length > 0 && (
        <ul className="mt-9 grid grid-cols-2 gap-3 @2xl:grid-cols-3 @4xl:grid-cols-4">
          {items.map(({ item, index }) => (
            <li key={index} className="relative rounded-(--site-radius) border border-(--site-text)/10 bg-(--site-bg) p-5">
              <ListItemControls block={block} path="items" index={index} count={count} />
              <Heart size={17} className="text-(--site-accent)" aria-hidden="true" />
              <Text scope={block} path={`items.${index}`} value={item} as="p" className="mt-5 text-sm font-semibold" placeholder="Ministry name" maxLength={60} />
            </li>
          ))}
        </ul>
      )}
      <AddListItem block={block} path="items" label="Add ministry" />
    </Section>
  );
}
