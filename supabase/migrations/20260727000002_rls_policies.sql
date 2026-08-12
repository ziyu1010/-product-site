-- ============================================================================
-- Row Level Security: public visitors can only read published content;
-- only admins (profiles.role = 'admin') can write.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- is_admin() helper — security definer so it can read profiles without
-- being blocked by profiles' own RLS (avoids infinite recursion).
-- ----------------------------------------------------------------------------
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

-- Prevent a non-admin from promoting themselves via profiles.update.
-- Only restrict this for the `authenticated` Postgres role (i.e. requests
-- made through the app as a logged-in end user) — direct SQL Editor access
-- (role `postgres`) and the service_role key must still be able to set the
-- very first admin, since is_admin() is false for everyone until then.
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

-- ----------------------------------------------------------------------------
-- profiles
-- ----------------------------------------------------------------------------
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

-- ----------------------------------------------------------------------------
-- categories
-- ----------------------------------------------------------------------------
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

-- ----------------------------------------------------------------------------
-- tags
-- ----------------------------------------------------------------------------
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

-- ----------------------------------------------------------------------------
-- products
-- ----------------------------------------------------------------------------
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

-- ----------------------------------------------------------------------------
-- product_images
-- ----------------------------------------------------------------------------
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

-- ----------------------------------------------------------------------------
-- product_variants
-- ----------------------------------------------------------------------------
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

-- ----------------------------------------------------------------------------
-- product_tags
-- ----------------------------------------------------------------------------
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

-- ----------------------------------------------------------------------------
-- banners
-- ----------------------------------------------------------------------------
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

-- ----------------------------------------------------------------------------
-- site_settings
-- ----------------------------------------------------------------------------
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
