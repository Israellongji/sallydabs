-- ============================================================================
-- SallyDabs (Nature's Foods) — Complete Supabase PostgreSQL Schema
-- Run this script in your Supabase Dashboard > SQL Editor
-- ============================================================================

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- 1. PRODUCTS CATALOG
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  category text not null check (category in ('syrup', 'powder', 'bundle')),
  unit_label text not null, -- e.g. 'Bottle (500g Jar)', 'Squeeze Bottle (100ml)', 'Pouch (500g)'
  description text not null default '',
  price_ngn numeric(12, 2) not null default 0,
  cost_ngn numeric(12, 2) not null default 0,
  image_url text not null default '/images/syrup-jars-dates.jpg',
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. ORDERS & REQUESTS
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  delivery_address text not null,
  city text not null default '',
  state text not null default '',
  notes text not null default '',
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'processing', 'delivered', 'cancelled')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'paid', 'partial')),
  subtotal_ngn numeric(12, 2) not null default 0,
  delivery_fee_ngn numeric(12, 2) not null default 0,
  total_ngn numeric(12, 2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  category text not null check (category in ('syrup', 'powder', 'bundle')),
  unit_label text not null,
  quantity int not null check (quantity > 0),
  unit_price_ngn numeric(12, 2) not null default 0,
  line_total_ngn numeric(12, 2) not null default 0,
  created_at timestamptz not null default now()
);

-- 3. PRODUCTION BATCHES (Track bottles & powder packs made)
create table if not exists public.production_batches (
  id uuid primary key default gen_random_uuid(),
  batch_code text unique not null,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  category text not null check (category in ('syrup', 'powder', 'bundle')),
  quantity_made int not null check (quantity_made >= 0),
  unit_cost_ngn numeric(12, 2) not null default 0,
  production_date date not null default current_date,
  best_before_date date,
  notes text not null default '',
  created_at timestamptz not null default now()
);

-- 4. INVOICES & RECEIPTS
create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  invoice_number text unique not null,
  receipt_number text,
  order_id uuid references public.orders(id) on delete set null,
  customer_name text not null,
  customer_email text not null default '',
  customer_phone text not null default '',
  customer_address text not null default '',
  items jsonb not null default '[]'::jsonb, -- [{ description, quantity, unit_price, total }]
  subtotal_ngn numeric(12, 2) not null default 0,
  discount_ngn numeric(12, 2) not null default 0,
  delivery_fee_ngn numeric(12, 2) not null default 0,
  apply_vat boolean not null default false,
  vat_rate numeric(5, 4) not null default 0.075,
  vat_ngn numeric(12, 2) not null default 0,
  total_ngn numeric(12, 2) not null default 0,
  status text not null default 'draft' check (status in ('draft', 'sent', 'paid', 'overdue', 'cancelled')),
  payment_method text not null default 'Bank Transfer',
  issue_date date not null default current_date,
  due_date date,
  paid_at timestamptz,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. FINANCES (INCOME & EXPENSES)
