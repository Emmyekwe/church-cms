import type { ReactNode } from "react";
import type { PageBlock } from "@/lib/site/schema";
import { blockAnchors, navItems, themeStyle } from "@/lib/site/theme";
import type { SiteContent, SiteDesign } from "@/types/site";
import { staticKit, type RenderKit } from "@/components/blocks/kit";
import { GivingSection } from "@/components/blocks/giving-section";
import { HeroBanner } from "@/components/blocks/hero-banner";
import { MinistriesGrid } from "@/components/blocks/ministries-grid";
import { SermonShowcase } from "@/components/blocks/sermon-showcase";
import { ServiceTimes } from "@/components/blocks/service-times";
import { SiteFooter, SiteHeader } from "@/components/blocks/site-chrome";
import { SITE_FONT_CLASSES } from "@/components/blocks/site-fonts";
import { UpcomingEvents } from "@/components/blocks/upcoming-events";

interface SiteRendererProps {
  name: string;
  design: SiteDesign;
  content: SiteContent;
  /** The studio wraps each block to make it selectable. Hidden blocks are passed too, so it can show them dimmed. */
  wrapBlock?: (block: PageBlock, rendered: ReactNode) => ReactNode;
  /** The studio wraps the header to make it selectable. */
  wrapHeader?: (rendered: ReactNode) => ReactNode;
  /** How editable pieces render. Defaults to plain HTML. */
  kit?: RenderKit;
}

function renderBlock(block: PageBlock, anchor: string | undefined, content: SiteContent, underHeader: boolean, kit: RenderKit) {
  switch (block.type) {
    case "HeroBanner": return <HeroBanner block={block} id={anchor} underHeader={underHeader} kit={kit} />;
    case "ServiceTimes": return <ServiceTimes block={block} id={anchor} kit={kit} />;
    case "SermonShowcase": return <SermonShowcase block={block} id={anchor} sermons={content.sermons} kit={kit} />;
    case "UpcomingEvents": return <UpcomingEvents block={block} id={anchor} events={content.events} kit={kit} />;
    case "MinistriesGrid": return <MinistriesGrid block={block} id={anchor} kit={kit} />;
    case "GivingSection": return <GivingSection block={block} id={anchor} kit={kit} giving={content.giving} />;
  }
}

/** Renders a church home page from its theme and blocks. Shared by the public site and the studio preview. */
export function SiteRenderer({ name, design, content, wrapBlock, wrapHeader, kit = staticKit }: SiteRendererProps) {
  const { theme, blocks } = design;
  const visible = blocks.filter((block) => block.visible);
  const anchors = blockAnchors(blocks);
  // A transparent header only works over a hero; otherwise fall back to a solid one.
  const overlay = theme.headerStyle === "transparent" && visible[0]?.type === "HeroBanner";
  const firstServiceTimes = visible.find((block) => block.type === "ServiceTimes");
  const location = firstServiceTimes ? [firstServiceTimes.props.campusName, firstServiceTimes.props.address].filter(Boolean).join(" · ") : "";
  const shown = wrapBlock ? blocks : visible;
  const header = <SiteHeader name={name} header={theme.header} style={theme.headerStyle} nav={navItems(theme, blocks)} overlay={overlay} kit={kit} />;

  return (
    <div className={`site-root @container relative ${SITE_FONT_CLASSES}`} style={themeStyle(theme)}>
      {wrapHeader ? wrapHeader(header) : header}
      {shown.map((block) => {
        const rendered = renderBlock(block, anchors.get(block.id), content, overlay && block.id === visible[0]?.id, kit);
        return <div key={block.id}>{wrapBlock ? wrapBlock(block, rendered) : rendered}</div>;
      })}
      {visible.length === 0 && (
        <p className="px-5 py-24 text-center text-sm text-(--site-text)/60">This page has no visible sections yet.</p>
      )}
      <SiteFooter name={name} location={location} />
    </div>
  );
}
