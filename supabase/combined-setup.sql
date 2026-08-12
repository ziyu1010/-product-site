-- ============================================================================
-- Combined migration for manual paste into Supabase SQL Editor.
-- Runs 0001 (schema) + 0002 (RLS) + 0003 (storage) + 0004 (future commerce)
-- in one go. Source of truth remains the individual files in
-- supabase/migrations/ — keep this file in sync if those change.
-- ============================================================================

-- ============================================================================
-- 0001_core_schema.sql
-- ============================================================================

create extension if not exists "pgcrypto";

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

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

create table public.tags (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  created_at timestamptz not null default now()
);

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

revoke select on public.products from anon;
grant select (
  id, name, slug, sku, category_id, price, sale_price, stock, safety_stock,
  short_description, description, specs, notes, is_active, is_new, is_hot,
  is_featured, created_at, updated_at
) on public.products to anon;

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

create table public.product_tags (
  product_id uuid not null references public.products (id) on delete cascade,
  tag_id uuid not null references public.tags (id) on delete cascade,
  primary key (product_id, tag_id)
);

create index idx_product_tags_tag_id on public.product_tags (tag_id);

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

create table public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 0002_rls_policies.sql
-- ============================================================================

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.prevent_role_self_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role <> old.role
     and current_setting('role', true) = 'authenticated'
     and not public.is_admin() then
    raise exception 'Only admins can change role';
  end if;
  return new;
end;
$$;

create trigger trg_prevent_role_self_escalation
  before update on public.profiles
  for each row execute function public.prevent_role_self_escalation();

alter table public.profiles enable row level security;

create policy "profiles_select_own_or_admin"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

create policy "profiles_update_own_or_admin"
  on public.profiles for update
  using (auth.uid() = id or public.is_admin());

create policy "profiles_admin_insert"
  on public.profiles for insert
  with check (public.is_admin());

create policy "profiles_admin_delete"
  on public.profiles for delete
  using (public.is_admin());

alter table public.categories enable row level security;

create policy "categories_public_read"
  on public.categories for select
  using (is_active = true or public.is_admin());

create policy "categories_admin_write"
  on public.categories for insert
  with check (public.is_admin());

create policy "categories_admin_update"
  on public.categories for update
  using (public.is_admin());

create policy "categories_admin_delete"
  on public.categories for delete
  using (public.is_admin());

alter table public.tags enable row level security;

create policy "tags_public_read"
  on public.tags for select
  using (true);

create policy "tags_admin_insert"
  on public.tags for insert
  with check (public.is_admin());

create policy "tags_admin_update"
  on public.tags for update
  using (public.is_admin());

create policy "tags_admin_delete"
  on public.tags for delete
  using (public.is_admin());

alter table public.products enable row level security;

create policy "products_public_read"
  on public.products for select
  using (is_active = true or public.is_admin());

create policy "products_admin_insert"
  on public.products for insert
  with check (public.is_admin());

create policy "products_admin_update"
  on public.products for update
  using (public.is_admin());

create policy "products_admin_delete"
  on public.products for delete
  using (public.is_admin());

alter table public.product_images enable row level security;

create policy "product_images_public_read"
  on public.product_images for select
  using (
    exists (
      select 1 from public.products p
      where p.id = product_images.product_id
        and (p.is_active = true or public.is_admin())
    )
  );

create policy "product_images_admin_insert"
  on public.product_images for insert
  with check (public.is_admin());

create policy "product_images_admin_update"
  on public.product_images for update
  using (public.is_admin());

create policy "product_images_admin_delete"
  on public.product_images for delete
  using (public.is_admin());

alter table public.product_variants enable row level security;

create policy "product_variants_public_read"
  on public.product_variants for select
  using (
    exists (
      select 1 from public.products p
      where p.id = product_variants.product_id
        and (p.is_active = true or public.is_admin())
    )
  );

create policy "product_variants_admin_insert"
  on public.product_variants for insert
  with check (public.is_admin());

create policy "product_variants_admin_update"
  on public.product_variants for update
  using (public.is_admin());

create policy "product_variants_admin_delete"
  on public.product_variants for delete
  using (public.is_admin());

alter table public.product_tags enable row level security;

create policy "product_tags_public_read"
  on public.product_tags for select
  using (
    exists (
      select 1 from public.products p
      where p.id = product_tags.product_id
        and (p.is_active = true or public.is_admin())
    )
  );

create policy "product_tags_admin_insert"
  on public.product_tags for insert
  with check (public.is_admin());

create policy "product_tags_admin_delete"
  on public.product_tags for delete
  using (public.is_admin());

alter table public.banners enable row level security;

create policy "banners_public_read"
  on public.banners for select
  using (is_active = true or public.is_admin());

create policy "banners_admin_insert"
  on public.banners for insert
  with check (public.is_admin());

create policy "banners_admin_update"
  on public.banners for update
  using (public.is_admin());

create policy "banners_admin_delete"
  on public.banners for delete
  using (public.is_admin());

