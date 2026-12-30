-- =============================================================================
-- ArikeCollections — Complete Supabase Database Schema
-- Run this once in your Supabase SQL Editor (https://supabase.com/dashboard)
-- Safe to re-run (uses IF NOT EXISTS and ON CONFLICT)
-- =============================================================================

create extension if not exists "pgcrypto";

-- 1. CATEGORIES
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text,
  image_url text,
  image_public_id text,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_categories_slug on public.categories (slug);
create index if not exists idx_categories_display_order on public.categories (display_order);

-- 2. PRODUCTS
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  price numeric(12, 2) not null check (price >= 0),
  compare_at_price numeric(12, 2) check (compare_at_price is null or compare_at_price >= 0),
  stock integer not null default 0 check (stock >= 0),
  category_id uuid references public.categories (id) on delete set null,
  images jsonb not null default '[]'::jsonb,
  sizes text[] not null default '{}'::text[],
  colors text[] not null default '{}'::text[],
  is_featured boolean not null default false,
  is_flash_deal boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_slug on public.products (slug);
create index if not exists idx_products_category_id on public.products (category_id);
create index if not exists idx_products_active_featured on public.products (is_active, is_featured);
create index if not exists idx_products_flash_deal on public.products (is_active, is_flash_deal);

-- 3. PROMO / DISCOUNT CODES
create table if not exists public.promo_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  description text,
  discount_type text not null check (discount_type in ('percentage', 'fixed')),
  discount_value numeric(12, 2) not null check (discount_value > 0),
  min_order_amount numeric(12, 2) not null default 0 check (min_order_amount >= 0),
  max_discount_amount numeric(12, 2) check (max_discount_amount is null or max_discount_amount >= 0),
  max_uses integer check (max_uses is null or max_uses > 0),
  times_used integer not null default 0 check (times_used >= 0),
  expires_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_promo_codes_code on public.promo_codes (code);
create index if not exists idx_promo_codes_active on public.promo_codes (is_active);

-- 4. DELIVERY ZONES (STATE SHIPPING RATES)
create table if not exists public.delivery_zones (
  id uuid primary key default gen_random_uuid(),
  state text not null unique,
  fee numeric(12, 2) not null default 0 check (fee >= 0),
  estimated_days text not null default '2-5 business days',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_delivery_zones_state on public.delivery_zones (state);

-- 5. ORDERS
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  delivery_method text not null default 'delivery' check (delivery_method in ('delivery', 'pickup')),
  delivery_address text not null,
  delivery_state text not null,
  notes text,
  promo_code text,
  discount_amount numeric(12, 2) not null default 0 check (discount_amount >= 0),
  delivery_fee numeric(12, 2) not null default 0 check (delivery_fee >= 0),
  subtotal numeric(12, 2) not null check (subtotal >= 0),
  total numeric(12, 2) not null check (total >= 0),
  payment_proof_url text,
  payment_proof_public_id text,
  payment_reference text,
  payment_proof_uploaded_at timestamptz,
  stock_restored boolean not null default false,
  status text not null default 'pending_payment'
    check (status in ('pending_payment', 'payment_confirmed', 'processing', 'shipped', 'delivered', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_order_number on public.orders (order_number);
create index if not exists idx_orders_status on public.orders (status);
create index if not exists idx_orders_created_at on public.orders (created_at desc);

-- 6. ORDER ITEMS
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  product_name text not null,
  product_image text,
  selected_size text,
  selected_color text,
  unit_price numeric(12, 2) not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0),
  line_total numeric(12, 2) not null check (line_total >= 0)
);

create index if not exists idx_order_items_order_id on public.order_items (order_id);
create index if not exists idx_order_items_product_id on public.order_items (product_id);

-- 7. PRODUCT REVIEWS
create table if not exists public.product_reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  reviewer_name text not null,
  reviewer_phone text,
  order_number text,
  rating integer not null check (rating >= 1 and rating <= 5),
  title text,
  comment text not null,
  is_verified_purchase boolean not null default false,
  is_approved boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_reviews_product_id on public.product_reviews (product_id);
create index if not exists idx_reviews_approved on public.product_reviews (is_approved, created_at desc);

-- 8. SUPPORT TICKETS (IN-APP INBOX + EMAIL)
create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  ticket_number text not null unique,
  name text not null,
  email text not null,
  phone text,
  topic text not null,
  order_number text,
  subject text not null,
  message text not null,
  status text not null default 'open' check (status in ('open', 'in_progress', 'resolved')),
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_support_tickets_status on public.support_tickets (status, created_at desc);

-- 9. VIP NEWSLETTER SUBSCRIBERS
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text,
  phone text,
  created_at timestamptz not null default now()
);

create index if not exists idx_newsletter_created_at on public.newsletter_subscribers (created_at desc);

-- 10. STORE SETTINGS (Single Row — Full CMS, Shipping & Bank Settings)
create table if not exists public.store_settings (
  id integer primary key default 1 check (id = 1),
  store_name text not null default 'ArikeCollections',
  tagline text not null default 'Curated Quality • Timeless Style • Nationwide Delivery',
  announcement_text text not null default 'New Arrivals Weekly • Curated Fashion, Bags, Beauty & Lifestyle • Fast Delivery Nationwide',
  hero_badge text not null default 'ArikeCollections • Curated Everyday Luxury',
  hero_title text not null default 'Elevate Your Everyday Style Without Compromise.',
  hero_subtitle text not null default 'Discover curated fashion, footwear, statement bags, jewellery, beauty essentials, home appliances, and smart gadgets — handpicked for quality and value with seamless nationwide delivery.',
  hero_cta_text text not null default 'Explore Collection',
  hero_card_eyebrow text not null default 'Signature Edit',
  hero_card_title text not null default 'Shop Smart, Shop Arike',
  footer_about text not null default 'ArikeCollections brings you curated fashion, accessories, beauty, gadgets, and everyday essentials with reliable nationwide delivery.',
  bank_name text not null default '',
  account_name text not null default '',
  account_number text not null default '',
  whatsapp_number text not null default '+2349015151503',
  secondary_phone text not null default '',
  contact_email text not null default 'arikeadeireoluwa31@gmail.com',
  store_address text not null default '',
  instagram_handle text not null default '',
  tiktok_handle text not null default '',
  facebook_url text not null default '',
  twitter_handle text not null default '',
  default_delivery_fee numeric(12, 2) not null default 0 check (default_delivery_fee >= 0),
  free_shipping_threshold numeric(12, 2) check (free_shipping_threshold is null or free_shipping_threshold >= 0),
  pickup_enabled boolean not null default false,
  pickup_instructions text not null default '',
  hero_media jsonb not null default '{
    "background": { "url": "/images/hero-bg.jpg", "public_id": "" },
    "highlights": [
      { "title": "Curated Fashion & Bags", "tag": "Signature Edit", "href": "/shop?category=womens-fashion", "url": "/images/highlight-fashion.jpg", "public_id": "" },
      { "title": "Beauty & Fine Jewellery", "tag": "Luxe Essentials", "href": "/shop?category=beauty-and-personal-care", "url": "/images/highlight-beauty.jpg", "public_id": "" },
      { "title": "Smart Living & Gadgets", "tag": "Modern Picks", "href": "/shop?category=gadgets-and-electronics", "url": "/images/highlight-gadgets.jpg", "public_id": "" }
    ]
  }'::jsonb,
  updated_at timestamptz not null default now()
);

