# Om Sai Associates — website and lead admin

Public website and private admin panel for Om Sai Associates, a real estate consultancy serving Delhi, Gurugram, Noida and the NCR.

- **Public site**: home, buy / rent / commercial / leasing landing pages, property search and detail pages, sell or rent out, share a requirement, 5 region and 31 locality guides, insights (guides), about, contact, privacy and terms.
- **Admin panel** (`/admin/`): leads dashboard, lead list and detail with status, notes, follow-ups and assignment, manual lead entry, CSV export; listings with a verification checklist, photo upload, owner and broker sources, CSV import; settings; team and roles; integration log.
- **Lead pipeline**: every enquiry is saved to the database first, scored (hot / warm / cold), then emailed to the team and sent to Taco AI in the background. A delivery failure never loses a lead; failed deliveries can be retried from the admin.

Stack: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 4, Postgres (Supabase in production, embedded PGlite in development), Resend for email.

## Run it locally

```bash
cp .env.example .env.local   # then fill in ADMIN_SESSION_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm install
npm run dev                  # http://localhost:3000
```

Without `DATABASE_URL`, the app uses an embedded database in `./.data/pglite` and applies the migrations in `supabase/migrations` automatically. Uploaded photos go to `./.data/uploads`.

**First admin sign-in**: open `/admin/login/` and sign in with `ADMIN_EMAIL` / `ADMIN_PASSWORD`. That creates the Super Admin. Change the password under *My account*, then add the team under *Team*.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript, no output |
| `npm test` | Unit and database tests (Vitest, in-memory database) |
| `npm run images` | Converts photos in `assets/photos/` into `public/images/` (see below) |
| `npm run og` | Rebuilds the social-share image `public/og-default.jpg` from the hero photo |

## Deploying (Vercel + Supabase)

1. Create a Supabase project. Copy the **Transaction pooler** connection string into `DATABASE_URL`. Migrations run on first request.
2. In Supabase Storage, create a **public** bucket called `property-media`; set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.
3. Set `NEXT_PUBLIC_SITE_URL` to the live domain (no trailing slash), plus `ADMIN_SESSION_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`.
4. For lead emails: verify your domain in Resend and set `RESEND_API_KEY`, `EMAIL_FROM` and a recipient (Admin → Settings, or `LEAD_NOTIFICATION_EMAIL`).
5. Taco AI: see [docs/TACO-AI-INTEGRATION.md](docs/TACO-AI-INTEGRATION.md).
6. Analytics and search consoles: `NEXT_PUBLIC_GA_ID` or `NEXT_PUBLIC_GTM_ID`, `GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION`.

All secrets live in environment variables only; `.env.example` lists every name with no values. Preview deployments are blocked from indexing automatically.

## Photography

The design is built around photographs. Each image position is a named slot (`src/content/images.ts`). Until a slot has its own file, it borrows a related photograph. To fill one, save the photo as `assets/photos/<slot>.jpg` and run `npm run images`. Prompts for every slot, and the rules for using representative imagery honestly, are in [docs/IMAGE-PROMPTS.md](docs/IMAGE-PROMPTS.md).

Real listing photos are uploaded per property in **Admin → Listings**.

## Roles

| Role | Can |
| --- | --- |
| Super Admin | Everything, including deleting leads and listings and managing the team |
| Admin | Everything except deletions and team management |
| Agent | Dashboard and their **assigned** leads only; edit (not publish) listings |
| Content Editor | Edit listing content only; no leads, no owner or broker details |

Permissions are checked on the server for every page, action and API route (`src/lib/auth/permissions.ts`).

## What is public, and what never is

Public pages show only listings that are **published and available**. Owner and broker contacts, the private address, commission and internal notes are never sent to the browser on public pages. Publishing a listing requires the availability and owner-permission checks to be ticked.

## More

- [docs/ADMIN-GUIDE.md](docs/ADMIN-GUIDE.md): running the site from the admin panel — leads and the mini CRM, listings, website content, settings.
- [docs/SEO-AEO-GEO-PLAN.md](docs/SEO-AEO-GEO-PLAN.md): search, answer-engine and AI-search plan for Delhi NCR.
- [docs/TACO-AI-INTEGRATION.md](docs/TACO-AI-INTEGRATION.md): the Taco AI connector and what is still needed from Taco AI.
- [docs/CONTENT-NEEDED.md](docs/CONTENT-NEEDED.md): business details and content to supply before launch.
- [docs/IMAGE-PROMPTS.md](docs/IMAGE-PROMPTS.md): photography slots and prompts.
