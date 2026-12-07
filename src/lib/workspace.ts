import "server-only";
import { redirect } from "next/navigation";
import { requireAuthenticatedUser } from "@/lib/auth-session";
import { collections } from "@/lib/db/collections";
import { findPrimaryMembership } from "@/lib/db/sites";
import type { MembershipRole, UserRole } from "@/types/roles";
import type { DashboardWorkspace } from "@/types/workspace";

const ROLE_LABELS: Record<MembershipRole | UserRole, string> = {
  PLATFORM_ADMIN: "Platform admin",
  CHURCH_ADMIN: "Church admin",
  EDITOR: "Editor",
};

function toInitials(name: string) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
  return initials || "?";
}

/**
 * Loads the signed-in user and the church site they belong to (their earliest membership).
 * Redirects to sign-in when there is no session or the account no longer exists.
 */
export async function getDashboardWorkspace(): Promise<DashboardWorkspace> {
  const sessionUser = await requireAuthenticatedUser();

  const [userSnapshot, membership] = await Promise.all([
    collections.users().doc(sessionUser.id).get(),
    findPrimaryMembership(sessionUser.id),
  ]);

  const user = userSnapshot.data();
  if (!user) redirect("/sign-in");

  const site = membership
    ? (await collections.churchSites().doc(membership.churchSiteId).get()).data()
    : undefined;

  const userName = user.name?.trim() || user.email;

  return {
    userName,
    userInitials: toInitials(userName),
    roleLabel: ROLE_LABELS[membership?.role ?? user.role],
    church: site ? { name: site.name, slug: site.slug } : null,
  };
}