insert into public.store_settings (id, store_name, whatsapp_number, contact_email)
values (1, 'ArikeCollections', '+2349015151503', 'arikeadeireoluwa31@gmail.com')
on conflict (id) do nothing;

-- 11. UPDATED_AT TRIGGER
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
before update on public.products
for each row execute function public.set_updated_at();

drop trigger if exists trg_promo_codes_updated_at on public.promo_codes;
create trigger trg_promo_codes_updated_at
before update on public.promo_codes
for each row execute function public.set_updated_at();

drop trigger if exists trg_delivery_zones_updated_at on public.delivery_zones;
create trigger trg_delivery_zones_updated_at
before update on public.delivery_zones
for each row execute function public.set_updated_at();

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at
before update on public.orders
for each row execute function public.set_updated_at();

drop trigger if exists trg_support_tickets_updated_at on public.support_tickets;
create trigger trg_support_tickets_updated_at
before update on public.support_tickets
for each row execute function public.set_updated_at();

drop trigger if exists trg_store_settings_updated_at on public.store_settings;
create trigger trg_store_settings_updated_at
before update on public.store_settings
for each row execute function public.set_updated_at();

-- 12. ROW LEVEL SECURITY (RLS)
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.promo_codes enable row level security;
alter table public.delivery_zones enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.product_reviews enable row level security;
alter table public.support_tickets enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.store_settings enable row level security;

-- Categories
drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories" on public.categories
  for select using (true);
drop policy if exists "Authenticated can manage categories" on public.categories;
create policy "Authenticated can manage categories" on public.categories
  for all to authenticated using (true) with check (true);

-- Products
drop policy if exists "Public can read active products" on public.products;
create policy "Public can read active products" on public.products
  for select using (is_active = true);
drop policy if exists "Authenticated can manage products" on public.products;
create policy "Authenticated can manage products" on public.products
  for all to authenticated using (true) with check (true);

