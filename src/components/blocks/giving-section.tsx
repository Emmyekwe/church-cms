import type { RenderKit } from "@/components/blocks/kit";
import { GivingForm } from "@/components/blocks/giving-form";
import { Section, SectionIntro } from "@/components/blocks/shared";
import { safeHref, SHORT_TEXT, type BlockOf } from "@/lib/site/schema";
import type { GivingContext } from "@/types/site";

export function GivingSection({ block, id, kit, giving }: { block: BlockOf<"GivingSection">; id?: string; kit: RenderKit; giving: GivingContext }) {
  const { eyebrow, heading, description, ctaLabel, givingUrl, mode } = block.props;
  const { Text, editing } = kit;
  const centered = block.align === "center";
  const label = <Text scope={block} path="ctaLabel" value={ctaLabel} placeholder="Button label" maxLength={SHORT_TEXT} />;

  let action = null;
  if (mode === "paystack") {
    // Visitors only see the form once the church can receive gifts; the studio always shows it.
    if (editing || giving.online) {
      action = <GivingForm props={block.props} siteSlug={giving.siteSlug} buttonLabel={label} preview={editing || !giving.online} />;
    }
  } else {
    const hasLink = Boolean(givingUrl.trim());
    // Without a giving link the button would go nowhere, so visitors only see it once one is set.
    if (editing || (ctaLabel.trim() && hasLink)) {
      action = (
        <a
          href={safeHref(givingUrl)}
          title={editing && !hasLink ? "Add a giving link in the section settings to show this button to visitors" : undefined}
          className={`inline-flex h-12 w-fit shrink-0 items-center rounded-(--site-radius) bg-(--site-on-accent) px-6 text-[13px] font-semibold text-(--site-accent) ${hasLink ? "" : "opacity-60"}`}
        >
          {label}
        </a>
      );
    }
  }

  const row = mode === "paystack" ? "@3xl:items-center" : "@3xl:items-end";
  return (
    <Section id={id} className="bg-(--site-accent) text-(--site-on-accent)">
      <div className={`flex flex-col gap-8 ${centered ? "items-center" : `@3xl:flex-row ${row} @3xl:justify-between ${block.align === "right" ? "@3xl:flex-row-reverse" : ""}`}`}>
        <SectionIntro
          block={block}
          kit={kit}
          eyebrow={eyebrow}
          heading={heading}
          text={{ path: "description", value: description }}
          eyebrowClass="opacity-75"
          textClass="opacity-80"
        />
        {action}
      </div>
    </Section>
  );
}
