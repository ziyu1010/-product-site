-- ============================================================================
-- Core schema: profiles, categories, products, images, variants, tags, banners,
-- site_settings. Run in the Supabase SQL editor or via `supabase db push`.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- updated_at helper
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- profiles (1:1 with auth.users)
-- ----------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'customer' check (role in ('admin', 'customer')),
  full_name text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Auto-create a profile row whenever a new auth user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, role, full_name)
  values (new.id, 'customer', new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- categories
-- ----------------------------------------------------------------------------
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_categories_sort_order on public.categories (sort_order);
create index idx_categories_is_active on public.categories (is_active);

create trigger trg_categories_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- tags
-- ----------------------------------------------------------------------------
create table public.tags (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- products
-- ----------------------------------------------------------------------------
create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  sku text unique,
  category_id uuid references public.categories (id) on delete set null,
  price numeric(10, 2) not null check (price >= 0),
  sale_price numeric(10, 2) check (sale_price is null or sale_price >= 0),
  cost numeric(10, 2) check (cost is null or cost >= 0),
  stock integer not null default 0 check (stock >= 0),
  safety_stock integer not null default 0 check (safety_stock >= 0),
  short_description text,
  description text,
  specs jsonb not null default '[]'::jsonb,
  notes text,
  is_active boolean not null default true,
  is_new boolean not null default false,
  is_hot boolean not null default false,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint sale_price_lte_price check (sale_price is null or sale_price <= price)
);

create index idx_products_category_id on public.products (category_id);
create index idx_products_is_active on public.products (is_active);
create index idx_products_is_new on public.products (is_new) where is_new = true;
create index idx_products_is_hot on public.products (is_hot) where is_hot = true;
create index idx_products_is_featured on public.products (is_featured) where is_featured = true;
create index idx_products_created_at on public.products (created_at desc);
create index idx_products_name_trgm on public.products using gin (to_tsvector('simple', name));

create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- Only expose cost to admins (defense in depth alongside RLS).
revoke select on public.products from anon;
grant select (
  id, name, slug, sku, category_id, price, sale_price, stock, safety_stock,
  short_description, description, specs, notes, is_active, is_new, is_hot,
  is_featured, created_at, updated_at
) on public.products to anon;

-- ----------------------------------------------------------------------------
-- product_images
-- ----------------------------------------------------------------------------
create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  url text not null,
  storage_path text not null,
  alt_text text,
  is_cover boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index idx_product_images_product_id on public.product_images (product_id, sort_order);

-- ----------------------------------------------------------------------------
-- product_variants (future-ready: e.g. color / size combinations)
-- ----------------------------------------------------------------------------
create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  name text not null,
  sku text unique,
  price numeric(10, 2) check (price is null or price >= 0),
  stock integer not null default 0 check (stock >= 0),
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_product_variants_product_id on public.product_variants (product_id);

create trigger trg_product_variants_updated_at
  before update on public.product_variants
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- product_tags (many-to-many)
-- ----------------------------------------------------------------------------
create table public.product_tags (
  product_id uuid not null references public.products (id) on delete cascade,
  tag_id uuid not null references public.tags (id) on delete cascade,
  primary key (product_id, tag_id)
);

create index idx_product_tags_tag_id on public.product_tags (tag_id);

-- ----------------------------------------------------------------------------
-- banners
-- ----------------------------------------------------------------------------
create table public.banners (
  id uuid primary key default gen_random_uuid(),
  title text,
  subtitle text,
  image_url text not null,
  storage_path text,
  link_url text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_banners_is_active on public.banners (is_active);
create index idx_banners_sort_order on public.banners (sort_order);

create trigger trg_banners_updated_at
  before update on public.banners
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- site_settings (key/value, so new settings never need a migration)
-- ----------------------------------------------------------------------------
create table public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();
