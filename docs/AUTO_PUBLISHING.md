# Auto-publishing artikel Belajar SKD 2026

## Cara kerja

1. Naskah Markdown berada di `content/articles/`, satu file untuk satu artikel.
2. GitHub Actions berjalan setiap hari pukul **08.17 WIB (Asia/Jakarta)**.
3. Hanya artikel dengan tanggal publikasi sama dengan atau lebih awal dari tanggal Jakarta saat workflow berjalan yang dibuat menjadi halaman publik.
4. Workflow memperbarui `blog/index.html`, halaman artikel, `blog/feed.xml`, dan `sitemap.xml`.
5. Jika ada perubahan, workflow commit hasil publikasi ke `main`, lalu memanggil Cloudflare Pages Deploy Hook untuk membangun versi Production.

URL artikel: `/blog/<slug>/`. Halaman indeks: `/blog/`.

## Setup sekali saja: Cloudflare Pages Deploy Hook

1. Buka Cloudflare Dashboard → **Workers & Pages** → project **belajar-skd-2026**.
2. Buka **Settings → Build → Deploy Hooks** (tergantung tampilan bisa berada di Settings → Builds).
3. Buat hook bernama `scheduled-blog-publishing`, pilih branch **main**.
4. Salin URL Deploy Hook. Jangan masukkan URL itu ke file repository atau chat.
5. Buka GitHub repository → **Settings → Secrets and variables → Actions → New repository secret**.
6. Nama secret: `CLOUDFLARE_PAGES_DEPLOY_HOOK`. Value: URL Deploy Hook dari Cloudflare.

Deploy Hook adalah URL rahasia. Simpan hanya sebagai GitHub Actions secret. Jika URL bocor, hapus hook lama dan buat yang baru.

## Tes manual

1. Buka tab **Actions** di repository.
2. Pilih workflow **Publish scheduled SKD articles**.
3. Klik **Run workflow** dan biarkan `dry_run` tercentang.
4. Untuk simulasi tanggal, isi `preview_date` dengan format `YYYY-MM-DD`. Tanggal masa depan hanya diizinkan saat dry-run.
5. Periksa log. Dry-run tidak commit dan tidak men-trigger deploy.

Untuk publikasi manual sungguhan, matikan `dry_run` dan jangan isi `preview_date`. `force_deploy` hanya untuk meminta build ulang bila diperlukan.

## Pemeliharaan konten

Tambahkan satu file `.md` ke `content/articles/`. Pertahankan metadata: `Tanggal`, `Kategori`, `Estimasi baca`, `Slug`, `Keyword utama`, `SEO title`, `Meta description`, `Excerpt`, `## Isi artikel`, dan `**CTA:**`. Tanggal menggunakan nama bulan Bahasa Indonesia, misalnya `10 Desember 2026`.

Jangan mengubah tanggal artikel yang sudah terbit tanpa memeriksa efek URL dan sitemap. Workflow idempotent: menjalankan ulang pada tanggal yang sama tidak membuat halaman duplikat.

## Catatan operasional

- Workflow harus berada di default branch `main` sebelum jadwal pertama.
- GitHub dapat menunda eksekusi saat beban tinggi; 08.17 WIB bukan jaminan tayang tepat detik.
- Jika commit sukses tetapi Deploy Hook gagal, jalankan manual dengan `dry_run` dimatikan dan `force_deploy` diaktifkan.
- `SITE_URL` saat ini `https://belajar-skd-2026.pages.dev`. Perbarui di workflow bila domain Production berubah.
- Belum ada CMS/editor admin. Artikel dikelola melalui Markdown di GitHub.
