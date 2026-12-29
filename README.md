# Livinova — Full-Stack Animated E-Commerce Web Application

A next-level animated storefront and admin portal built with **Next.js (App Router)**, **Tailwind CSS**, **Framer Motion**, and **Supabase** (Postgres + Storage), pre-loaded with all **378 Livinova Sri Lanka products** and **69 3D vector illustrations**.

---

## ✨ Key Features

- **Animated Customer Storefront (`/`)**
  - Interactive 3D Floating Hero Showcase with spring kinetic typography & aurora background
  - 3D Cursor-Tracking Tilt & Spotlight Product Cards + Fly-to-Cart golden particle trail
  - Sliding `layoutId` Category Filter Pills, Bento Department Grid, Max Price Slider & Top Picks toggle
  - Quick-View Product Modal with quantity stepper, instant WhatsApp order & related recommendations
  - Wishlist heart favorites persisted locally
  - Slide-Over Cart Drawer with Bundle Milestone progress bar, confetti celebration, database order recording & 1-tap WhatsApp receipt checkout
  - Smooth Dark / Light Mode toggle
- **Full Admin Dashboard (`/admin`)**
  - Password-protected login (`ADMIN_PASSWORD`, default locally: `livinova2026`)
  - Add, edit, delete products, toggle **Top Pick** & **In Stock** status
  - Upload real product photos directly (stored in Supabase Storage `product-images` bucket or `/public/uploads` locally)
  - Track incoming customer WhatsApp orders & update status (`Pending` → `Confirmed` → `Dispatched` → `Delivered`)
  - Update your Store WhatsApp Number, Announcement Banner & Delivery Notice live
  - 1-Click **Sync / Seed 378 Products** to Supabase

---

## 🚀 Run Locally

```bash
pnpm install
pnpm dev
```

- **Storefront:** http://localhost:3000
- **Admin Panel:** http://localhost:3000/admin (Default password: `livinova2026`)

> Works out-of-the-box locally using automatic JSON persistence (`src/data/local-db.json`) even before connecting Supabase!

---

## ☁️ Free Hosting Guide (Vercel + Supabase)

### Step 1: Set Up Free Supabase Database & Photo Storage
1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** in Supabase, paste the contents of [`supabase/schema.sql`](./supabase/schema.sql), and click **Run**.
3. Go to **Project Settings → API** and copy:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` secret key → `SUPABASE_SERVICE_ROLE_KEY`

### Step 2: Deploy Free on Vercel
1. Push this folder to a GitHub repository (or run `npx vercel`).
2. Import the repository at [vercel.com/new](https://vercel.com/new).
3. Add these **Environment Variables** in Vercel:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `ADMIN_PASSWORD` (choose your strong secret admin password)
   - `NEXT_PUBLIC_WHATSAPP_NUMBER` (e.g. `94771234567`)
4. Click **Deploy**!
5. Visit `https://your-site.vercel.app/admin`, log in, go to **Settings & DB**, and click **Sync / Seed 378 Products** once to populate your live Supabase database.
