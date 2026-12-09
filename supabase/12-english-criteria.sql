-- MyChoice — translate seeded criteria names and units to English
-- Run this once in Supabase Dashboard → SQL Editor. Safe to re-run.
--
-- Only display text changes. atribut_key stays the same, so the catalogue
-- dataset and the saved decisions keep working.

update public.criteria set nama_kriteria = case nama_kriteria
  when 'Harga' then 'Price'
  when 'Penyimpanan' then 'Storage'
  when 'Daya tahan baterai' then 'Battery life'
  when 'Berat' then 'Weight'
  when 'Kapasitas baterai' then 'Battery capacity'
  when 'Layar' then 'Display'
  when 'Resolusi' then 'Resolution'
  when 'Jenis panel' then 'Panel type'
  when 'Ukuran layar' then 'Screen size'
  when 'Waktu respons' then 'Response time'
  when 'Prosesor' then 'Processor'
  when 'Jumlah core' then 'Core count'
  when 'Kinerja' then 'Performance'
  when 'Konsumsi daya' then 'Power consumption'
  when 'Durasi' then 'Duration'
  when 'Level' then 'Level'
  when 'Bahasa' then 'Language'
  when 'Sertifikat' then 'Certificate'
  when 'Biaya ujian' then 'Exam fee'
  when 'Masa berlaku' then 'Validity period'
  when 'Durasi belajar' then 'Study duration'
  when 'Jalur belajar' then 'Learning track'
  when 'Format' then 'Format'
  when 'ISA tersedia' then 'Instruction set'
  when 'Biaya kuliah' then 'Tuition fee'
  when 'Lokasi' then 'Location'
  when 'Jenis institusi' then 'Institution type'
  when 'Program unggulan' then 'Featured program'
  when 'Peringkat' then 'Ranking'
  when 'Bahan' then 'Material'
  when 'Ukuran' then 'Size'
  when 'Potongan' then 'Fit'
  when 'Petunjuk perawatan' then 'Care instructions'
  when 'Jenis sepatu' then 'Shoe type'
  when 'Warna' then 'Color'
  when 'Gaya' then 'Style'
  when 'Asal produk' then 'Origin'
  when 'Kapasitas' then 'Capacity'
  when 'Fitur' then 'Features'
  when 'Jenis' then 'Type'
  when 'Bahan pengisi' then 'Fill material'
  when 'Ketahanan air' then 'Water resistance'
  else nama_kriteria
end
where nama_kriteria in (
  'Harga', 'Penyimpanan', 'Daya tahan baterai', 'Berat', 'Kapasitas baterai',
  'Layar', 'Resolusi', 'Jenis panel', 'Ukuran layar', 'Waktu respons',
  'Prosesor', 'Jumlah core', 'Kinerja', 'Konsumsi daya', 'Durasi', 'Level',
  'Bahasa', 'Sertifikat', 'Biaya ujian', 'Masa berlaku', 'Durasi belajar',
  'Jalur belajar', 'Format', 'ISA tersedia', 'Biaya kuliah', 'Lokasi',
  'Jenis institusi', 'Program unggulan', 'Peringkat', 'Bahan', 'Ukuran',
  'Potongan', 'Petunjuk perawatan', 'Jenis sepatu', 'Warna', 'Gaya',
  'Asal produk', 'Kapasitas', 'Fitur', 'Jenis', 'Bahan pengisi', 'Ketahanan air'
);

update public.criteria set satuan = case satuan
  when 'jam' then 'hours'
  when 'inci' then 'inch'
  when 'core' then 'cores'
  when 'tahun' then 'years'
  when 'bulan' then 'months'
  when 'minggu' then 'weeks'
  else satuan
end
where satuan in ('jam', 'inci', 'core', 'tahun', 'bulan', 'minggu');

select nama_kriteria, satuan
from public.criteria
order by id_kriteria;
