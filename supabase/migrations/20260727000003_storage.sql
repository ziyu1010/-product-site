-- ============================================================================
-- Storage buckets for product & banner images. Public read, admin-only write.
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
