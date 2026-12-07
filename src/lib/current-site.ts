import "server-only";
import { requireAuthenticatedUser } from "@/lib/auth-session";
import { findPrimaryMembership } from "@/lib/db/sites";

/** The signed-in user's church site, or null when their account isn't linked to one. Redirects when signed out. */
export async function getCurrentSiteAccess() {
  const user = await requireAuthenticatedUser();
  const membership = await findPrimaryMembership(user.id);
  return membership ? { siteId: membership.churchSiteId, role: membership.role } : null;
}
