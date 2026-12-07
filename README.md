# ChurchFlow CMS

ChurchFlow is a church-focused website builder and content management system with a warm editorial design system, tenant-aware Firestore data model, template gallery, visual studio, and church content modules.

## Requirements

- Node.js 20.19 or newer
- A Firebase project with Cloud Firestore enabled (Native mode)

## Getting started

Install dependencies and create your environment file:

```bash
npm install
cp .env.example .env
```

### Connect Firebase

The app reads and writes Firestore only on the server, through the Firebase Admin SDK.

1. In the [Firebase console](https://console.firebase.google.com/), open your project and create a Cloud Firestore database if it doesn't have one.
2. Go to **Project settings → Service accounts → Generate new private key**. A JSON file downloads.
3. Copy three values from that file into `.env`:
   - `project_id` → `FIREBASE_PROJECT_ID`
   - `client_email` → `FIREBASE_CLIENT_EMAIL`
   - `private_key` → `FIREBASE_PRIVATE_KEY`, in double quotes on one line, keeping its `\n` escapes as they are.
4. Store the JSON file somewhere safe outside the project, or delete it. Never commit it. `.env` is already git-ignored.

No schema push or composite indexes are needed: collections are created on first write. The data model is documented in [docs/data-model.md](./docs/data-model.md).

`firestore.rules` denies all direct client access, because only the server touches the database. Deploy it with `npx firebase-tools deploy --only firestore:rules --project <your-project-id>`.

To develop against the local Firestore emulator instead (requires Java 11+), run `npx firebase-tools emulators:start --only firestore` and set `FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"` in `.env`. Credentials are not needed while that variable is set.

### Authentication

Set `AUTH_SECRET` to a unique secret before starting the app. Generate one with `npx auth secret` and place it in `.env`. `AUTH_TRUST_HOST=true` is included for local development; in deployment, enable host trust only when requests arrive through a proxy whose host headers you trust. Registration at `/sign-up` creates a ChurchFlow admin account, a church site with the Grace Cathedral starter content, and its admin membership. Sign-in uses the credentials at `/sign-in`.

The database health endpoint is available at `/api/health/database`.

See [docs/api.md](./docs/api.md) for the HTTP route and Server Action reference. Update it whenever an API surface changes.

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Application routes

- `/dashboard` - Church administration overview
- `/dashboard/templates` - Three-template gallery with animated device preview modal
- `/dashboard/studio` - Live theme and page-section editor
- `/dashboard/sermons` - Sermon library with quick-create workflow
- `/dashboard/events` - Upcoming event management
- `/dashboard/pages` - Page and navigation structure
- `/dashboard/media` - Media asset library
- `/dashboard/settings` - Church site settings
- `/site/[churchSlug]` - Public tenant website renderer (currently shows sample content for any slug)

Dashboard routes require an authenticated account and redirect signed-out visitors to `/sign-in`. The dashboard layout loads the signed-in user's church site from their membership and shows its name and public link.

## Project checks

```bash
npm run lint
npm run build
npm audit
```

Firestore collections, document shapes, and uniqueness rules are defined in `src/lib/db/collections.ts` and described in [docs/data-model.md](./docs/data-model.md).
