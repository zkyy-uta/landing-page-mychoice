-- MyChoice — add Upperwear and Lowerwear to the Fashion catalogue
-- Run this once in Supabase Dashboard → SQL Editor.
--
-- The public Explore page reads categories and sub categories from the database.
-- Fashion has no Tops / Bottoms rows, so this script adds them as
-- Upperwear and Lowerwear with their criteria and a few starter options.
-- Safe to re-run: every insert checks that the row does not exist yet.

-- 1. Sub categories under Fashion (id_kategori = 3).
-- id_sub_kategori is GENERATED ALWAYS, so the database fills it in.
insert into public.subcategories (id_kategori, nama_sub_kategori)
select 3, 'Upperwear'
where not exists (
  select 1 from public.subcategories where nama_sub_kategori = 'Upperwear'
);

insert into public.subcategories (id_kategori, nama_sub_kategori)
select 3, 'Lowerwear'
where not exists (
  select 1 from public.subcategories where nama_sub_kategori = 'Lowerwear'
);

-- 2. Criteria for both sub categories: price, fabric, fit, durability
-- id_kriteria is GENERATED ALWAYS, so the database fills it in.
insert into public.criteria (id_sub_kategori, nama_kriteria, jenis_kriteria, satuan, atribut_key)
select s.id_sub_kategori, v.nama, v.jenis, v.satuan, v.key
from public.subcategories s
cross join (values
  ('Price', 'cost', 'IDR', 'harga'),
  ('Material', 'benefit', '', 'material'),
  ('Fit', 'benefit', '', 'fit'),
  ('Size', 'benefit', '', 'size')
) as v(nama, jenis, satuan, key)
where s.nama_sub_kategori in ('Upperwear', 'Lowerwear')
  and not exists (
    select 1 from public.criteria c
    where c.id_sub_kategori = s.id_sub_kategori
      and c.atribut_key = v.key
  );

-- 3. Options. The product dataset for these two sub categories is already in
-- catalog_options (source: MyChoice_Fashion_Dataset_Gender_Expanded.xlsx).
-- The price always comes from catalog_options.harga.

-- 4. Verification
select s.nama_sub_kategori,
       count(distinct c.id_kriteria) as criteria,
       count(distinct o.id_pilihan_katalog) as options
from public.subcategories s
left join public.criteria c on c.id_sub_kategori = s.id_sub_kategori
left join public.catalog_options o on o.id_sub_kategori = s.id_sub_kategori
where s.nama_sub_kategori in ('Upperwear', 'Lowerwear')
group by s.nama_sub_kategori
order by s.nama_sub_kategori;
