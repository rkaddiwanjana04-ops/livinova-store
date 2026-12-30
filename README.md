# Livinova Store

[![CI](https://github.com/rkaddiwanjana04-ops/livinova-store/actions/workflows/ci.yml/badge.svg)](https://github.com/rkaddiwanjana04-ops/livinova-store/actions/workflows/ci.yml)
[![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20Storage-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-slate.svg)](./LICENSE)

Full-stack e-commerce storefront and inventory management portal built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, and **Supabase** — designed around the real-world Sri Lankan WhatsApp-first retail workflow.

**Live Storefront:** [livinova-store.netlify.app](https://livinova-store.netlify.app) · **Admin Portal:** `/admin`

---

## Why This Project Exists

Many small and mid-sized retailers in Sri Lanka lose mobile shoppers at checkout due to forced account creation and card-only forms. **Livinova** solves this by combining a fast, browseable catalog (378+ SKUs across 6 departments) with **persistent order capture in PostgreSQL** and **one-tap WhatsApp checkout** — giving customers a zero-friction buying flow and giving store owners a clean operational dashboard.

---

## Architecture

```mermaid
flowchart LR
    U[Customer / Mobile Browser] -->|Browse & Checkout| N[Next.js 15 App Router]
    A[Store Admin] -->|/admin Dashboard| N
    N -->|REST API Routes| AUTH[HMAC Auth Middleware]
    AUTH -->|Server-only Credentials| DB[(Supabase PostgreSQL)]
    AUTH -->|Product Photo Uploads| ST[(Supabase Storage)]
    N -->|No Env Keys / Local Dev| FS[(JSON Fallback Store)]
    U -->|Prefilled Receipt| WA[WhatsApp Order Chat]
```

### Engineering & Security Decisions

| Area | Implementation |
| --- | --- |
| **Admin Authentication** | Stateless **HMAC-SHA256 signed `HttpOnly` session cookies** with 7-day expiry (`src/lib/admin-auth.ts`). Raw admin passwords are never persisted in cookies. |
| **Constant-Time Verification** | Uses Node `crypto.timingSafeEqual` for password and signature verification to mitigate timing side-channel attacks. |
| **Fail-Closed Production** | `ADMIN_PASSWORD` is strictly required in production (`NODE_ENV=production`); no weak fallback credential is accepted. |
| **Secret Isolation** | All database mutations and file uploads execute server-side in Next.js Route Handlers. Service/secret keys are never exposed to client bundles. |
| **Row Level Security** | `supabase/schema.sql` enables RLS with least-privilege policies (public read on catalog/settings, public insert on orders, public read on product images). |
| **Graceful Degradation** | When Supabase environment variables are absent during local development, the data layer transparently falls back to local JSON persistence (`src/data/local-db.json`). |
| **CI Verification** | GitHub Actions runs frozen-lockfile install, strict TypeScript checking (`tsc --noEmit`), and a full production build on every push and pull request. |

---

## Features

### Customer Storefront (`/`)
- **Interactive Hero Stage** — Category switcher (`Tech`, `Home`, `Care`, `Kids`) with Framer Motion `layoutId` transitions, subtle Ken Burns image motion, and floating quick-add cards.
- **Side Category Navigation** — Hover-expandable floating category rail on desktop (`xl+`) and a slide-in animated drawer on mobile/tablet.
- **Search & Discovery** — Keyboard-driven search modal (`/` or `Ctrl+K`), live SKU/keyword filtering, budget tiers (`Under Rs. 750`, `Under Rs. 1,000`, `Under Rs. 2,000`), and multi-criteria sorting.
- **Conversion-Focused Cart UX** — Quick-view modal with *"Frequently Bought Together"* pairing, persistent wishlist, inline quantity steppers, slide-over cart drawer with bundle-delivery progress bar, and automatic Sri Lankan phone normalization (`07X...` → `947X...`) for WhatsApp checkout.
- **Mobile-First & PWA** — Responsive 2-column mobile grid, bottom navigation dock, iOS safe-area handling, and web app manifest.

### Admin Dashboard (`/admin`)
- **Catalog CRUD** — Create, edit, and delete products with LKR pricing, compare-at prices, categories, stock flags, and featured toggles.
- **Image Uploads** — Upload product photos directly to Supabase Storage (`product-images` bucket) with automatic fallback to `/public/uploads` in local development.
- **Order Operations** — Track incoming WhatsApp orders, update fulfillment states (`Pending` → `Confirmed` → `Dispatched` → `Delivered`), and open customer follow-up chats in one click.
- **Runtime Configuration** — Manage announcement copy, WhatsApp number, and delivery thresholds from the UI, plus 1-click catalog seeding to Supabase.

---

## API Reference

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/products` | Public | Fetch full product catalog |
| `POST` | `/api/products` | Admin | Create or upsert a product |
| `PATCH` | `/api/products/[id]` | Admin | Update price, stock, photo, or metadata |
| `DELETE` | `/api/products/[id]` | Admin | Remove a product |
| `POST` | `/api/orders` | Public | Persist a customer order before WhatsApp handoff |
| `GET` | `/api/orders` | Admin | List orders (newest first) |
| `PATCH` | `/api/orders/[id]` | Admin | Update order fulfillment status |
| `DELETE` | `/api/orders/[id]` | Admin | Delete an order record |
| `GET` | `/api/settings` | Public | Read storefront configuration |
| `PUT` | `/api/settings` | Admin | Update storefront configuration |
| `POST` | `/api/upload` | Admin | Upload product image to Storage |
| `POST` / `DELETE` | `/api/admin/auth` | Public | Issue / clear signed admin session cookie |
| `POST` | `/api/admin/seed` | Admin | Seed default 378-SKU catalog into active DB |

---

## Project Structure

```text
├── .github/workflows/
│   └── ci.yml               # Automated typecheck & build pipeline
├── public/
│   ├── images/              # Curated showcase imagery
│   └── uploads/             # Local upload target (gitignored)
├── src/
│   ├── app/
│   │   ├── admin/           # Protected admin dashboard
│   │   ├── api/             # Server-side REST API handlers
│   │   ├── globals.css      # Design tokens & motion utilities
│   │   ├── layout.tsx       # Root metadata, viewport & fonts
│   │   ├── manifest.ts      # PWA manifest
│   │   └── page.tsx         # Server-rendered storefront entry
│   ├── components/          # Modular storefront & overlay components
│   ├── data/                # Seed catalog (378 SKUs) & SVG fallback artwork
│   ├── lib/                 # Auth, Supabase client, DB adapter & helpers
│   └── types/               # Shared domain TypeScript interfaces
├── supabase/
│   └── schema.sql           # Postgres schema, RLS policies & storage bucket
├── .env.example             # Documented environment variable template
└── vercel.json              # Deployment configuration
```

---

## Getting Started

### Prerequisites
- Node.js 20+
- `pnpm` 10+

### Local Setup

```bash
git clone https://github.com/rkaddiwanjana04-ops/livinova-store.git
cd livinova-store
pnpm install
cp .env.example .env.local
pnpm dev
```

- Storefront: `http://localhost:3000`
- Admin Dashboard: `http://localhost:3000/admin` (local dev default password: `livinova2026` unless `ADMIN_PASSWORD` is set in `.env.local`)

### Environment Variables

| Variable | Required in Prod | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase publishable / anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Supabase secret / service role key (server-only) |
| `ADMIN_PASSWORD` | Yes | Password used to authenticate `/admin` |
| `ADMIN_SESSION_SECRET` | Optional | Explicit HMAC signing secret for admin session cookies |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Yes | Merchant WhatsApp number (e.g. `94771234567`) |

> Never commit `.env` or `.env.local` files. All secrets are configured via your hosting provider's environment settings.

### Database Initialization (Supabase)
1. Create a Supabase project and run [`supabase/schema.sql`](./supabase/schema.sql) in the SQL Editor.
2. Configure the environment variables above in **Netlify** or **Vercel**.
3. Deploy, sign in to `/admin`, and trigger **Settings & DB → Sync / Seed 378 Products** once.

---

## Scripts

```bash
pnpm dev                # Start local development server
pnpm exec tsc --noEmit  # Run strict TypeScript type checking
pnpm run build          # Build production bundle
pnpm start              # Run production server
```

---

## Roadmap

- [ ] Customer order status lookup by order ID (`LV-XXXXXX`)
- [ ] CSV bulk product import/export in `/admin`
- [ ] Automated unit & E2E tests (Vitest + Playwright)
- [ ] Optional PayHere card payment integration alongside Cash on Delivery

---

## License

Released under the [MIT License](./LICENSE).
