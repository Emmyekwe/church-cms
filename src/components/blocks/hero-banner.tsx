import { ChevronRight } from "lucide-react";
import { ALIGN_CLASSES, JUSTIFY_CLASSES, type RenderKit } from "@/components/blocks/kit";
import { LONG_TEXT, safeHref, SHORT_TEXT, type BlockOf } from "@/lib/site/schema";

/** Full-bleed opening section. `underHeader` adds top padding when a transparent header overlays it. */
export function HeroBanner({ block, id, underHeader, kit }: { block: BlockOf<"HeroBanner">; id?: string; underHeader: boolean; kit: RenderKit }) {
  const { eyebrow, headline, subheadline, primaryCtaLabel, primaryCtaHref, secondaryCtaLabel, secondaryCtaHref } = block.props;
  const { Text, Elements, editing } = kit;
  const showPrimary = editing || primaryCtaLabel.trim();
  const showSecondary = editing || secondaryCtaLabel.trim();
  const align = block.align;

  const buttons = (showPrimary || showSecondary) && (
    <div className={`mt-4 flex flex-wrap gap-3 ${JUSTIFY_CLASSES[align]}`}>
      {showPrimary && (
        <a href={safeHref(primaryCtaHref)} className="inline-flex h-12 items-center gap-2 rounded-(--site-radius) bg-(--site-on-primary) px-6 text-[13px] font-semibold text-(--site-primary)">
          <Text scope={block} path="primaryCtaLabel" value={primaryCtaLabel} placeholder="Button label" maxLength={SHORT_TEXT} />
          <ChevronRight size={15} aria-hidden="true" />
        </a>
      )}
      {showSecondary && (
        <a
          href={safeHref(secondaryCtaHref)}
          className={`inline-flex h-12 items-center rounded-(--site-radius) border border-current/35 px-6 text-[13px] font-semibold ${secondaryCtaLabel.trim() ? "" : "border-dashed opacity-60"}`}
        >
          <Text scope={block} path="secondaryCtaLabel" value={secondaryCtaLabel} placeholder="Second button (optional)" maxLength={SHORT_TEXT} />
        </a>
      )}
    </div>
  );

  return (
    <section
      id={id}
      className={`site-hero relative overflow-hidden px-5 pb-16 text-(--site-on-primary) @2xl:px-10 @2xl:pb-24 ${underHeader ? "pt-36 @2xl:pt-44" : "pt-20 @2xl:pt-28"}`}
    >
      <div className="relative mx-auto max-w-[1120px]">
        <Elements
          block={block}
          className={`flex max-w-[660px] flex-col gap-5 ${ALIGN_CLASSES[align]} ${align === "center" ? "mx-auto" : align === "right" ? "ml-auto" : ""}`}
          elements={{
            eyebrow: <Text scope={block} path="eyebrow" value={eyebrow} as="p" className="text-[11px] font-semibold uppercase tracking-[0.2em] opacity-80" placeholder="Eyebrow" maxLength={SHORT_TEXT} />,
            headline: <Text scope={block} path="headline" value={headline} as="h1" className="site-heading text-[clamp(2.4rem,7cqi,4.6rem)] leading-[1.02]" placeholder="Headline" maxLength={SHORT_TEXT} />,
            subheadline: <Text scope={block} path="subheadline" value={subheadline} as="p" multiline className="max-w-[520px] text-[15px] leading-7 opacity-80" placeholder="Introduction" maxLength={LONG_TEXT} />,
            buttons,
          }}
        />
      </div>
    </section>
  );
}
