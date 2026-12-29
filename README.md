# Livinova — Online Lifestyle Store & Admin Dashboard

A modern, responsive e-commerce web application built for the Sri Lankan retail market with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, and **Supabase**.

Customers can browse 378+ everyday products across 6 categories in LKR, search instantly, filter by budget, save favorites, and send itemized orders directly to **WhatsApp** without creating an account. Store owners get a password-protected **`/admin`** dashboard to manage inventory, upload product photos, track incoming orders, and configure store settings.

---

## Tech Stack

- **Framework:** Next.js 15 (App Router, Server Components & API Routes)
- **Language:** TypeScript
- **Styling:** Tailwind CSS (Light & Dark mode support)
- **Animations:** Framer Motion
- **Icons:** Lucide React
- **Database & Storage:** Supabase (PostgreSQL + Storage) with automatic local JSON fallback for development
- **Deployment:** Vercel

---

## Key Features

### Customer Storefront (`/`)
- **Interactive Hero Showcase** — Auto-cycling category mood switcher (`Tech`, `Home`, `Care`, `Kids`) with smooth `layoutId` pill transitions, Ken Burns image motion, and floating quick-add product cards.
- **Creative Side Category Selector** — Hover-expandable floating glass dock on desktop and a smooth slide-in category drawer on mobile and tablet.
- **Instant Search & Filtering** — Keyboard-accessible search modal (`/` or `Ctrl+K`), live keyword/SKU search, budget quick filters (`Under Rs. 750`, `Under Rs. 1,000`, `Under Rs. 2,000`), and sorting.
- **Product Discovery & Cart UX** — Scroll-reveal product shelves (`Featured Picks`, `Under Rs. 1,000`), quick-view modal with *"Frequently Bought Together"* pairing, wishlist saving, inline quantity steppers, slide-over cart drawer with bundle delivery progress bar, and an `Added · View cart` toast.
- **Direct WhatsApp Checkout** — Automatically formats Sri Lankan phone numbers (`07X...` → `947X...`), records orders in the database, and opens WhatsApp with the full itemized receipt.
- **Mobile-First & PWA Ready** — Responsive 2-column mobile grid, bottom navigation bar, sticky order bar, safe-area insets, and web app manifest.

### Admin Dashboard (`/admin`)
- **Protected Access** — Server-verified login via `ADMIN_PASSWORD`.
- **Product Management** — Add, edit, delete products, adjust LKR prices & compare prices, toggle stock status and featured picks.
- **Photo Uploads** — Upload real product images directly to Supabase Storage (`product-images` bucket) or `/public/uploads` locally.
- **Order Tracking** — View submitted WhatsApp orders, update fulfillment status (`Pending` → `Confirmed` → `Dispatched` → `Delivered`), and message customers directly on WhatsApp.
- **Store Settings & DB Sync** — Update your WhatsApp number, announcement text, and delivery threshold live, plus 1-click seeding of the 378-product catalog into Supabase.

---

## Project Structure

```text
├── public/
│   ├── images/              # Curated category showcase imagery
│   └── uploads/             # Local product photo uploads (gitignored)
├── src/
│   ├── app/
│   │   ├── admin/           # Protected Admin Dashboard
│   │   ├── api/             # REST API routes (products, orders, settings, upload, auth, seed)
│   │   ├── globals.css      # Design tokens, animations & scrollbar styles
│   │   ├── layout.tsx       # Root metadata, viewport & fonts
│   │   ├── manifest.ts      # PWA web manifest
│   │   └── page.tsx         # Server-rendered storefront entry
│   ├── components/          # Modular UI components (Hero, SideDock, ProductCard, CartDrawer, etc.)
│   ├── data/                # Seed catalog (378 products) & fallback vector artwork
│   ├── lib/                 # Supabase client, DB helpers, auth, categories & WhatsApp URL builder
│   └── types/               # Shared TypeScript interfaces
├── supabase/
│   └── schema.sql           # PostgreSQL tables, RLS policies & Storage bucket setup
├── .env.example             # Environment variable template
└── vercel.json              # Vercel deployment config
```

---

## Local Development

```bash
# 1. Install dependencies
pnpm install

# 2. (Optional) Copy environment variables
cp .env.example .env.local

# 3. Start development server
pnpm dev
```

- **Storefront:** http://localhost:3000
- **Admin Dashboard:** http://localhost:3000/admin *(default local password: `livinova2026`)*

> No database setup is required to run locally — the app automatically uses local JSON persistence (`src/data/local-db.json`) until Supabase environment variables are provided.

---

## Deployment (Vercel + Supabase)

### 1. Set Up Supabase
1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor**, paste [`supabase/schema.sql`](./supabase/schema.sql), and click **Run**.
3. Copy your project credentials from **Project Settings → API**.

### 2. Deploy on Vercel
1. Import this repository at [vercel.com/new](https://vercel.com/new).
2. Add the following Environment Variables:

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase `anon public` key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase `service_role` secret key |
| `ADMIN_PASSWORD` | Strong password for `/admin` |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Store WhatsApp number (e.g. `94771234567`) |

3. Click **Deploy**.
4. Log in to `https://<your-domain>/admin`, open **Settings & DB**, and click **Sync / Seed 378 Products** once to populate Supabase.

---

## Scripts

```bash
pnpm dev     # Run development server
pnpm build   # Build optimized production bundle
pnpm start   # Start production server
```

---

## License

Built as a real-world portfolio e-commerce application for **Livinova Sri Lanka**.
