import type { ReactNode } from "react";
import { ALIGN_CLASSES, type RenderKit } from "@/components/blocks/kit";
import { LONG_TEXT, SHORT_TEXT, type PageBlock } from "@/lib/site/schema";

/** Width-constrained, padded band. Each block renders exactly one. */
export function Section({ id, className = "", children }: { id?: string; className?: string; children: ReactNode }) {
  return (
    <section id={id} className={`scroll-mt-20 px-5 py-14 @2xl:px-10 @2xl:py-20 ${className}`}>
      <div className="mx-auto max-w-[1120px]">{children}</div>
    </section>
  );
}

export const EYEBROW_CLASS = "text-[11px] font-semibold uppercase tracking-[0.18em]";
export const HEADING_CLASS = "site-heading text-[clamp(1.75rem,4cqi,2.6rem)] leading-tight";

/**
 * A section's reorderable intro: eyebrow, heading, optional text, plus any extra elements.
 * `textPath` names the prop holding the intro text ("subtitle" or "description").
 */
export function SectionIntro({ block, kit, eyebrow, heading, text, extra = {}, eyebrowClass = "text-(--site-accent)", textClass = "text-(--site-text)/70" }: {
  block: PageBlock;
  kit: RenderKit;
  eyebrow: string;
  heading: string;
  text?: { path: string; value: string };
  extra?: Record<string, ReactNode>;
  eyebrowClass?: string;
  textClass?: string;
}) {
  const { Text, Elements } = kit;
  return (
    <Elements
      block={block}
      className={`flex max-w-[640px] flex-col gap-3 ${ALIGN_CLASSES[block.align]} ${block.align === "center" ? "mx-auto" : block.align === "right" ? "ml-auto" : ""}`}
      elements={{
        eyebrow: <Text scope={block} path="eyebrow" value={eyebrow} as="p" className={`${EYEBROW_CLASS} ${eyebrowClass}`} placeholder="Eyebrow" maxLength={SHORT_TEXT} />,
        heading: <Text scope={block} path="heading" value={heading} as="h2" className={HEADING_CLASS} placeholder="Section heading" maxLength={SHORT_TEXT} />,
        ...(text && {
          [text.path]: <Text scope={block} path={text.path} value={text.value} as="p" multiline className={`text-[15px] leading-7 ${textClass}`} placeholder="Add a short introduction" maxLength={LONG_TEXT} />,
        }),
        ...extra,
      }}
    />
  );
}

/** Quiet placeholder shown where live content (sermons, events) has not been added yet. */
export function EmptyNote({ children }: { children: ReactNode }) {
  return (
    <p className="mt-8 rounded-(--site-radius) border border-dashed border-(--site-text)/20 px-5 py-8 text-center text-sm text-(--site-text)/60">
      {children}
    </p>
  );
}
