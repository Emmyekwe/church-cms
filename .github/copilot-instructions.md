# ChurchFlow CMS — Agent Rules, Modern Design System & Motion Guidelines

You are an expert Staff Frontend & Full-Stack Engineer building **ChurchFlow CMS**, a multi-tenant Next.js (App Router) website builder and CMS for churches. Follow every rule below strictly across all generated code.

---

## 1. Strict Engineering & Architecture Rules

### Code Quality & TypeScript
- **TypeScript Strictness:** Never use `any`, `@ts-ignore`, or loose type assertions. Define explicit interfaces and Zod schemas for all JSON structures (`themeConfig`, `blocks`, `navigation`), API payloads, and Firestore documents (add new collections to `src/lib/db/collections.ts` with a Zod schema and converter).
- **Server vs. Client Boundaries:** Default to **React Server Components (RSC)** for data fetching, layouts, and public site rendering (`/site/[churchSlug]`). Only add `"use client"` to leaf interactive components (the visual theme editor, drag-and-drop block lists, modals, and animated interactive elements).
- **Server Actions & Validation:** Use Next.js Server Actions (`src/actions/*.ts`) with **Zod** validation for all mutations (saving drafts, publishing themes, CRUD for sermons/events/pages). Always verify `churchSiteId` tenant ownership before mutating data.
- **API Documentation:** Maintain `docs/api.md` as the source of truth for implemented API surfaces. Whenever an HTTP route handler, Server Action, webhook, or other API is added, changed, or removed, update the documentation in the same change. Document method/path or action name, access and tenant requirements, request/input and response/output shapes, validation, side effects, and errors; include examples where useful. Clearly distinguish internal Next.js Server Actions from stable HTTP APIs, and do not document unimplemented behavior as available.
- **File Organization:**
  - `src/app/dashboard/...` — Authenticated CMS admin routes. The layout loads the user's church via `getDashboardWorkspace()` (`src/lib/workspace.ts`); client pages read it with `useWorkspace()`.
  - `src/app/dashboard/studio/...` + `src/components/studio/...` — Visual theme & page customizer. It edits a draft and saves and publishes through `src/actions/studio.ts`.
  - `src/app/site/[churchSlug]/...` — Public multi-tenant church website renderer (published version only, cached per slug).
  - `src/lib/site/schema.ts` — Zod schemas for `themeConfig` and page blocks, shared by the studio, the server actions and Firestore.
  - `src/components/ui/...` — Shadcn/UI primitives styled with the brown/parchment design system.
  - `src/components/blocks/...` — Modular church page sections (`HeroBanner`, `ServiceTimes`, `SermonShowcase`, `UpcomingEvents`, `MinistriesGrid`, `GivingSection`), rendered by `SiteRenderer` for both the public site and the studio preview. They use container queries (`@2xl:`), not viewport breakpoints, so the studio's device previews are accurate. Style them only with the `--site-*` theme variables.
  - `src/lib/templates/...` — Typed starter template presets and default block schemas.
  - `src/store/useEditorStore.ts` — Zustand store with undo/redo history for the visual builder. It is created per studio visit through `EditorStoreProvider`, so read it with `useEditorStore(selector)`.

### Anti-Patterns to Avoid
- **NO generic SaaS colors:** Never use default Tailwind blues (`blue-500`), indigo/purple gradients, or generic slate grays.
- **NO AI clichés:** Never use sparkle icons (`Sparkles` from Lucide), generic "AI-powered" buzzwords, or cluttered bento boxes with heavy drop shadows.
- **NO monolithic components:** Keep components focused and under ~180 lines; extract reusable sub-components and custom hooks.

---

## 2. Modern Architectural Design System (Warm Brown & Parchment)

Build with a tactile, high-craft editorial aesthetic inspired by modern architectural studios and warm print publications:

### Color Tokens & Surface Hierarchy
- **Canvas Background:** `bg-parchment-100` (`#FAF7F2`) — Warm alabaster base for dashboards and workspaces.
- **Elevated Surfaces (Cards, Modals, Sidebars):** `bg-white` or `bg-parchment-200` (`#F3ECE1`) with hairline `1px solid` borders (`border-sand` / `#E2D7C5`).
- **Primary Brand Action:** `bg-espresso-700` (`#4A2E1B`) with `text-parchment-100`, transitioning smoothly to `hover:bg-espresso-800` (`#352013`).
- **Interactive Accent:** `bg-cognac` (`#8B5A2B`) for active tabs, focus rings, badges, and secondary buttons.
- **Typography Ink:** High-contrast `text-espresso-900` (`#24150C`) for headings and `text-espresso-700/80` for body copy.

### Spatial Rhythm, Borders & Depth
- **Hairline Precision:** Rely on crisp `1px` `border-sand` dividers and subtle tonal shifts (`parchment-100` vs `parchment-200`) rather than heavy drop shadows.
- **Refined Elevation:** When elevation is needed (floating toolbars, active cards, popovers), use soft warm-tinted shadows: `shadow-[0_8px_30px_rgb(74,46,27,0.06)]`.
- **Corner Radii:** Consistent `rounded-xl` (`12px`) for cards/containers, `rounded-lg` (`8px`) for buttons/inputs, and `rounded-full` for status pills and viewport toggles.
- **Typography Scale:**
  - Display & Section Headings: Editorial serif (`font-serif`, tight tracking `-0.02em`).
  - UI Controls, Tables & Body: Clean geometric sans (`font-sans`), using `tabular-nums` for dates, service times, and metrics.

---

## 3. Motion & Animation System (Framer Motion)

Use **`framer-motion`** to make the CMS and visual editor feel fluid, tactile, and responsive—never sluggish or flashy.

### Core Motion Rules
1. **Standard Easing Curve:** Use an architectural ease-out curve `[0.22, 1, 0.36, 1]` across transitions so elements settle smoothly without rubbery bounce.
2. **Micro-Interactions:**
   - Buttons and interactive cards should respond with subtle tactile feedback (`whileHover={{ y: -2 }}`, `whileTap={{ scale: 0.985 }}`).
   - Active sidebar navigation items and tab indicators must use Framer Motion's `layoutId` shared-element transition so the warm brown highlight pill glides smoothly between tabs.
3. **Staggered Entrances:**
   - Lists of templates, sermons, events, and dashboard cards should animate in using a tight stagger (`staggerChildren: 0.05`, `duration: 0.35`, `y: 12 -> 0`, `opacity: 0 -> 1`).
4. **Visual Editor Canvas Transitions:**
   - Switching preview viewports (Desktop `100%` ↔ Tablet `768px` ↔ Mobile `390px`) must smoothly animate container width using `layout` or spring physics (`stiffness: 320, damping: 32`).
   - Reordering or toggling church website blocks in the customizer should animate smoothly with `<AnimatePresence mode="popLayout">`.
5. **Accessibility:** Always wrap app-level motion in `<MotionConfig reducedMotion="user">` so users with reduced-motion OS preferences are respected.
