-- ============================================================================
-- Demo data: categories, tags, products, images, banners, site settings.
-- Run after the migrations. Product images use picsum.photos placeholders —
-- replace them with real photos via the admin panel once available.
-- ============================================================================

insert into public.categories (name, slug, description, sort_order, is_active) values
('鍋具', 'pans', '平底鍋、炒鍋等廚房鍋具', 1, true),
('保溫杯具', 'tumblers', '保溫杯、保溫瓶', 2, true),
('快煮壺', 'kettles', '快煮壺、電熱水壺', 3, true),
('清潔用品', 'cleaning', '居家清潔相關用品', 4, true),
('食品', 'food', '嚴選食品雜貨', 5, true),
('居家用品', 'home-goods', '生活居家小物', 6, true)
on conflict (slug) do nothing;

insert into public.tags (name, slug) values
('熱銷', 'hot-sale'),
('新品上市', 'new-arrival'),
('送禮首選', 'gift-choice'),
('廚房必備', 'kitchen-essential'),
('質感生活', 'quality-life')
on conflict (slug) do nothing;

insert into public.products
  (name, slug, sku, category_id, price, sale_price, cost, stock, safety_stock,
   short_description, description, specs, notes, is_active, is_new, is_hot, is_featured)
values
(
  '316不鏽鋼平底鍋 28cm', 'stainless-frying-pan-28', 'PAN-316-28',
  (select id from public.categories where slug = 'pans'),
  1980, 1580, 900, 25, 5,
  '316不鏽鋼鍋身，均勻導熱，煎煮炒炸一鍋搞定。',
  '採用食品級316不鏽鋼打造，複合金屬底層設計，加熱迅速且均勻，無塗層更耐用不易刮傷，適合各種爐具使用，包含IH爐。',
  '[{"label":"材質","value":"316不鏽鋼"},{"label":"尺寸","value":"28cm"},{"label":"適用爐具","value":"瓦斯爐、IH爐、電陶爐"}]'::jsonb,
  '初次使用請先以中小火乾燒開鍋，並用少量油潤鍋。',
  true, true, true, true
),
(
  '麥飯石不沾平底鍋 26cm', 'maifan-stone-frying-pan-26', 'PAN-MFS-26',
  (select id from public.categories where slug = 'pans'),
  890, null, 420, 3, 5,
  '麥飯石塗層不沾鍋，少油煎煮更健康。',
  '鍋面採用麥飯石礦物塗層，天然不沾效果佳，減少用油量，清洗方便，搭配人體工學把手，長時間料理也不費力。',
  '[{"label":"材質","value":"鋁合金 + 麥飯石塗層"},{"label":"尺寸","value":"26cm"},{"label":"適用爐具","value":"瓦斯爐、電陶爐"}]'::jsonb,
  '請避免使用金屬鍋鏟，以延長塗層壽命。',
  true, false, true, false
),
(
  '鑄鐵牛排煎鍋 24cm', 'cast-iron-steak-pan-24', 'PAN-CI-24',
  (select id from public.categories where slug = 'pans'),
  1280, null, 650, 0, 5,
  '厚實鑄鐵鍋身，鎖住肉汁，煎出完美焦度。',
  '傳統鑄鐵工藝製造，蓄熱力強、受熱均勻，適合煎牛排、烤蔬菜，越用越順手，正確保養可使用多年。',
  '[{"label":"材質","value":"鑄鐵"},{"label":"尺寸","value":"24cm"},{"label":"重量","value":"約2.3kg"}]'::jsonb,
  '使用後請立即清潔並擦乾，避免生鏽。',
  true, false, false, false
),
(
  '真空保溫杯 500ml', 'vacuum-tumbler-500', 'CUP-VAC-500',
  (select id from public.categories where slug = 'tumblers'),
  690, 550, 280, 60, 10,
  '雙層真空技術，冷熱皆宜，保溫長達12小時。',
  '採用食品級304不鏽鋼內膽，雙層真空隔熱設計，有效維持飲品溫度，杯口設計防漏好攜帶，是通勤與運動的最佳夥伴。',
  '[{"label":"容量","value":"500ml"},{"label":"材質","value":"304不鏽鋼"},{"label":"保溫效果","value":"12小時保溫 / 24小時保冷"}]'::jsonb,
  null,
  true, true, false, false
),
(
  '兒童安全保溫杯 350ml', 'kids-safety-tumbler-350', 'CUP-KID-350',
  (select id from public.categories where slug = 'tumblers'),
  480, null, 210, 40, 10,
  '專為兒童設計，附防滑握把與吸管蓋。',
  '杯身輕巧好握，搭配防滑矽膠握把與兩用杯蓋（吸管╱直飲），符合兒童安全標準，陪伴孩子安心喝水。',
  '[{"label":"容量","value":"350ml"},{"label":"材質","value":"304不鏽鋼 + 食品級矽膠"}]'::jsonb,
  '建議家長陪同兒童使用，避免燙口。',
  true, false, false, false
),
(
  '大容量運動保溫瓶 1000ml', 'sports-bottle-1000', 'CUP-SPT-1000',
  (select id from public.categories where slug = 'tumblers'),
  780, 680, 350, 15, 5,
  '大容量瓶身，運動、露營、登山都適用。',
  '1000ml大容量設計，一次補滿一天所需水分，寬口好清洗，提把設計方便攜帶，適合運動、露營等戶外場合。',
  '[{"label":"容量","value":"1000ml"},{"label":"材質","value":"304不鏽鋼"}]'::jsonb,
  null,
  true, false, true, true
),
(
  '316不鏽鋼快煮壺 1.5L', 'stainless-kettle-1500', 'KET-316-1500',
  (select id from public.categories where slug = 'kettles'),
  990, null, 480, 20, 5,
  '304不鏽鋼內膽，快速煮沸，居家辦公皆適用。',
  '大功率設計，快速將水煮沸，內膽採食品級不鏽鋼材質，無異味殘留，自動斷電保護更安心。',
  '[{"label":"容量","value":"1.5L"},{"label":"材質","value":"304不鏽鋼"},{"label":"功率","value":"1500W"}]'::jsonb,
  '首次使用請先煮沸清水一次再倒棄。',
  true, true, false, false
),
(
  '玻璃快煮壺 1.2L', 'glass-kettle-1200', 'KET-GLS-1200',
  (select id from public.categories where slug = 'kettles'),
  850, 699, 400, 8, 5,
  '耐熱玻璃壺身，煮水過程一目了然。',
  '採用高硼矽耐熱玻璃製成，透明壺身可清楚觀察水量與沸騰狀態，搭配LED指示燈與防乾燒保護裝置。',
  '[{"label":"容量","value":"1.2L"},{"label":"材質","value":"高硼矽玻璃"},{"label":"功率","value":"1200W"}]'::jsonb,
  null,
  true, false, true, false
),
(
  '天然橄欖皂洗碗精 1000ml', 'olive-dish-soap-1000', 'CLN-OLV-1000',
  (select id from public.categories where slug = 'cleaning'),
  280, null, 110, 100, 20,
  '植物性配方，溫和洗淨不傷手。',
  '採用天然橄欖油皂化配方，有效去除油污，親膚溫和不刺激，適合餐具、蔬果清洗使用。',
  '[{"label":"容量","value":"1000ml"},{"label":"成分","value":"植物性界面活性劑"}]'::jsonb,
  null,
  true, false, false, false
),
(
  '除菌噴霧 500ml', 'sanitizing-spray-500', 'CLN-SAN-500',
  (select id from public.categories where slug = 'cleaning'),
  220, 180, 90, 50, 10,
  '居家除菌好幫手，安心噴灑不殘留。',
  '快速除菌配方，適用於居家各種表面清潔，噴灑後無需擦拭，清爽不黏膩，適合廚房、玄關、桌面等處使用。',
  '[{"label":"容量","value":"500ml"},{"label":"使用方式","value":"直接噴灑"}]'::jsonb,
  '請避免直接噴灑於眼睛及傷口部位。',
  true, false, true, false
),
(
  '廚房去油污清潔劑 750ml', 'kitchen-degreaser-750', 'CLN-DEG-750',
  (select id from public.categories where slug = 'cleaning'),
  199, null, 85, 0, 10,
  '強效分解油污，廚房清潔一瓶搞定。',
  '專為廚房重油污設計，噴灑靜置後輕鬆擦拭即可去除頑固油漬，適用於瓦斯爐、抽油煙機、流理台等表面。',
  '[{"label":"容量","value":"750ml"}]'::jsonb,
  null,
  true, false, false, false
),
(
  '精選綜合堅果禮盒', 'mixed-nuts-gift-box', 'FOD-NUT-BOX',
  (select id from public.categories where slug = 'food'),
  590, 499, 260, 30, 5,
  '嚴選多國堅果，無調味更健康，送禮自用皆宜。',
  '精選核桃、腰果、杏仁等多種堅果，原味烘焙不額外調味，保留食材原始風味，獨立小包裝方便攜帶分享。',
  '[{"label":"淨重","value":"600g（20包 x 30g）"},{"label":"保存方式","value":"常溫陰涼處保存"}]'::jsonb,
  '堅果類製品，過敏體質請留意成分標示。',
  true, true, false, true
),
(
  '手工燕麥餅乾禮盒', 'oatmeal-cookie-box', 'FOD-CKI-BOX',
  (select id from public.categories where slug = 'food'),
  380, null, 160, 25, 5,
  '手工烘焙燕麥餅乾，酥脆香甜不甜膩。',
  '嚴選優質燕麥與奶油手工烘焙，口感酥脆，甜度適中，是下午茶與送禮的絕佳選擇。',
  '[{"label":"淨重","value":"300g"},{"label":"保存期限","value":"常溫30天"}]'::jsonb,
  '本產品含麩質、乳製品成分。',
  true, false, false, false
),
(
  '純棉舒眠毛巾組', 'cotton-towel-set', 'HOM-TWL-SET',
  (select id from public.categories where slug = 'home-goods'),
  450, 390, 190, 45, 10,
  '純棉材質，柔軟親膚，吸水力強。',
  '100%純棉製成，觸感柔軟親膚，吸水性佳且快乾，兩入組合包含浴巾與毛巾各一，居家送禮兩相宜。',
  '[{"label":"材質","value":"100%純棉"},{"label":"組合","value":"浴巾 x1、毛巾 x1"}]'::jsonb,
  null,
  true, false, true, false
),
(
  '收納整理箱 45L', 'storage-box-45l', 'HOM-BOX-45',
  (select id from public.categories where slug = 'home-goods'),
  690, null, 300, 12, 5,
  '大容量收納箱，堆疊設計節省空間。',
  '45L大容量設計，可收納衣物、雜物等居家用品，箱體堅固耐用，可堆疊擺放，有效利用居家收納空間。',
  '[{"label":"容量","value":"45L"},{"label":"材質","value":"PP塑料"}]'::jsonb,
  null,
  true, true, false, false
),
(
  '香氛擴香瓶組', 'aroma-diffuser-set', 'HOM-ARM-SET',
  (select id from public.categories where slug = 'home-goods'),
  520, null, 220, 20, 5,
  '天然精油擴香，為居家空間增添香氣。',
  '採用天然植物精油調製，搭配藤枝緩慢釋放香氣，無需插電，為居家、辦公空間帶來清新宜人的氛圍。',
  '[{"label":"容量","value":"150ml"},{"label":"香調","value":"清新柑橘"}]'::jsonb,
  '請置於孩童與寵物不易碰觸之處。',
  true, false, false, true
)
on conflict (slug) do nothing;

