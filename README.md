# Website Resmi MA Bina Ul Muhajirin

Website profil dan PPDB online untuk **Madrasah Aliyah (MA) Bina Ul Muhajirin** di bawah naungan **Yayasan Islam Bina Ul Muhajirin**, Desa Rawa Mulia, Kecamatan Babulu, Kabupaten Penajam Paser Utara, Kalimantan Timur.

## Identitas Lembaga (Sumber Data Resmi)
- **Nama Resmi:** Madrasah Aliyah (MA) Bina Ul Muhajirin (`MAS Bina Ul Muhajirin`)
- **NPSN:** `30410124`
- **NSM:** `131264090002`
- **Akreditasi:** B (SK Tahun 2024)
- **Kepala Madrasah:** A. Dzul Fikri Hadi Wijaya, S.Pd.I
- **Motto:** *"Belajar dengan Iman, Berprestasi dengan Taqwa."*
- **Alamat:** Jl. Rawa Pelita, RT. 005 / RW. 002, Desa Rawa Mulia, Kec. Babulu, Kab. Penajam Paser Utara, Kalimantan Timur 76285
- **Telepon / WhatsApp:** +62 813-3498-2856
- **Email:** `ma.binaulmuhajirin03@gmail.com`

## Fitur Utama
1. **Beranda Editorial Modern** — Hero penuh dengan identitas terverifikasi, Sambutan Kepala Madrasah, Visi & Misi, Program Unggulan interaktif, Prestasi & Ekstrakurikuler, Jejaring Yayasan, Berita terbaru dengan filter, Galeri dengan lightbox, serta banner alur PPDB.
2. **Profil Madrasah (`#/profil`)** — Sejarah & naungan yayasan, tabel identitas resmi lengkap, struktur unit pengelolaan, dan jejaring jenjang pendidikan.
3. **Akademik & Program (`#/akademik`)** — Rincian kurikulum formal, pesantren/tahfidz, *MA Soft Skill*, daftar ekstrakurikuler terfilter, dan fasilitas madrasah.
4. **Berita & Prestasi (`#/berita`)** — Pencarian kata kunci, filter kategori, sorotan berita, serta modal pembaca artikel lengkap dengan tombol salin tautan.
5. **Galeri (`#/galeri`)** — Dokumentasi foto terfilter berdasarkan kategori lengkap dengan viewer **Lightbox** interaktif (mendukung tombol panah keyboard & `Esc`).
6. **PPDB Online (`#/ppdb`)** — Alur pendaftaran, daftar berkas, FAQ accordion, **Formulir Pra-Pendaftaran Online** dengan validasi, penyimpanan lokal (`localStorage`), generator nomor registrasi, **Kartu Bukti Pendaftaran siap cetak**, dan tombol kirim ringkasan langsung ke **WhatsApp Panitia PPDB**.
7. **Kontak & Lokasi (`#/kontak`)** — Info kontak lengkap, peta lokasi Google Maps tersemat, jam layanan sekretariat, dan formulir pesan langsung ke WhatsApp madrasah (otomatis tercatat ke kotak masuk Panel Admin).
8. **Panel Admin CMS (`/mabinaulmuhajirin/admin`)** — Dapat diakses lewat tautan **Panel Admin** di footer, langsung ke `/mabinaulmuhajirin/admin`, `/admin`, maupun `#/admin` (kompatibel mundur). Seluruh konten website dapat diedit langsung:
   - **Ringkasan Dashboard**: KPI konten, pendaftar PPDB menunggu verifikasi, pesan belum dibaca, toggle tampil/sembunyi setiap bagian Beranda, serta indikator penyimpanan lokal.
   - **Analitik Pengunjung**: Pelacakan pengunjung ramah privasi (tanpa menyimpan IP/PII) tersimpan di tabel `visitor_events` Neon Postgres — menampilkan pengunjung aktif (5 menit terakhir), tayangan halaman, pengunjung unik, sesi, artikel dibaca, klik WhatsApp, konversi form PPDB, grafik tren harian (WITA), halaman populer, sumber kunjungan, perangkat/browser, ekspor CSV, dan reset data.
   - **Broadcast Atas**: Pengumuman berjalan (running ticker/marquee) di bagian atas seluruh halaman — lengkap dengan **pratinjau langsung**, toggle aktif/nonaktif, pilihan tema warna (`Emas Antik`, `Hijau Zamrud`, `Zamrud Gelap`, `Merah Marun`), kecepatan berjalan, jeda saat diarahkan kursor, tombol tutup sementara, serta tambah/edit/hapus/urutkan pesan dan tautan klik (internal atau URL luar).
   - **Identitas & Navigasi**: Logo resmi, nama/NPSN/NSM/akreditasi/kepala madrasah, nomor WhatsApp, email, alamat, Google Maps, jam layanan, label/visibilitas/urutan menu navigasi, tombol CTA, footer, dan tautan media sosial.
   - **Halaman Beranda**: Hero (gambar, badge, judul, deskripsi, tombol), kartu statistik hero, sambutan kepala madrasah & pilar, judul-judul bagian, sorotan prestasi, dan banner PPDB.
   - **Profil & Visi-Misi**: Hero & narasi profil, visi & misi (CRUD + urutkan), tabel identitas resmi (dengan tombol *Sinkron Identitas*), struktur pimpinan & unit, serta jejaring yayasan.
   - **Akademik & Program**: Program unggulan, ekstrakurikuler, fasilitas (CRUD lengkap + unggah gambar + urutkan), serta teks header/CTA halaman Akademik.
   - **Berita & Prestasi**: Tulis/edit/hapus artikel, filter kategori, pencarian, atur sorotan utama, multi-paragraf, dan unggah foto sampul.
   - **Galeri Foto**: Unggah foto langsung (otomatis terkompresi), pilih pustaka bawaan, atau URL eksternal, lengkap dengan urutan dan kategori.
   - **PPDB & Pendaftar**: Buka/tutup pendaftaran, atur tahun ajaran, prefix nomor registrasi, opsi dropdown formulir, alur pendaftaran, syarat berkas, FAQ, verifikasi status pendaftar masuk, label sumber (`Website` / `Manual`), catatan panitia, input manual pendaftar offline, **Ekspor CSV**, serta tab **Laporan & Statistik** (notifikasi otomatis pendaftar baru dari website, filter periode/sumber/status/mukim, grafik tren harian 14 hari, distribusi status/gender/program/asal sekolah, **Cetak Laporan resmi / PDF**, dan **Salin / Kirim Rekap ke WA**).
   - **Kontak & Pesan**: Kotak masuk pesan pengunjung (tandai dibaca/belum, balas WhatsApp, hapus) serta pengaturan teks & opsi perihal halaman Kontak.
   - **Akun & Backup**: Ubah username/password admin (default awal: `admin` / `mabum2026`, disimpan sebagai hash SHA-256), **Ekspor/Impor Backup JSON**, unduh **`schoolData.ts`** / **`cmsSnapshot.ts`** untuk publikasi permanen saat deploy ulang, serta reset konten ke default.

