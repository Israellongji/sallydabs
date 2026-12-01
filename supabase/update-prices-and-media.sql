-- Run this in Supabase SQL Editor if you already ran schema.sql earlier
-- Updates product prices, CEO portrait, and adds the new gallery images

update public.products
set price_ngn = 7000, cost_ngn = 3200, image_url = '/images/IMG_5157.jpg'
where slug = 'date-syrup-500g-jar';

update public.products
set price_ngn = 1400, cost_ngn = 700
where slug = 'date-syrup-100ml-squeeze';

update public.products
set price_ngn = 5000, cost_ngn = 2300
where slug = 'date-powder-500g-pouch';

update public.products
set price_ngn = 10000, cost_ngn = 5200
where slug = 'sallydabs-wellness-combo';

update public.business_settings
set
  ceo_image_url = '/images/sally1.jpg',
  ceo_bio = 'Born and raised in Jos, Plateau State, Salome Best (popularly known as Sally) holds a B.Sc. in Biochemistry from the University of Jos and an M.Sc. in Biotechnology from the Nigerian Defence Academy (NDA), Kaduna. Combining her scientific background with her passion for wholesome nutrition, she founded SallyDabs after discovering the potential of pure Dabino processing from a cousin visiting Jos. A dedicated Nestlé professional, proud member of Koinonia Global Ministry, lover of gold jewelry, and devoted cousin to Pamela, Sally pours her heart into helping over 200 happy customers live healthier lives.'
where id = 'default';

insert into public.gallery_items (title, caption, category, image_url, sort_order)
select * from (
  values
    ('Date Syrup Surrounded by Fresh Dabino', 'Nature''s Date Syrup glass jar nestled among fresh ripe yellow and red dates.', 'products', '/images/IMG_5157.jpg', 1),
    ('Pure Phoenix Dactylifera Craft', 'Close-up of our sealed Nature''s Date Syrup bottle and harvest-fresh dates.', 'products', '/images/IMG_5158.jpg', 2),
    ('Wholesome Morning Bowl with Date Powder', 'Warm breakfast bowl topped with SallyDabs Date Powder, milk, and fresh strawberries.', 'lifestyle', '/images/IMG_5159.jpg', 3)
) as v(title, caption, category, image_url, sort_order)
where not exists (
  select 1 from public.gallery_items g where g.image_url = v.image_url
);