create table if not exists public.finances (
  id uuid primary key default gen_random_uuid(),
  entry_type text not null check (entry_type in ('income', 'expense')),
  category text not null,
  description text not null,
  amount_ngn numeric(12, 2) not null check (amount_ngn >= 0),
  entry_date date not null default current_date,
  reference text not null default '',
  vat_included boolean not null default false,
  tax_deductible boolean not null default true,
  order_id uuid references public.orders(id) on delete set null,
  invoice_id uuid references public.invoices(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 6. NEWS & UPDATES (Managed in Admin, displayed on Public Site)
create table if not exists public.news_posts (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  excerpt text not null default '',
  content text not null default '',
  cover_image text not null default '/images/outdoor-showcase.jpg',
  published boolean not null default true,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 7. GALLERY ITEMS (Managed in Admin, displayed on Public Site)
create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  caption text not null default '',
  category text not null default 'products', -- products, kitchen, lifestyle, events
  image_url text not null,
  sort_order int not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now()
);

-- 8. IN-APP NOTIFICATIONS
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  message text not null,
  type text not null default 'order', -- order, batch, finance, system
  link text not null default '/admin/orders',
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- 9. WEB PUSH SUBSCRIPTIONS (for PWA PC & Mobile Push Alerts)
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  endpoint text unique not null,
  p256dh text not null,
  auth text not null,
  user_agent text not null default '',
  created_at timestamptz not null default now()
);

-- 10. BUSINESS SETTINGS (Bank details, Tax preferences, CEO bio/photo override)
create table if not exists public.business_settings (
  id text primary key default 'default',
  business_name text not null default 'SallyDabs (Nature''s Foods)',
  ceo_name text not null default 'Salome Best (Sally)',
  ceo_bio text not null default '',
  ceo_image_url text not null default '/images/sally1.jpg',
  bank_name text not null default '',
  account_name text not null default 'SallyDabs / Salome Best',
  account_number text not null default '',
  tin_number text not null default '',
  entity_type text not null default 'sole_proprietor' check (entity_type in ('sole_proprietor', 'company')),
  annual_rent_ngn numeric(12, 2) not null default 0,
  annual_pension_ngn numeric(12, 2) not null default 0,
  vat_registered boolean not null default false,
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.production_batches enable row level security;
alter table public.invoices enable row level security;
alter table public.finances enable row level security;
alter table public.news_posts enable row level security;
alter table public.gallery_items enable row level security;
alter table public.notifications enable row level security;
alter table public.push_subscriptions enable row level security;
alter table public.business_settings enable row level security;

-- Public read access for storefront catalog, news, gallery & public business settings
create policy "Public can read active products" on public.products for select using (is_active = true);
create policy "Public can read published news" on public.news_posts for select using (published = true);
create policy "Public can read visible gallery" on public.gallery_items for select using (is_visible = true);
create policy "Public can read business settings" on public.business_settings for select using (true);

-- Authenticated admin full access across all tables
create policy "Admins manage products" on public.products for all to authenticated using (true) with check (true);
create policy "Admins manage orders" on public.orders for all to authenticated using (true) with check (true);
create policy "Admins manage order_items" on public.order_items for all to authenticated using (true) with check (true);
create policy "Admins manage batches" on public.production_batches for all to authenticated using (true) with check (true);
create policy "Admins manage invoices" on public.invoices for all to authenticated using (true) with check (true);
create policy "Admins manage finances" on public.finances for all to authenticated using (true) with check (true);
create policy "Admins manage news" on public.news_posts for all to authenticated using (true) with check (true);
create policy "Admins manage gallery" on public.gallery_items for all to authenticated using (true) with check (true);
create policy "Admins manage notifications" on public.notifications for all to authenticated using (true) with check (true);
create policy "Admins manage push_subscriptions" on public.push_subscriptions for all to authenticated using (true) with check (true);
create policy "Admins manage settings" on public.business_settings for all to authenticated using (true) with check (true);

-- Enable Realtime on notifications & orders for live Admin alerts
alter publication supabase_realtime add table public.notifications;
alter publication supabase_realtime add table public.orders;

-- ============================================================================
-- SEED DEFAULT DATA (Safe idempotent inserts)
-- ============================================================================
insert into public.business_settings (id, business_name, ceo_name, ceo_bio, ceo_image_url)
values (
  'default',
  'SallyDabs (Nature''s Foods)',
  'Salome Best (Sally)',
  'Born and raised in Jos, Plateau State, Salome Best (popularly known as Sally) holds a B.Sc. in Biochemistry from the University of Jos and an M.Sc. in Biotechnology from the Nigerian Defence Academy (NDA), Kaduna. Combining her scientific background with her passion for wholesome nutrition, she founded SallyDabs after discovering the potential of pure Dabino processing from a cousin visiting Jos. A dedicated Nestlé professional, proud member of Koinonia Global Ministry, lover of gold jewelry, and devoted cousin to Pamela, Sally pours her heart into helping over 200 happy customers live healthier lives.',
  '/images/sally1.jpg'
) on conflict (id) do nothing;

insert into public.products (slug, name, category, unit_label, description, price_ngn, cost_ngn, image_url, sort_order)
values
  (
    'date-syrup-500g-jar',
    'Nature''s Pure Date Syrup — Classic Glass Jar',
    'syrup',
    '500g Glass Jar (Bottle)',
    '100% natural Phoenix dactylifera date syrup made solely from sun-ripened dates and pure water. Zero refined sugar, zero preservatives. Rich caramel notes perfect for pancakes, tea, smoothies, and baking.',
    7000,
    3200,
    '/images/IMG_5157.jpg',
    1
  ),
  (
    'date-syrup-100ml-squeeze',
    'Nature''s Pure Date Syrup — Travel Squeeze Bottle',
    'syrup',
    '100ml Squeeze Bottle',
    'Convenient pocket-friendly 100ml squeeze bottle of our signature 100% organic Dabino date syrup. Easy-pour cap for breakfast tables, lunchboxes, and travel.',
    1400,
    700,
    '/images/syrup-family-bottles.jpg',
    2
  ),
  (
    'date-powder-500g-pouch',
    'Nature''s Certified Organic Dates Powder (Dabino)',
    'powder',
    '500g Stand-Up Pouch (Pack)',
    'Finely milled, 100% pure dehydrated dates powder (Dabino). Naturally sweet, fiber-rich whole-food sugar replacement for pap (ogi), oatmeal, baby cereals, pastries, and spiced lattes.',
    5000,
    2300,
    '/images/date-powder-pouch.jpg',
    3
  ),
  (
    'sallydabs-wellness-combo',
    'SallyDabs Kitchen Duo (Syrup Jar + Powder Pouch)',
    'bundle',
    'Combo Pack (1 Jar + 1 Pack)',
    'The complete natural sweetener pantry set: one 500g glass jar of Nature''s Date Syrup paired with one 500g stand-up pouch of Organic Dates Powder.',
    10000,
    5200,
    '/images/outdoor-showcase.jpg',
    4
  )
on conflict (slug) do nothing;

insert into public.gallery_items (title, caption, category, image_url, sort_order)
values
  ('Date Syrup Surrounded by Fresh Dabino', 'Nature''s Date Syrup glass jar nestled among fresh ripe yellow and red dates.', 'products', '/images/IMG_5157.jpg', 1),
  ('Pure Phoenix Dactylifera Craft', 'Close-up of our sealed Nature''s Date Syrup bottle and harvest-fresh dates.', 'products', '/images/IMG_5158.jpg', 2),
  ('Wholesome Morning Bowl with Date Powder', 'Warm breakfast bowl topped with SallyDabs Date Powder, milk, and fresh strawberries.', 'lifestyle', '/images/IMG_5159.jpg', 3),
  ('Nature''s Date Syrup Glass Jars', 'Freshly sealed jars alongside whole Dabino dates.', 'products', '/images/syrup-jars-dates.jpg', 4),
  ('Certified Organic Dates Powder', 'Our signature green stand-up pouch — no additives, no preservatives.', 'products', '/images/date-powder-pouch.jpg', 5),
  ('Full Syrup Family Lineup', 'Available in classic 500g glass jars and handy 100ml squeeze bottles.', 'products', '/images/syrup-family-bottles.jpg', 6),
  ('Golden Drizzle Over Pancakes', 'Rich natural caramel flavour without a single grain of refined sugar.', 'lifestyle', '/images/hero-drizzle.jpg', 7),
  ('Velvety Dabino Date Powder', 'Fine-milled date sugar ready for morning tea, lattes, and baking.', 'lifestyle', '/images/date-powder-bowl.jpg', 8),
  ('Sun-Ripened Dates Harvest', 'Carefully selected Phoenix dactylifera dates — the sole ingredient.', 'kitchen', '/images/dates-harvest.jpg', 9),
  ('Outdoor Product Showcase', 'TF Nature''s Foods — crafted proudly in Nigeria.', 'events', '/images/outdoor-showcase.jpg', 10),
  ('Nutrition & Purity Promise', 'Dates & Water only — rich in potassium, dietary fiber, and natural antioxidants.', 'products', '/images/syrup-nutrition-label.jpg', 11)
on conflict do nothing;

insert into public.news_posts (slug, title, excerpt, content, cover_image, published)
values
  (
    'welcome-to-sallydabs-online',
    'SallyDabs Launches Direct Online Ordering Across Nigeria',
    'Order Nature''s Pure Date Syrup and Certified Organic Dates Powder directly from our kitchen to your doorstep.',
    'We are thrilled to unveil the new SallyDabs digital storefront! Whether you are stocking your family pantry with our 500g glass jars of pure Dabino syrup, grabbing our handy 100ml squeeze bottles, or baking with our finely milled Dates Powder, placing an order takes less than a minute.\n\nEvery batch is lovingly prepared under the watchful care of our founder, Salome Best (Sally), ensuring 100% pure dates with zero refined sugar, zero artificial colours, and zero preservatives.',
    '/images/outdoor-showcase.jpg',
    true
  ),
  (
    'why-switch-from-refined-sugar-to-dabino',
    '5 Everyday Ways to Replace Refined Sugar with Date Syrup & Powder',
    'From morning pap and pancakes to smoothies and cakes, discover how Dabino transforms your daily meals.',
    'Refined white sugar adds empty calories without nutrients. Our pure Date Syrup and Date Powder retain the natural potassium, iron, magnesium, and dietary fiber of whole Phoenix dactylifera dates.\n\n1. Swirl Date Syrup over warm pancakes, waffles, or yoghurt.\n2. Stir a spoonful of Date Powder into children''s pap (ogi), custard, or oatmeal.\n3. Sweeten zobo, smoothies, and iced coffee with zero bitterness.\n4. Bake healthier banana bread and chin-chin using Date Powder 1:1 for brown sugar.\n5. Drizzle over roasted plantain or fruit bowls for a gourmet finish.',
    '/images/hero-drizzle.jpg',
    true
  )
on conflict (slug) do nothing;
