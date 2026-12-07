"use server";

import { refresh, updateTag } from "next/cache";
import { Timestamp } from "firebase-admin/firestore";
import { z } from "zod";
import { auth } from "@/auth";
import { collections } from "@/lib/db/collections";
import { findPrimaryMembership, siteCacheTag } from "@/lib/db/sites";

const nameSchema = z.string().trim().min(2, "Enter your church's name.").max(80, "Keep the name under 80 characters.");

export type SiteSettingsResult = { ok: true; name: string } | { ok: false; error: string };

/** Renames the user's church site. Church admins only. The public site header and footer use this name. */
export async function updateSiteNameAction(name: string): Promise<SiteSettingsResult> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return { ok: false, error: "Your session has ended. Sign in again." };
  const membership = await findPrimaryMembership(userId);
  if (!membership) return { ok: false, error: "Your account isn't linked to a church site." };
  if (membership.role !== "CHURCH_ADMIN") return { ok: false, error: "Only a church admin can change the church name." };

  const parsed = nameSchema.safeParse(name);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the church name." };

  const ref = collections.churchSites().doc(membership.churchSiteId);
  try {
    const site = (await ref.get()).data();
    if (!site) return { ok: false, error: "Your church site couldn't be found." };
    await ref.update({ name: parsed.data, updatedAt: Timestamp.now() });
    updateTag(siteCacheTag(site.slug));
  } catch (error) {
    console.error("Renaming site failed:", error instanceof Error ? error.message : error);
    return { ok: false, error: "The name couldn't be saved. Try again." };
  }
  // The dashboard header shows the name too.
  refresh();
  return { ok: true, name: parsed.data };
}