> **Catatan URL & Nama Server:** Aplikasi sudah mendukung rute bersih `/mabinaulmuhajirin/admin` (termasuk konfigurasi SPA fallback di `vercel.json` dan `public/_redirects`). Untuk membuka menggunakan nama host tanpa IP/port (mis. `https://mabinaulmuhajirin.com/admin` atau `http://mabinaulmuhajirin/admin`), gunakan domain resmi saat deploy ke Vercel/Netlify/DNS, atau tambahkan entri lokal di file `hosts` Windows (memerlukan hak Administrator) bersama reverse proxy port 80 jika dibutuhkan untuk pengujian lokal.
>
> **Catatan Penyimpanan Database (Neon Postgres):** Proyek sudah siap terhubung ke **Neon Postgres** melalui Vercel Serverless Functions (`api/`):
> - Skema tabel: [`sql/schema.sql`](./sql/schema.sql) (`site_content`, `programs`, `extracurriculars`, `facilities`, `news_items`, `gallery_items`, `ppdb_submissions`, `contact_messages`, `admin_users`, `visitor_events`).
> - Endpoint API: `/api/health`, `/api/site`, `/api/auth`, `/api/ppdb`, `/api/messages`, `/api/analytics`.
> - Setup awal database: `npm.cmd run db:setup` (atau otomatis saat pertama kali `/api/health` / `/api/site` dipanggil setelah `DATABASE_URL` terpasang).
> - Saat `DATABASE_URL` belum dihubungkan (atau berjalan di `vite dev` statis tanpa serverless runtime), website otomatis tetap berjalan aman menggunakan `localStorage` lokal dengan indikator **Mode Lokal** di header Panel Admin, dan berubah menjadi **Neon Postgres** begitu terhubung.
> - Untuk menjalankan frontend + API Neon secara lokal bersamaan: buka dua terminal dan jalankan `npm.cmd run dev:api` (port `4189`) serta `npm.cmd run dev` (otomatis mem-proxy `/api/*` ke `http://127.0.0.1:4189`).
> - Proyek Vercel yang sudah disiapkan: **`ma-bina-ul-muhajirin`** (tim `awan16`, `DATABASE_URL` sudah diset). Tambahkan `AUTH_SECRET` acak di Vercel Settings jika ingin kunci sesi kustom, lalu deploy.

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Untuk build produksi (menghasilkan folder `dist/` yang siap di-deploy ke Vercel, Netlify, atau hosting statis lainnya):

```bash
npm run build
npm run preview
```

> Catatan Windows PowerShell: apabila `npm` terblokir kebijakan eksekusi (`ExecutionPolicy`), gunakan `npm.cmd run dev` dan `npm.cmd run build`.

## Mengubah Data & Foto Asli
- **Seluruh data sekolah** (identitas, kontak, berita, agenda, program, ekstrakurikuler, FAQ, jam layanan) terpusat di [`src/data/schoolData.ts`](./src/data/schoolData.ts).
- **Foto & Logo** disimpan di folder `public/images/`:
  - `logo-ma.jpg` — Logo resmi MA Bina Ul Muhajirin.
  - `hero-campus.jpg` — Foto ilustrasi halaman/gedung madrasah *(dapat diganti dengan foto asli gedung madrasah)*.
  - `mosque-courtyard.jpg` — Foto ilustrasi serambi masjid/pesantren.
  - `library.jpg` — Foto ilustrasi ruang perpustakaan/literasi.
  - `paskibra.jpg` — Foto ilustrasi latihan Paskibra.
  - `tahfidz.jpg` — Foto ilustrasi halaqah tahfidz & pengajian Al-Qur'an.
  - `computer-lab.jpg` — Foto ilustrasi laboratorium komputer & *MA Soft Skill*.

Cukup timpa berkas dengan nama yang sama apabila ingin menggunakan dokumentasi foto asli sekolah tanpa perlu mengubah kode apa pun.
