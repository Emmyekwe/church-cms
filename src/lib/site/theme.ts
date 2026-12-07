import type { CSSProperties } from "react";
import { safeHref, type BlockType, type FontId, type FontPairing, type NavItem, type PageBlock, type TextStyle, type ThemeConfig } from "@/lib/site/schema";

type CssVariables = CSSProperties & Record<`--${string}`, string>;

export const FONTS: Record<FontId, { label: string; category: "Serif" | "Sans serif"; stack: string }> = {
  lora: { label: "Lora", category: "Serif", stack: "var(--font-lora), Georgia, serif" },
  playfair: { label: "Playfair Display", category: "Serif", stack: "var(--site-font-playfair), Georgia, serif" },
  fraunces: { label: "Fraunces", category: "Serif", stack: "var(--site-font-fraunces), Georgia, serif" },
  garamond: { label: "EB Garamond", category: "Serif", stack: "var(--site-font-garamond), Georgia, serif" },
  cormorant: { label: "Cormorant Garamond", category: "Serif", stack: "var(--site-font-cormorant), Georgia, serif" },
  baskerville: { label: "Libre Baskerville", category: "Serif", stack: "var(--site-font-baskerville), Georgia, serif" },
  "source-serif": { label: "Source Serif", category: "Serif", stack: "var(--site-font-source-serif), Georgia, serif" },
  merriweather: { label: "Merriweather", category: "Serif", stack: "var(--site-font-merriweather), Georgia, serif" },
  jakarta: { label: "Plus Jakarta Sans", category: "Sans serif", stack: "var(--font-jakarta), Arial, sans-serif" },
  inter: { label: "Inter", category: "Sans serif", stack: "var(--site-font-inter), Arial, sans-serif" },
  "dm-sans": { label: "DM Sans", category: "Sans serif", stack: "var(--site-font-dm-sans), Arial, sans-serif" },
  montserrat: { label: "Montserrat", category: "Sans serif", stack: "var(--site-font-montserrat), Arial, sans-serif" },
  nunito: { label: "Nunito", category: "Sans serif", stack: "var(--site-font-nunito), Arial, sans-serif" },
  outfit: { label: "Outfit", category: "Sans serif", stack: "var(--site-font-outfit), Arial, sans-serif" },
};

/** Heading and body fonts of each preset pairing. */
export const PAIRING_FONTS: Record<FontPairing, { heading: FontId; body: FontId }> = {
  "editorial-serif": { heading: "lora", body: "jakarta" },
  "modern-sans": { heading: "jakarta", body: "jakarta" },
  "warm-humanist": { heading: "lora", body: "lora" },
};

/** The heading and body fonts in effect: explicit choices win over the pairing preset. */
export function resolvedFonts(theme: ThemeConfig) {
  const preset = PAIRING_FONTS[theme.fontPairing];
  return { heading: theme.headingFont ?? preset.heading, body: theme.bodyFont ?? preset.body };
}

/** Inline style for a text's overrides, or undefined when it has none. */
export function textStyleCss(style: TextStyle | undefined): CSSProperties | undefined {
  if (!style || (style.font === null && style.size === null && style.color === null)) return undefined;
  return {
    fontFamily: style.font ? FONTS[style.font].stack : undefined,
    fontSize: style.size ? `${style.size}em` : undefined,
    color: style.color ?? undefined,
  };
}

export const FONT_PAIRING_LABELS: Record<FontPairing, string> = {
  "editorial-serif": "Editorial serif",
  "modern-sans": "Modern sans",
  "warm-humanist": "Warm humanist",
};

const RADIUS: Record<ThemeConfig["borderRadius"], string> = { none: "0px", md: "8px", xl: "18px" };

/** Relative luminance of a #RRGGBB color (WCAG definition). */
function luminance(hex: string) {
  const channels = [1, 3, 5].map((start) => {
    const value = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

/** Near-white or near-black, whichever reads better on the given background. */
export function readableOn(hex: string) {
  const light = "#FFFCF7";
  const dark = "#1C130C";
  const background = luminance(hex);
  const contrastLight = (luminance(light) + 0.05) / (background + 0.05);
  const contrastDark = (background + 0.05) / (luminance(dark) + 0.05);
  return contrastLight >= contrastDark ? light : dark;
}

/** CSS custom properties consumed by the block components (`var(--site-*)`). */
export function themeStyle(theme: ThemeConfig): CssVariables {
  const fonts = resolvedFonts(theme);
  return {
    "--site-primary": theme.primaryColor,
    "--site-on-primary": readableOn(theme.primaryColor),
    "--site-accent": theme.accentColor,
    "--site-on-accent": readableOn(theme.accentColor),
    "--site-bg": theme.backgroundColor,
    "--site-surface": theme.surfaceColor,
    "--site-text": theme.textColor,
    "--site-radius": RADIUS[theme.borderRadius],
    "--site-heading": FONTS[fonts.heading].stack,
    "--site-body": FONTS[fonts.body].stack,
  };
}

const ANCHORS: Record<BlockType, string> = {
  HeroBanner: "welcome",
  ServiceTimes: "visit",
  SermonShowcase: "sermons",
  UpcomingEvents: "events",
  MinistriesGrid: "ministries",
  GivingSection: "give",
};

const NAV_LABELS: Partial<Record<BlockType, string>> = {
  ServiceTimes: "Visit",
  MinistriesGrid: "Ministries",
  SermonShowcase: "Sermons",
  UpcomingEvents: "Events",
  GivingSection: "Give",
};

/** Anchor id for each visible block: the first block of a type gets the type's anchor. */
export function blockAnchors(blocks: PageBlock[]) {
  const used = new Set<string>();
  const anchors = new Map<string, string>();
  for (const block of blocks) {
    const anchor = ANCHORS[block.type];
    if (!block.visible || used.has(anchor)) continue;
    used.add(anchor);
    anchors.set(block.id, anchor);
  }
  return anchors;
}

/** Header links: the custom menu if one is set, otherwise one link per visible section, in page order. */
export function navItems(theme: ThemeConfig, blocks: PageBlock[]): NavItem[] {
  const custom = theme.header.navigation;
  if (custom) return custom.map((item) => ({ ...item, href: safeHref(item.href) }));
  return automaticNavItems(blocks);
}

/** One menu link per visible section that has a nav label. Also the starting point when customizing the menu. */
export function automaticNavItems(blocks: PageBlock[]): NavItem[] {
  const anchors = blockAnchors(blocks);
  return blocks.flatMap((block) => {
    const anchor = anchors.get(block.id);
    const label = NAV_LABELS[block.type];
    return anchor && label ? [{ id: anchor, href: `#${anchor}`, label }] : [];
  });
}
