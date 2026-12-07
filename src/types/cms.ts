import type { PageBlock, PageBlockInput, ThemeConfig, ThemeConfigInput } from "@/lib/site/schema";

export type { BlockType, FontPairing, PageBlock, ThemeConfig } from "@/lib/site/schema";

export interface ChurchTemplate {
  id: string;
  name: string;
  category: "Traditional" | "Modern" | "Family & Community";
  description: string;
  previewTagline: string;
  themeConfig: ThemeConfig;
  defaultBlocks: PageBlock[];
}

/** A template as written in presets.ts: block props and layout may be omitted and take their defaults. */
export type ChurchTemplateInput = Omit<ChurchTemplate, "defaultBlocks" | "themeConfig"> & { themeConfig: ThemeConfigInput; defaultBlocks: PageBlockInput[] };
