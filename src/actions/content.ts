"use server";

import { refresh, updateTag } from "next/cache";
import { z } from "zod";
import { auth } from "@/auth";
import { collections } from "@/lib/db/collections";
import { deleteEvent, deleteSermon, saveEvent, saveSermon } from "@/lib/db/content";
import { findPrimaryMembership, siteCacheTag } from "@/lib/db/sites";

export type ContentActionResult = { ok: true } | { ok: false; error: string };

const optional = (max: number) =>
  z.string().trim().max(max).transform((value) => value || null);

const docId = z.string().regex(/^[A-Za-z0-9]{1,128}$/);
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date.").refine((value) => !Number.isNaN(Date.parse(`${value}T00:00:00Z`)), "Choose a valid date.");

const sermonSchema = z.object({
  id: docId.nullable(),
  title: z.string().trim().min(1, "Add a title.").max(120, "Keep the title under 120 characters."),
  speaker: z.string().trim().min(1, "Add the speaker's name.").max(80),
  series: optional(80),
  date: day,
  videoUrl: optional(300).refine((value) => value === null || /^https:\/\/\S+$/i.test(value), "Video links must start with https://"),
  notes: optional(2000),
});

const eventSchema = z.object({
  id: docId.nullable(),
  title: z.string().trim().min(1, "Add a title.").max(120, "Keep the title under 120 characters."),
  description: optional(1000),
  date: day,
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Choose a start time."),
  location: optional(120),
  category: z.string().trim().max(40).transform((value) => value || "General"),
});

export type SermonFormInput = z.input<typeof sermonSchema>;
export type EventFormInput = z.input<typeof eventSchema>;

/** Any member of the site may manage its sermons and events. Returns the site to write to. */
async function currentSite() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return { ok: false as const, error: "Your session has ended. Sign in again." };
  const membership = await findPrimaryMembership(userId);
  if (!membership) return { ok: false as const, error: "Your account isn't linked to a church site." };
  const site = (await collections.churchSites().doc(membership.churchSiteId).get()).data();
  if (!site) return { ok: false as const, error: "Your church site couldn't be found." };
  return { ok: true as const, siteId: membership.churchSiteId, slug: site.slug };
}

async function run(write: (siteId: string) => Promise<boolean | void>, failure: string): Promise<ContentActionResult> {
  const access = await currentSite();
  if (!access.ok) return access;
  try {
    if ((await write(access.siteId)) === false) return { ok: false, error: "This item was deleted. Refresh the page." };
  } catch (error) {
    console.error(failure, error instanceof Error ? error.message : error);
    return { ok: false, error: `${failure} Try again.` };
  }
  // Sermon and event sections on the public site show this content.
  updateTag(siteCacheTag(access.slug));
  // Re-render the dashboard list the user is looking at.
  refresh();
  return { ok: true };
}

export async function saveSermonAction(input: SermonFormInput): Promise<ContentActionResult> {
  const parsed = sermonSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the sermon details." };
  const { id, ...fields } = parsed.data;
  return run((siteId) => saveSermon(siteId, id, fields), "The sermon couldn't be saved.");
}

export async function deleteSermonAction(id: string): Promise<ContentActionResult> {
  const parsed = docId.safeParse(id);
  if (!parsed.success) return { ok: false, error: "That sermon couldn't be found." };
  return run((siteId) => deleteSermon(siteId, parsed.data), "The sermon couldn't be deleted.");
}

export async function saveEventAction(input: EventFormInput): Promise<ContentActionResult> {
  const parsed = eventSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the event details." };
  const { id, ...fields } = parsed.data;
  return run((siteId) => saveEvent(siteId, id, fields), "The event couldn't be saved.");
}

export async function deleteEventAction(id: string): Promise<ContentActionResult> {
  const parsed = docId.safeParse(id);
  if (!parsed.success) return { ok: false, error: "That event couldn't be found." };
  return run((siteId) => deleteEvent(siteId, parsed.data), "The event couldn't be deleted.");
}