-- Promo codes
drop policy if exists "Public can read active promos" on public.promo_codes;
create policy "Public can read active promos" on public.promo_codes
  for select using (is_active = true);
drop policy if exists "Authenticated can manage promos" on public.promo_codes;
create policy "Authenticated can manage promos" on public.promo_codes
  for all to authenticated using (true) with check (true);

-- Delivery zones
drop policy if exists "Public can read delivery zones" on public.delivery_zones;
create policy "Public can read delivery zones" on public.delivery_zones
  for select using (is_active = true);
drop policy if exists "Authenticated can manage delivery zones" on public.delivery_zones;
create policy "Authenticated can manage delivery zones" on public.delivery_zones
  for all to authenticated using (true) with check (true);

-- Orders & Order items
drop policy if exists "Public can create orders" on public.orders;
create policy "Public can create orders" on public.orders
  for insert with check (true);
drop policy if exists "Public can read orders" on public.orders;
create policy "Public can read orders" on public.orders
  for select using (true);
drop policy if exists "Authenticated can manage orders" on public.orders;
create policy "Authenticated can manage orders" on public.orders
  for all to authenticated using (true) with check (true);

drop policy if exists "Public can create order items" on public.order_items;
create policy "Public can create order items" on public.order_items
  for insert with check (true);
drop policy if exists "Public can read order items" on public.order_items;
create policy "Public can read order items" on public.order_items
  for select using (true);
drop policy if exists "Authenticated can manage order items" on public.order_items;
create policy "Authenticated can manage order items" on public.order_items
  for all to authenticated using (true) with check (true);

-- Product reviews
drop policy if exists "Public can read approved reviews" on public.product_reviews;
create policy "Public can read approved reviews" on public.product_reviews
  for select using (is_approved = true);
drop policy if exists "Public can submit reviews" on public.product_reviews;
create policy "Public can submit reviews" on public.product_reviews
  for insert with check (true);
drop policy if exists "Authenticated can manage reviews" on public.product_reviews;
create policy "Authenticated can manage reviews" on public.product_reviews
  for all to authenticated using (true) with check (true);

-- Support tickets
drop policy if exists "Public can submit support tickets" on public.support_tickets;
create policy "Public can submit support tickets" on public.support_tickets
  for insert with check (true);
drop policy if exists "Authenticated can manage support tickets" on public.support_tickets;
create policy "Authenticated can manage support tickets" on public.support_tickets
  for all to authenticated using (true) with check (true);

-- Newsletter subscribers
drop policy if exists "Public can subscribe to newsletter" on public.newsletter_subscribers;
create policy "Public can subscribe to newsletter" on public.newsletter_subscribers
  for insert with check (true);
drop policy if exists "Authenticated can manage subscribers" on public.newsletter_subscribers;
create policy "Authenticated can manage subscribers" on public.newsletter_subscribers
  for all to authenticated using (true) with check (true);

-- Store settings
drop policy if exists "Public can read store settings" on public.store_settings;
create policy "Public can read store settings" on public.store_settings
  for select using (true);
drop policy if exists "Authenticated can manage store settings" on public.store_settings;
create policy "Authenticated can manage store settings" on public.store_settings
  for all to authenticated using (true) with check (true);

-- Grant schema & table privileges to Supabase API roles (RLS policies above enforce row-level access)
grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update, delete on all tables in schema public to anon, authenticated, service_role;
grant usage, select on all sequences in schema public to anon, authenticated, service_role;
alter default privileges in schema public grant select, insert, update, delete on tables to anon, authenticated, service_role;
alter default privileges in schema public grant usage, select on sequences to anon, authenticated, service_role;

