# ChurchFlow Data Model (Cloud Firestore)

ChurchFlow stores its data in Cloud Firestore. Only the server accesses it, through the Firebase Admin SDK. `firestore.rules` denies all direct client access.

The source of truth is [`src/lib/db/collections.ts`](../src/lib/db/collections.ts). Every collection has a Zod schema there, and documents are validated as they are read. Update this file and that module together.

## Collections

| Path | Document id | Purpose |
| --- | --- | --- |
| `users/{userId}` | auto | Account: `name`, `email` (lowercased), `passwordHash` (bcrypt), `role`, timestamps |
| `userEmails/{emailHash}` | SHA-256 of the lowercased email | Unique-email index: `{ userId }` |
| `churchSites/{siteId}` | auto | Site: `name`, `slug`, `customDomain`, `templateId`, `themeConfig`, `publishedThemeConfig`, `isPublished`, `payout` (Paystack subaccount code, bank code and name, account name, last 4 digits, `updatedAt`; `null` until set up), timestamps |
| `siteSlugs/{slug}` | the slug | Unique-slug index: `{ siteId }` |
| `siteMemberships/{siteId}_{userId}` | composite | A user's role on a site: `userId`, `churchSiteId`, `role`, `createdAt` |
| `churchSites/{siteId}/pages/{pageSlug}` | the page slug | Page: `title`, `slug`, `blocks`, `publishedBlocks`, `isHomePage`, timestamps |
| `churchSites/{siteId}/sermons/{sermonId}` | auto | Sermon: `title`, `speaker`, `series`, `date`, media URLs, `notes`, timestamps |
| `churchSites/{siteId}/events/{eventId}` | auto | Event: `title`, `description`, `startDate`, `endDate`, `location`, `category`, `recurrenceRule`, timestamps |
| `churchSites/{siteId}/mediaAssets/{assetId}` | auto | Media: `url`, `fileName`, `type`, `createdAt` |
| `churchSites/{siteId}/donations/{reference}` | Paystack reference (`cf-` + 24 hex) | Gift: `fundId`, `fundLabel`, `amountKobo`, `currency` (`NGN`), `email`, `name`, `status` (`pending`, `success`, `failed`, `abandoned`), `channel`, `feesKobo`, `paidAt`, timestamps |
| `churchSites/{siteId}/givingMonths/{YYYY-MM}` | month in Africa/Lagos time | Running totals of successful gifts: `totalKobo`, `count`, `byFund` (kobo keyed by fund label), `updatedAt`. Updated in the same transaction that marks a gift successful, so each gift counts once. |

The `themeConfig` and `blocks` shapes, including the typed `props` of each block type, are defined in [`src/lib/site/schema.ts`](../src/lib/site/schema.ts). That module is shared with the studio and the server actions. Every block prop has a default, so adding a prop does not break existing documents. The `*` and `published*` fields hold the draft and the live version: the studio saves to `themeConfig`/`blocks`, and publishing copies them to `publishedThemeConfig`/`publishedBlocks`.

Roles: `users.role` is `PLATFORM_ADMIN`, `CHURCH_ADMIN`, or `EDITOR`; `siteMemberships.role` is `CHURCH_ADMIN` or `EDITOR`. Timestamps are Firestore `Timestamp` values. Optional fields are stored as `null`, never omitted.

## Uniqueness

Firestore has no unique constraints. ChurchFlow enforces them with index documents written by `transaction.create`, which fails if the document already exists:

- **Email:** `userEmails/{sha256(email)}`. Hashing keeps characters Firestore forbids in ids out of the id.
- **Site slug:** `siteSlugs/{slug}`.
- **Membership:** the `{siteId}_{userId}` document id.
- **Page slug per site:** the page document id is its slug.

Any code that changes a user's email or a site's slug must update the index document in the same transaction.

## Tenant data

Content that belongs to a site (pages, sermons, events, media) lives in that site's subcollections. Deleting a site does **not** delete its subcollections automatically, unlike the old cascading deletes. Use `getDb().recursiveDelete(siteRef)` and remove the site's `siteSlugs` and `siteMemberships` documents.

Every server action that touches tenant data must first confirm that the signed-in user has a `siteMemberships` document for that site.

## Indexes

Current queries use only single-field equality, which Firestore indexes automatically, so no `firestore.indexes.json` is needed yet. The membership lookup sorts in memory. Giving queries order by one field (`donations.createdAt`, `givingMonths.month`) and filter status in memory, so they need no composite index either. If you add a query that filters on one field and orders by another, Firestore returns an error with a link that creates the required composite index.
