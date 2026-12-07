# ChurchFlow API Reference

This document describes the HTTP route handlers and application Server Actions currently implemented in ChurchFlow CMS. Update it in the same change whenever an API surface is added, changed, or removed.

## Conventions

- Unless noted otherwise, paths are relative to the application origin, such as `http://localhost:3000`.
- JSON examples use `Content-Type: application/json`.
- Auth.js manages its own request formats, CSRF protection, session cookies, and response shapes. Use ChurchFlow's sign-in and sign-up pages rather than depending on Auth.js internal endpoints as a custom REST contract.
- Server Actions below are internal Next.js form actions, not stable public HTTP endpoints. Their transport is managed by Next.js.
- There are currently no REST CRUD endpoints for church sites, pages, sermons, events, or media.
- Online giving uses Paystack. The server needs `PAYSTACK_SECRET_KEY`; optional `PAYSTACK_PLATFORM_PERCENTAGE` (the platform's share of each gift, default 0) and `APP_URL` (public origin for Paystack's redirect back; set it in production).

## HTTP endpoints

### Database health

Checks Firestore connectivity and credentials by reading one document. This endpoint does not require authentication.

| Method | Path | Success | Failure |
| --- | --- | --- | --- |
| `GET` | `/api/health/database` | `200 OK` | `503 Service Unavailable` |

Successful response:

```json
{
  "status": "ok",
  "database": "connected"
}
```

Unavailable database response:

```json
{
  "status": "error",
  "database": "unavailable"
}
```

The failure details are written to the server log; the response intentionally does not expose connection details.

### Paystack webhook

| Method | Path | Authentication |
| --- | --- | --- |
| `POST` | `/api/paystack/webhook` | Paystack signature |

Set this URL (`https://<your domain>/api/paystack/webhook`) in the Paystack dashboard under Settings > API Keys & Webhooks. Requests must carry an `x-paystack-signature` header equal to the HMAC-SHA512 of the raw body keyed with `PAYSTACK_SECRET_KEY`; otherwise the response is `401`.

Only `charge.success` events whose `data.reference` matches `cf-` + 24 hex characters and whose `data.metadata.site_id` is set are handled. The handler calls `settleDonation(siteId, reference)`, which re-checks the payment with Paystack's Verify Transaction API and confirms the amount and currency match the recorded gift. On first success it marks `churchSites/{siteId}/donations/{reference}` as `success` and adds the gift to `givingMonths/{YYYY-MM}` in the same transaction, so repeated or replayed events change nothing.

Responses: `200` for handled, ignored or unknown events (so Paystack stops retrying), `401` for a bad signature, `400` for invalid JSON, `500` when confirming fails (Paystack retries later).

### Giving export

| Method | Path | Authentication |
| --- | --- | --- |
| `GET` | `/api/giving/export` | Signed-in session |