-- 13. INITIAL 20 STORE CATEGORIES
insert into public.categories (name, slug, description, display_order)
values
  ('Women''s Fashion', 'womens-fashion', 'Stylish dresses, tops, two-piece sets, and everyday wear for women.', 1),
  ('Men''s Fashion', 'mens-fashion', 'Quality polos, jackets, shirts, trousers, and smart-casual outfits for men.', 2),
  ('Kids'' Clothing', 'kids-clothing', 'Comfortable, adorable outfits and everyday essentials for kids.', 3),
  ('Shoes & Footwear', 'shoes', 'Trendy sneakers, loafers, heels, slides, and everyday footwear.', 4),
  ('Bags & Accessories', 'bags-and-accessories', 'Handbags, totes, backpacks, wallets, sunglasses, and statement accessories.', 5),
  ('Jewellery & Watches', 'jewellery', 'Necklaces, bracelets, earrings, rings, and luxury-inspired timepieces.', 6),
  ('Beauty & Personal Care', 'beauty-and-personal-care', 'Skincare, cosmetics, grooming kits, and self-care essentials.', 7),
  ('Home Appliances', 'home-appliances', 'Blenders, air fryers, irons, and smart everyday home appliances.', 8),
  ('Gadgets & Electronics', 'gadgets-and-electronics', 'Smartwatches, wireless earbuds, power banks, and everyday tech.', 9),
  ('Kitchen Utensils & More', 'kitchen-utensils-and-more', 'Cookware, storage sets, flasks, and practical kitchen tools.', 10),
  ('Perfumes & Fragrances', 'perfumes-and-fragrances', 'Long-lasting perfumes, body mists, oud, and signature scents.', 11),
  ('Hair & Wigs', 'hair-and-wigs', 'Wigs, extensions, hair tools, and hair care essentials.', 12),
  ('Lingerie & Sleepwear', 'lingerie-and-sleepwear', 'Comfortable loungewear, pyjamas, and intimate essentials.', 13),
  ('Activewear & Sportswear', 'activewear-and-sportswear', 'Gym sets, jerseys, tracksuits, and fitness accessories.', 14),
  ('Home Decor & Bedding', 'home-decor-and-bedding', 'Bedsheets, duvets, organizers, lamps, and modern home accents.', 15),
  ('Baby & Maternity', 'baby-and-maternity', 'Diaper bags, baby gear, feeding essentials, and maternity wear.', 16),
  ('Phone & Tech Accessories', 'phone-accessories', 'Phone cases, fast chargers, ring lights, stands, and cables.', 17),
  ('Travel & Luggage', 'travel-and-luggage', 'Suitcases, duffel bags, travel organizers, and neck pillows.', 18),
  ('Stationery & Office', 'stationery-and-office', 'Notebooks, desk organizers, office tools, and school supplies.', 19),
  ('Gift Sets & Combos', 'gift-sets-and-combos', 'Curated gift boxes, value bundles, and special occasion sets.', 20),
  ('Wholesale & Bulk Lots', 'wholesale-and-bulk', 'Carton deals, dozen packs, and wholesale bulk market stock.', 21),
  ('Solar & Power Solutions', 'solar-and-power', 'Solar lights, rechargeable fans, inverters, and high-capacity power banks.', 22)
on conflict (slug) do nothing;

-- 14. INITIAL 37 NIGERIAN STATES FOR DELIVERY ZONES (Fee defaults to 0 until Admin sets rates)
insert into public.delivery_zones (state, fee, estimated_days, is_active)
values
  ('Lagos', 0, '1-2 business days', true),
  ('FCT - Abuja', 0, '2-4 business days', true),
  ('Ogun', 0, '1-3 business days', true),
  ('Oyo', 0, '2-3 business days', true),
  ('Rivers', 0, '2-4 business days', true),
  ('Abia', 0, '3-5 business days', true),
  ('Adamawa', 0, '3-6 business days', true),
  ('Akwa Ibom', 0, '3-5 business days', true),
  ('Anambra', 0, '2-4 business days', true),
  ('Bauchi', 0, '3-6 business days', true),
  ('Bayelsa', 0, '3-5 business days', true),
  ('Benue', 0, '3-5 business days', true),
  ('Borno', 0, '4-6 business days', true),
  ('Cross River', 0, '3-5 business days', true),
  ('Delta', 0, '2-4 business days', true),
  ('Ebonyi', 0, '3-5 business days', true),
  ('Edo', 0, '2-4 business days', true),
  ('Ekiti', 0, '2-4 business days', true),
  ('Enugu', 0, '2-4 business days', true),
  ('Gombe', 0, '3-6 business days', true),
  ('Imo', 0, '3-5 business days', true),
  ('Jigawa', 0, '3-6 business days', true),
  ('Kaduna', 0, '2-5 business days', true),
  ('Kano', 0, '2-5 business days', true),
  ('Katsina', 0, '3-6 business days', true),
  ('Kebbi', 0, '3-6 business days', true),
  ('Kogi', 0, '2-4 business days', true),
  ('Kwara', 0, '2-4 business days', true),
  ('Nasarawa', 0, '2-4 business days', true),
  ('Niger', 0, '2-5 business days', true),
  ('Ondo', 0, '2-4 business days', true),
  ('Osun', 0, '2-3 business days', true),
  ('Plateau', 0, '3-5 business days', true),
  ('Sokoto', 0, '3-6 business days', true),
  ('Taraba', 0, '4-6 business days', true),
  ('Yobe', 0, '4-6 business days', true),
  ('Zamfara', 0, '3-6 business days', true)
on conflict (state) do nothing;