alter table public.site_settings enable row level security;

create policy "site_settings_public_read"
  on public.site_settings for select
  using (true);

create policy "site_settings_admin_insert"
  on public.site_settings for insert
  with check (public.is_admin());

create policy "site_settings_admin_update"
  on public.site_settings for update
  using (public.is_admin());

create policy "site_settings_admin_delete"
  on public.site_settings for delete
  using (public.is_admin());

-- ============================================================================
-- 0003_storage.sql
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images', 'product-images', true, 5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'banner-images', 'banner-images', true, 5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

create policy "product_images_bucket_public_read"
  on storage.objects for select
  using (bucket_id = 'product-images');

create policy "product_images_bucket_admin_insert"
  on storage.objects for insert
  with check (bucket_id = 'product-images' and public.is_admin());

create policy "product_images_bucket_admin_update"
  on storage.objects for update
  using (bucket_id = 'product-images' and public.is_admin());

create policy "product_images_bucket_admin_delete"
  on storage.objects for delete
  using (bucket_id = 'product-images' and public.is_admin());

create policy "banner_images_bucket_public_read"
  on storage.objects for select
  using (bucket_id = 'banner-images');

create policy "banner_images_bucket_admin_insert"
  on storage.objects for insert
  with check (bucket_id = 'banner-images' and public.is_admin());

create policy "banner_images_bucket_admin_update"
  on storage.objects for update
  using (bucket_id = 'banner-images' and public.is_admin());

create policy "banner_images_bucket_admin_delete"
  on storage.objects for delete
  using (bucket_id = 'banner-images' and public.is_admin());

-- ============================================================================
-- 0004_future_commerce.sql
-- ============================================================================

create table public.cart (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete cascade,
  session_id text,
  status text not null default 'active' check (status in ('active', 'ordered', 'abandoned')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_cart_user_id on public.cart (user_id);
create index idx_cart_session_id on public.cart (session_id);

create trigger trg_cart_updated_at
  before update on public.cart
  for each row execute function public.set_updated_at();

create table public.cart_items (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references public.cart (id) on delete cascade,
  product_id uuid not null references public.products (id),
  variant_id uuid references public.product_variants (id),
  quantity integer not null check (quantity > 0),
  unit_price numeric(10, 2) not null check (unit_price >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_cart_items_cart_id on public.cart_items (cart_id);

create trigger trg_cart_items_updated_at
  before update on public.cart_items
  for each row execute function public.set_updated_at();

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_no text not null unique,
  user_id uuid references public.profiles (id),
  status text not null default 'pending'
    check (status in ('pending', 'paid', 'processing', 'shipped', 'completed', 'cancelled')),
  subtotal numeric(10, 2) not null default 0,
  shipping_fee numeric(10, 2) not null default 0,
  total numeric(10, 2) not null default 0,
  customer_name text,
  customer_phone text,
  customer_email text,
  shipping_address text,
  shipping_method text,
  payment_method text,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_orders_user_id on public.orders (user_id);
create index idx_orders_status on public.orders (status);

create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id),
  variant_id uuid references public.product_variants (id),
  product_name text not null,
  sku text,
  unit_price numeric(10, 2) not null,
  quantity integer not null check (quantity > 0),
  subtotal numeric(10, 2) not null,
  created_at timestamptz not null default now()
);

create index idx_order_items_order_id on public.order_items (order_id);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  method text not null check (method in ('linepay', 'credit_card', 'atm', 'bank_transfer')),
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed', 'refunded')),
  amount numeric(10, 2) not null,
  transaction_id text,
  paid_at timestamptz,
  raw_response jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_payments_order_id on public.payments (order_id);

create trigger trg_payments_updated_at
  before update on public.payments
  for each row execute function public.set_updated_at();

create table public.shipping (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  method text not null check (method in ('home_delivery', 'cvs_pickup', 'self_pickup')),
  carrier text,
  tracking_no text,
  recipient_name text,
  recipient_phone text,
  address text,
  cvs_store_name text,
  cvs_store_id text,
  status text not null default 'pending' check (status in ('pending', 'shipped', 'delivered')),
  shipped_at timestamptz,
  delivered_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_shipping_order_id on public.shipping (order_id);

create trigger trg_shipping_updated_at
  before update on public.shipping
  for each row execute function public.set_updated_at();

alter table public.cart enable row level security;
alter table public.cart_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.shipping enable row level security;

create policy "cart_admin_all" on public.cart for all using (public.is_admin()) with check (public.is_admin());
create policy "cart_items_admin_all" on public.cart_items for all using (public.is_admin()) with check (public.is_admin());
create policy "orders_admin_all" on public.orders for all using (public.is_admin()) with check (public.is_admin());
create policy "order_items_admin_all" on public.order_items for all using (public.is_admin()) with check (public.is_admin());
create policy "payments_admin_all" on public.payments for all using (public.is_admin()) with check (public.is_admin());
create policy "shipping_admin_all" on public.shipping for all using (public.is_admin()) with check (public.is_admin());
