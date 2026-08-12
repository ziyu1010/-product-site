-- ============================================================================
-- Future commerce scaffold: cart, orders, payments, shipping.
-- Not wired into the UI yet — v1 ships without checkout. These tables exist
-- so the schema doesn't need breaking changes when checkout is built later.
-- RLS is locked to admin-only for now; ownership-based policies (customer can
-- read/write their own cart & orders) will be added alongside that feature.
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

-- ----------------------------------------------------------------------------
-- RLS: admin-only until checkout ships.
-- ----------------------------------------------------------------------------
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