Downloads a CSV (UTF-8 with BOM) of the successful gifts of the user's primary church site, newest first, up to 5,000. Columns: date (Africa/Lagos), fund, amount (NGN), name, email, channel, reference. Cells starting with `=`, `+`, `-` or `@` are prefixed with `'` so spreadsheets don't run them as formulas. `401` when signed out, `403` without a church site.

### Auth.js

| Methods | Path | Authentication |
| --- | --- | --- |
| `GET`, `POST` | `/api/auth/[...nextauth]` | Managed by Auth.js |

This route delegates to Auth.js and enables its built-in credentials sign-in, callback, session, CSRF, provider, and sign-out handlers. The configured sign-in page is `/sign-in`; successful sign-in redirects to `/dashboard`. Sessions use JWTs.

Auth.js endpoint payloads and responses are library-managed and are not a separate ChurchFlow REST contract. Prefer the sign-in/sign-up forms documented below.

## Internal Server Actions

These actions are bound to ChurchFlow forms. Their input is submitted as `FormData`; they should not be called by external clients.

### `signInAction`

**Form fields**

| Field | Validation |
| --- | --- |
| `email` | Required valid email, maximum 254 characters; trimmed and lowercased |
| `password` | Required, at most 72 UTF-8 bytes (also limited to 72 characters by form validation) |

On valid credentials, establishes an Auth.js session and redirects to `/dashboard`. Invalid form data or credentials return an action state containing an `error` message. Unexpected authentication or infrastructure failures are rethrown for normal Next.js error handling.

### `signUpAction`

**Form fields**

| Field | Validation |
| --- | --- |
| `name` | Required, 2–80 characters |
| `churchName` | Required, 2–100 characters |
| `email` | Required valid email, maximum 254 characters; trimmed and lowercased |
| `password` | At least 12 characters and no more than 72 UTF-8 bytes |
| `confirmPassword` | Must match `password` |
| `templateId` | Optional. One of `grace-cathedral`, `citylight-fellowship`, `harvest-community`; anything else falls back to `grace-cathedral` |

On success, creates the user, church site, admin membership, and a home page populated with the chosen template's theme and starter blocks in one Firestore transaction. It then establishes an Auth.js session and redirects to `/dashboard`.

The site slug is derived from `churchName` (lowercased, diacritics removed, non-alphanumerics collapsed to `-`, at most 48 characters). If that slug is taken, the first free `-2`, `-3`, … suffix is used; for example, a second "Grace Church" receives `grace-church-2`. If all of `-2` to `-20` are taken, a random six-character suffix is used. Slug and email uniqueness are enforced by index documents (`siteSlugs/{slug}`, `userEmails/{hash}`) written in the same transaction; if a concurrent registration claims the same slug, Firestore retries the transaction.

Validation errors return an action state containing an `error` message. An email address that is already registered returns an `error` suggesting the user sign in. If no free slug can be reserved, the action returns an `error` asking the user to try again. If the account is created but credentials sign-in cannot be completed, the action reports that the user should sign in. Unexpected database or authentication failures are rethrown.

Registration requires Firebase Admin credentials (or `FIRESTORE_EMULATOR_HOST`) to be configured; see the README.

### `signOutAction`

Takes no fields. Clears the Auth.js session and redirects to `/sign-in`.

### `saveDraftAction` and `publishAction`

Defined in `src/actions/studio.ts` and called by the website studio (`/dashboard/studio`). Both take the same input and return the same result. They are internal Server Actions, not a stable HTTP API.

**Access:** a signed-in user with a `siteMemberships/{siteId}_{userId}` document for the site. Any member role (`CHURCH_ADMIN` or `EDITOR`) may save and publish.

**Input** (`StudioDesignInput`), validated with Zod against `src/lib/site/schema.ts`:

```ts
{
  siteId: string;          // churchSites document id
  theme: ThemeConfig;      // colors #RRGGBB; fonts, header (logo, menu, button) and text styles; see below
  blocks: PageBlock[];     // up to 30; a discriminated union on `type`, with typed `props` per block type
}
```

`theme` also carries `headingFont` / `bodyFont` (a font id from `FONT_IDS`, or `null` to use the `fontPairing` preset) and `header`:

- `logo`: a PNG, WebP or JPEG **data URL**, at most 200,000 characters, or `null`. The studio resizes uploads in the browser before saving.
- `logoSize` (`sm`, `md` or `lg`), `showName`, and `brandText` (empty means the church name).
- `navigation`: up to 8 `{ id, label, href }` links, or `null` for an automatic menu built from the page sections.
- `ctaLabel` / `ctaHref`: an optional header button.
- `textStyles`: per-text overrides, keyed by path (for example `brandText` or `navigation.0.label`).

Blocks have the same `textStyles` field, keyed by props path (for example `headline` or `schedules.0.time`). Each entry is `{ font: FontId | null, size: number | null, color: "#RRGGBB" | null }`, where `size` is a multiplier from 0.5 to 3 of the element's default size. Every new field has a default, so older documents still parse.

Each block also has `align` (`left`, `center` or `right`; default `left`) and `order`, the ids of its reorderable elements (see `BLOCK_ELEMENTS`; unknown ids are ignored, and missing ones are appended in their default order). Missing block props and layout fields are filled with their defaults. Text props are limited to 160 characters (600 for descriptions). The Giving section also has `mode` (`link`, the default for older documents, or `paystack`; sections added in the studio start as `paystack`), `funds` (1 to 8 `{ id, label }`, ids `[a-z0-9-]`), `amounts` (up to 6 suggested whole-naira amounts, each at least 100) and `minAmount` (default 100). Link props (`primaryCtaHref`, `secondaryCtaHref`, `givingUrl`) accept any string, but the renderer only outputs `#…`, `/…`, `http(s)://`, `mailto:` and `tel:` links; anything else becomes `#`.

**Result:**

```ts
{ ok: true; savedAt: string }    // ISO timestamp of the write
{ ok: false; error: string }     // message safe to show to the user
```

**Side effects:**

- `saveDraftAction` writes `churchSites/{siteId}.themeConfig` and `churchSites/{siteId}/pages/home.blocks` in one batch, and updates `updatedAt` on both. The public site does not change.
- `publishAction` does the same writes and also sets `publishedThemeConfig`, `publishedBlocks` and `isPublished: true` in one transaction. It then calls `updateTag("site:{slug}")`, so the next request to `/site/{slug}` shows the new version.

**Errors:** an expired session, invalid input (the first Zod issue is returned), no membership of the site, or a Firestore failure (logged on the server, generic message returned).

### `startGiftAction`

Defined in `src/actions/giving.ts` and called by the giving form on a public church site. No sign-in is needed.

**Input** (`GiftInput`): `{ slug, fundId, amount, email, name }`. `amount` is whole naira (1 to 10,000,000); `name` is optional (empty becomes `null`).

**Checks:** the site must be published and have a payout account, `PAYSTACK_SECRET_KEY` must be set, and `fundId` must belong to a visible, published Giving section in `paystack` mode. `amount` must be at least that section's `minAmount`. The browser's copy of the section is never trusted.

