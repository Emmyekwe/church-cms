import "server-only";
import { randomBytes } from "node:crypto";
import { Timestamp, type Transaction } from "firebase-admin/firestore";
import { collections, emailIndexId, membershipId } from "@/lib/db/collections";
import { getDb } from "@/lib/firebase";
import type { ChurchTemplate } from "@/types/cms";

export class EmailTakenError extends Error {
  constructor() {
    super("An account with this email address already exists.");
    this.name = "EmailTakenError";
  }
}

export class SlugUnavailableError extends Error {
  constructor() {
    super("No free website address could be reserved for this church name.");
    this.name = "SlugUnavailableError";
  }
}

/** Numbered suffixes tried before falling back to a random one. */
const MAX_NUMBERED_SLUGS = 20;

/**
 * Returns `baseSlug` if free, otherwise the first free `baseSlug-2` … `baseSlug-20`,
 * otherwise a random suffix. Reads happen inside the transaction, so a concurrent
 * sign-up that claims the same slug makes Firestore retry this transaction.
 */
async function reserveSlug(transaction: Transaction, baseSlug: string) {
  const candidates = [baseSlug];
  for (let suffix = 2; suffix <= MAX_NUMBERED_SLUGS; suffix += 1) candidates.push(`${baseSlug}-${suffix}`);

  const snapshots = await transaction.getAll(...candidates.map((slug) => collections.siteSlugs().doc(slug)));
  const free = snapshots.find((snapshot) => !snapshot.exists);
  if (free) return free.id;

  const randomSlug = `${baseSlug}-${randomBytes(3).toString("hex")}`;
  const randomSnapshot = await transaction.get(collections.siteSlugs().doc(randomSlug));
  if (randomSnapshot.exists) throw new SlugUnavailableError();
  return randomSlug;
}

/**
 * Creates the user, their church site, an admin membership, and the starter home page
 * in one transaction. Throws EmailTakenError or SlugUnavailableError on conflicts.
 * Returns the new site's slug.
 */
export async function createAccountWithChurch({
  name,
  email,
  churchName,
  baseSlug,
  passwordHash,
  template,
}: {
  name: string;
  email: string;
  churchName: string;
  baseSlug: string;
  passwordHash: string;
  template: ChurchTemplate;
}) {
  const userRef = collections.users().doc();
  const siteRef = collections.churchSites().doc();
  const emailRef = collections.userEmails().doc(emailIndexId(email));

  return getDb().runTransaction(async (transaction) => {
    // Firestore transactions require every read to happen before any write.
    const emailSnapshot = await transaction.get(emailRef);
    if (emailSnapshot.exists) throw new EmailTakenError();
    const slug = await reserveSlug(transaction, baseSlug);

    const now = Timestamp.now();
    transaction.create(emailRef, { userId: userRef.id });
    transaction.create(userRef, {
      name,
      email,
      passwordHash,
      role: "CHURCH_ADMIN",
      createdAt: now,
      updatedAt: now,
    });
    transaction.create(collections.siteSlugs().doc(slug), { siteId: siteRef.id });
    transaction.create(siteRef, {
      name: churchName,
      slug,
      customDomain: null,
      templateId: template.id,
      themeConfig: template.themeConfig,
      publishedThemeConfig: null,
      isPublished: false,
      payout: null,
      createdAt: now,
      updatedAt: now,
    });
    transaction.create(collections.siteMemberships().doc(membershipId(siteRef.id, userRef.id)), {
      userId: userRef.id,
      churchSiteId: siteRef.id,
      role: "CHURCH_ADMIN",
      createdAt: now,
    });
    transaction.create(collections.pages(siteRef.id).doc("home"), {
      title: "Home",
      slug: "home",
      blocks: template.defaultBlocks,
      publishedBlocks: null,
      isHomePage: true,
      createdAt: now,
      updatedAt: now,
    });

    return slug;
  });
}

/** Looks up a user by email through the unique-email index. */
export async function findUserByEmail(email: string) {
  const index = (await collections.userEmails().doc(emailIndexId(email)).get()).data();
  if (!index) return null;
  const snapshot = await collections.users().doc(index.userId).get();
  const user = snapshot.data();
  return user ? { id: snapshot.id, ...user } : null;
}
