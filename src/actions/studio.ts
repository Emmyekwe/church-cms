"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { auth } from "@/auth";
import { getMembership, publishSite, saveSiteDraft, siteCacheTag } from "@/lib/db/sites";
import { pageBlocksSchema, themeConfigSchema } from "@/lib/site/schema";

const studioDesignSchema = z.object({
  siteId: z.string().min(1).max(128),
  theme: themeConfigSchema,
  blocks: pageBlocksSchema,
});

export type StudioDesignInput = z.input<typeof studioDesignSchema>;

export type StudioActionResult =
  | { ok: true; savedAt: string }
  | { ok: false; error: string };

/** Validates input and confirms the signed-in user is a member of the site. */
async function authorize(input: StudioDesignInput) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return { ok: false as const, error: "Your session has ended. Sign in again to save." };

  const parsed = studioDesignSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Some of the page content is invalid." };
  }

  const membership = await getMembership(parsed.data.siteId, userId);
  if (!membership) return { ok: false as const, error: "You don't have access to this site." };

  return { ok: true as const, data: parsed.data };
}

/** Saves the studio's theme and home page blocks as a draft. The public site is unchanged. */
export async function saveDraftAction(input: StudioDesignInput): Promise<StudioActionResult> {
  const access = await authorize(input);
  if (!access.ok) return access;

  try {
    const savedAt = await saveSiteDraft(access.data.siteId, access.data.theme, access.data.blocks);
    return { ok: true, savedAt: savedAt.toISOString() };
  } catch (error) {
    console.error("Saving studio draft failed:", error instanceof Error ? error.message : error);
    return { ok: false, error: "The draft could not be saved. Try again." };
  }
}

/** Saves the draft and makes it the live version of the public site. */
export async function publishAction(input: StudioDesignInput): Promise<StudioActionResult> {
  const access = await authorize(input);
  if (!access.ok) return access;

  try {
    const { slug, publishedAt } = await publishSite(access.data.siteId, access.data.theme, access.data.blocks);
    updateTag(siteCacheTag(slug));
    return { ok: true, savedAt: publishedAt.toISOString() };
  } catch (error) {
    console.error("Publishing site failed:", error instanceof Error ? error.message : error);
    return { ok: false, error: "The site could not be published. Try again." };
  }
}