**Side effects:** creates `churchSites/{siteId}/donations/{reference}` with status `pending`, then calls Paystack's Initialize Transaction with the amount in kobo, the church's `subaccount`, `bearer: "subaccount"` (the church pays Paystack's fee) and `metadata.site_id`. The callback URL is `{APP_URL or request origin}/site/{slug}/give/thanks`. If Paystack fails, the gift is marked `failed`.

**Result:** `{ ok: true; checkoutUrl: string }` (the browser goes there) or `{ ok: false; error: string }`.

### `lookupAccountAction` and `savePayoutAction`

Defined in `src/actions/payouts.ts` and used by the Payouts card on `/dashboard/settings`.

**Access:** a `CHURCH_ADMIN` of the user's primary church site. Editors can see the payout account but not change it.

**Input** (`PayoutAccountInput`): `{ bankCode, accountNumber }`. `bankCode` must be in Paystack's list of Nigerian banks; `accountNumber` is 10 digits.

- `lookupAccountAction` returns `{ ok: true; accountName }` from Paystack's Resolve Account Number, so the admin can confirm the account before saving.
- `savePayoutAction` resolves the account again, then creates a Paystack subaccount for the church (or updates the existing one) with `percentage_charge` from `PAYSTACK_PLATFORM_PERCENTAGE` (default 0). It saves `churchSites/{siteId}.payout` (subaccount code, bank, account name, last four digits only) and calls `updateTag("site:{slug}")` so the public giving form appears. It returns `{ ok: true; bankName; accountName; accountNumberLast4 }`.

Errors are `{ ok: false; error }` with a message safe to show; Paystack details are logged on the server.

### `saveSermonAction`, `deleteSermonAction`, `saveEventAction` and `deleteEventAction`

Defined in `src/actions/content.ts` and used by `/dashboard/sermons` and `/dashboard/events`.

**Access:** any member (`CHURCH_ADMIN` or `EDITOR`) of the user's primary church site. Writes go only to that site's `sermons` and `events` subcollections.

**Input:**

- `saveSermonAction(SermonFormInput)`: `{ id: string | null; title; speaker; series; date; videoUrl; notes }`. `id` null creates a sermon; otherwise it updates that sermon. `title` 1–120 characters, `speaker` 1–80, `series` up to 80, `date` as `YYYY-MM-DD`, `videoUrl` empty or an `https://` link up to 300 characters, `notes` up to 2,000 (not shown on the website). Empty optional fields are stored as `null`.
- `saveEventAction(EventFormInput)`: `{ id: string | null; title; date; time; location; category; description }`. `date` as `YYYY-MM-DD`, `time` as 24-hour `HH:MM`, `location` up to 120, `category` up to 40 (empty becomes "General"), `description` up to 1,000.
- `deleteSermonAction(id)` and `deleteEventAction(id)` take a Firestore document id.

Dates and times are stored as wall-clock values in UTC (a 6:30 PM event is saved as 18:30Z), and the dashboard and public site format them in UTC, so the church's local time shows as entered. See `src/lib/db/content.ts`.

**Output:** `{ ok: true }` or `{ ok: false; error }` with a message safe to show. Updating a sermon or event that was deleted returns "This item was deleted. Refresh the page."

**Side effects:** calls `updateTag("site:{slug}")` so the public site's sermon and event sections update immediately, and `refresh()` so the dashboard list re-renders.

### `updateSiteNameAction`

Defined in `src/actions/site.ts` and used by the Site information card on `/dashboard/settings`.

**Access:** a `CHURCH_ADMIN` of the user's primary church site.

**Input:** the new name, trimmed, 2–80 characters.

**Output:** `{ ok: true; name }` or `{ ok: false; error }`.

**Side effects:** updates `churchSites/{siteId}.name` (used in the public site's header and footer), calls `updateTag("site:{slug}")`, and `refresh()` so the dashboard header shows the new name. The site's address (`slug`) can't be changed yet.

## Public pages

### `GET /site/{slug}`

Renders the published home page of a church site. It reads `siteSlugs/{slug}`, then `publishedThemeConfig` and `pages/home.publishedBlocks`, plus the six latest sermons and the next six events. A sermon with a `videoUrl` links its tile to the video. The result is cached per slug with the tag `site:{slug}` for up to an hour, and invalidated immediately on publish. An unknown slug, or a site that has never been published, renders the 404 page. A Giving section in `paystack` mode shows its form only when the site has a payout account and the server has a Paystack key.

### `GET /site/{slug}/give/thanks`

Where Paystack sends a donor after checkout, with `?reference=…` (or `trxref`). It confirms the gift with `settleDonation` (in case the webhook hasn't arrived) and shows whether it was received, is still pending, failed, or wasn't found. Not cached; marked `noindex`.

## Authentication and authorization

- Dashboard routes require a valid authenticated session and send signed-out visitors to `/sign-in`.
- Auth.js credentials are verified against the stored password hash.
- Tenant ownership and membership authorization must be checked in every tenant-scoped mutation; the studio actions do this with `getMembership(siteId, userId)` from `src/lib/db/sites.ts`. A valid session alone does not grant access to every church site.

## Adding or changing an API

When adding, changing, or removing an HTTP route handler, Server Action, webhook, or other API surface, update this document in the same change. Include its method/path or action name, access requirements, input and output shapes, validation, side effects, error behavior, and examples where useful. Keep internal framework actions distinct from stable HTTP APIs.
