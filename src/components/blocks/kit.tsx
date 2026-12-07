import { createElement, Fragment, type ComponentType, type ReactNode } from "react";
import type { ListPath } from "@/lib/site/edit";
import { elementOrder, type Alignment, type PageBlock, type TextStyles } from "@/lib/site/schema";
import { textStyleCss } from "@/lib/site/theme";

/*
 * Block components render editable pieces through a "kit". The public site uses `staticKit`
 * (plain HTML). The studio passes its own kit, where text is editable in place and element
 * stacks and list items can be reordered. Blocks stay free of hooks, so they also render on the server.
 */

/** What a piece of text belongs to: a block, or the header (id HEADER_ID). Both carry per-text styles. */
export interface TextScope {
  id: string;
  textStyles: TextStyles;
}

export interface TextSlotProps {
  scope: TextScope;
  /** Dotted path into the block's props or the header, e.g. "headline", "schedules.0.time", "brandText". */
  path: string;
  value: string;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  className?: string;
  /** Shown in the studio when the text is empty. */
  placeholder: string;
  multiline?: boolean;
  maxLength: number;
}

export interface ElementsSlotProps {
  block: PageBlock;
  /** Nodes keyed by element id (see BLOCK_ELEMENTS). Missing or null entries are skipped. */
  elements: Record<string, ReactNode>;
  className?: string;
}

export interface ListItemControlsProps {
  block: PageBlock;
  path: ListPath;
  index: number;
  count: number;
}

export interface AddListItemProps {
  block: PageBlock;
  path: ListPath;
  label: string;
}

export interface RenderKit {
  /** True in the studio: render empty and hidden-when-empty pieces so they can be edited. */
  editing: boolean;
  Text: ComponentType<TextSlotProps>;
  Elements: ComponentType<ElementsSlotProps>;
  ListItemControls: ComponentType<ListItemControlsProps>;
  AddListItem: ComponentType<AddListItemProps>;
}

/** Flex alignment and text alignment for a section's intro stack. */
export const ALIGN_CLASSES: Record<Alignment, string> = {
  left: "items-start text-left",
  center: "items-center text-center",
  right: "items-end text-right",
};

export const JUSTIFY_CLASSES: Record<Alignment, string> = {
  left: "justify-start",
  center: "justify-center",
  right: "justify-end",
};

function StaticText({ scope, path, value, as = "span", className, multiline }: TextSlotProps) {
  if (!value.trim()) return null;
  const style = textStyleCss(scope.textStyles[path]);
  // Overrides go on an inner span so a size multiplier is relative to the element's own default size.
  const content = style ? <span style={style}>{value}</span> : value;
  return createElement(as, { className: multiline ? `whitespace-pre-line ${className ?? ""}` : className }, content);
}

function StaticElements({ block, elements, className }: ElementsSlotProps) {
  return (
    <div className={className}>
      {elementOrder(block).map((id) => <Fragment key={id}>{elements[id]}</Fragment>)}
    </div>
  );
}

function Nothing(): ReactNode {
  return null;
}

export const staticKit: RenderKit = {
  editing: false,
  Text: StaticText,
  Elements: StaticElements,
  ListItemControls: Nothing,
  AddListItem: Nothing,
};
