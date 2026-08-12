# Supabase 設定步驟

1. 到 [supabase.com](https://supabase.com) 建立新專案。
2. 在 Project Settings > API 取得 `Project URL`、`anon public key`、`service_role key`，
   填入專案根目錄的 `.env.local`（複製 `.env.local.example`）。
3. 在 Supabase Dashboard 的 SQL Editor 中，依序執行 `supabase/migrations/` 內的檔案
   （檔名已按順序編號，`0001` 建表 → `0002` RLS → `0003` Storage → `0004` 未來訂單骨架）。
   若已安裝 Supabase CLI，也可以用 `supabase db push`。
4. （選用）執行 `supabase/seed.sql` 建立示範商品資料。
5. 建立第一個管理員帳號：
   - 到 Authentication > Users 新增一個使用者（或讓該 email 自行註冊）。
   - 該使用者登入後會自動在 `profiles` 建立一筆 `role = 'customer'` 的資料
     （由 `handle_new_user` trigger 建立）。
   - 到 SQL Editor 執行以下指令，把該帳號升級為管理員：
     ```sql
     update public.profiles set role = 'admin' where id = '<user-uuid>';
     ```
6. 完成後即可用該帳號登入 `/admin/login` 進入後台。

## Storage buckets

- `product-images`：商品圖片，公開讀取，僅管理員可寫入。
- `banner-images`：首頁 Banner 圖片，公開讀取，僅管理員可寫入。

兩者皆由 `0003_storage.sql` 自動建立，檔案大小限制 5MB，只允許 jpeg/png/webp（+ product-images 額外允許 gif）。