-- Two placeholder images per product (first one becomes the cover).
insert into public.product_images (product_id, url, storage_path, alt_text, is_cover, sort_order)
select
  p.id,
  'https://picsum.photos/seed/' || p.slug || '-' || gs || '/800/800',
  'demo/' || p.slug || '-' || gs || '.jpg',
  p.name,
  gs = 1,
  gs - 1
from public.products p
cross join generate_series(1, 2) as gs
where not exists (
  select 1 from public.product_images pi where pi.product_id = p.id
);

insert into public.product_tags (product_id, tag_id)
select p.id, t.id
from public.products p
join public.tags t on (p.slug, t.slug) in (
  ('stainless-frying-pan-28', 'kitchen-essential'),
  ('stainless-frying-pan-28', 'hot-sale'),
  ('maifan-stone-frying-pan-26', 'kitchen-essential'),
  ('vacuum-tumbler-500', 'quality-life'),
  ('vacuum-tumbler-500', 'new-arrival'),
  ('sports-bottle-1000', 'hot-sale'),
  ('stainless-kettle-1500', 'kitchen-essential'),
  ('glass-kettle-1200', 'hot-sale'),
  ('mixed-nuts-gift-box', 'gift-choice'),
  ('mixed-nuts-gift-box', 'new-arrival'),
  ('cotton-towel-set', 'gift-choice'),
  ('cotton-towel-set', 'quality-life'),
  ('aroma-diffuser-set', 'quality-life')
)
on conflict do nothing;

insert into public.banners (title, subtitle, image_url, storage_path, link_url, sort_order, is_active)
values
('夏季廚房用品特搜', '嚴選鍋具、快煮壺，居家生活更輕鬆', 'https://picsum.photos/seed/banner-kitchen/1600/700', 'demo/banner-kitchen.jpg', '/products?flag=sale', 0, true),
('本季新品上市', '新品搶先看，質感生活從這裡開始', 'https://picsum.photos/seed/banner-newarrival/1600/700', 'demo/banner-newarrival.jpg', '/products?flag=new', 1, true)
on conflict do nothing;

insert into public.site_settings (key, value) values
('site_name', '"生活選物"'),
('site_description', '"精選多種生活用品，簡約質感、一站購足。"'),
('contact_phone', '"02-1234-5678"'),
('contact_email', '"service@example.com"'),
('contact_line_id', '"@livingpicks"'),
('contact_address', '"台北市中正區重慶南路一段1號"'),
('footer_note', '"商品圖片僅供參考，實際商品以到貨為準。"')
on conflict (key) do update set value = excluded.value;
