# Subscript

A full-stack subscription management platform for reseller businesses. Resellers get a dashboard to track subscribers, monitor renewals, and share public signup links. Built with a dark neon theme.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/subscript run dev` — run the frontend (port 24125)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Tailwind CSS v4, Wouter router, @clerk/react v5, @clerk/themes
- API: Express 5, @clerk/express
- DB: PostgreSQL + Drizzle ORM
- Auth: Clerk (managed tenant)
- Payments: Stripe (via Replit connector)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/subscript/` — React frontend (landing page + dashboard)
- `artifacts/api-server/` — Express API server
- `lib/db/` — Drizzle ORM schema + migrations
- `lib/api-spec/` — OpenAPI spec (source of truth)
- `lib/api-client-react/` — generated React Query hooks + Zod schemas

### Key files
- DB schema: `lib/db/src/schema/`
- API routes: `artifacts/api-server/src/routes/`
- Landing page: `artifacts/subscript/src/pages/landing.tsx`
- Dashboard: `artifacts/subscript/src/pages/dashboard/`
- App router: `artifacts/subscript/src/App.tsx`

## Architecture decisions

- Clerk v5 uses `Show` component (not `SignedIn`/`SignedOut`) for conditional rendering
- Multi-tenant isolation: every DB query filters by `resellerId` derived from Clerk `userId`
- `requireAuth()` from `@clerk/express` is deprecated — use `getAuth()` checks in each handler instead
- Stripe webhook route registered BEFORE `express.json()` so the raw buffer is preserved
- Public signup at `/r/:token` is unauthenticated; token is stored per-reseller in `resellers.signup_token`

## Product

- **Landing page**: Marketing page with hero, stats, features, pricing ($29/mo, $249/yr), donations, footer
- **Sign In / Sign Up**: Clerk-themed dark auth pages
- **Dashboard home**: Stats overview, signup link copy, inbox (new signups), plan breakdown
- **Subscribers**: Full CRUD — list, search/filter by status, add, edit, delete, CSV export
- **Analytics**: Status distribution bars, plan breakdown, growth metrics
- **Settings**: Business info, signup link, API key management, Stripe billing portal
- **Public signup** (`/r/:token`): Customer-facing form to sign up without an account
- **Billing success**: Post-checkout confirmation page

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- `pnpm --filter @workspace/db run push` must be run after any schema change
- API server builds with esbuild on startup; TypeScript errors will surface as build failures
- Stripe Checkout requires the Stripe integration to be connected via the Integrations tab
- Clerk proxy URL: set `VITE_CLERK_PROXY_URL` if using custom domain

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- See the `clerk-auth` skill for Clerk configuration details
- See the `stripe` skill for Stripe integration setup
