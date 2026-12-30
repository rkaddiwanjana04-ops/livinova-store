-- ============================================================================
-- Livinova E-Commerce Web Application - Supabase Database & Storage Schema
-- Run this once in your Supabase SQL Editor (https://supabase.com/dashboard)
-- ============================================================================

-- 1. Products Table
create table if not exists public.products (
  id text primary key,
  code text not null unique,
  name text not null,
  price integer not null check (price >= 0),
  original_price integer,
  category text not null,
  featured boolean not null default false,
  icon_key text not null default 'package',
  image_url text default '',
  in_stock boolean not null default true,
  badge text default '',
  description text default '',
  created_at timestamptz not null default now()
);

-- 2. Orders Table
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_name text not null,
  customer_phone text not null,
  customer_address text not null,
  customer_notes text default '',
  items jsonb not null default '[]'::jsonb,
  total_amount integer not null default 0,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

-- 3. Store Settings Table (single row id = 'default')
create table if not exists public.store_settings (
  id text primary key default 'default',
  whatsapp_number text not null default '',
  announcement_text text not null default 'Islandwide Delivery Across Sri Lanka • Order Easily via WhatsApp!',
  delivery_notice text not null default 'Delivery charge is confirmed on WhatsApp.',
  free_delivery_threshold integer not null default 5000,
  updated_at timestamptz not null default now()
);

insert into public.store_settings (id)
values ('default')
on conflict (id) do nothing;

-- 4. Enable Row Level Security (Public read on products & settings, Public insert on orders)
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.store_settings enable row level security;

drop policy if exists "Public can read products" on public.products;
create policy "Public can read products"
  on public.products for select
  using (true);

drop policy if exists "Public can read store settings" on public.store_settings;
create policy "Public can read store settings"
  on public.store_settings for select
  using (true);

drop policy if exists "Public can place orders" on public.orders;
create policy "Public can place orders"
  on public.orders for insert
  with check (true);

-- 5. Storage Bucket for Product Photos
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "Public can view product images" on storage.objects;
create policy "Public can view product images"
  on storage.objects for select
  using (bucket_id = 'product-images');

-- 6. Explicit API Role Grants (required when auto-grant is disabled in Supabase)
grant usage on schema public to anon, authenticated, service_role;

grant select on table public.products to anon, authenticated;
grant select on table public.store_settings to anon, authenticated;
grant insert on table public.orders to anon, authenticated;

grant all privileges on table public.products to service_role;
grant all privileges on table public.orders to service_role;
grant all privileges on table public.store_settings to service_role;
