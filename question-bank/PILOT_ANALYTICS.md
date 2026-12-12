# Prosedur pilot dan analisis psikometrik awal

**Status:** alat analisis disiapkan; belum ada hasil statistik karena belum tersedia respons pilot nyata.

## Format data

Gunakan satu baris per jawaban:
`participant_id,session_id,question_id,option_index`

- `participant_id`: kode anonim peserta, bukan nama atau NIK.
- `session_id`: ID satu sesi tryout, agar peserta yang sama dapat mengikuti sesi berbeda.
- `question_id`: ID stabil soal.
- `option_index`: indeks opsi asli di bank sebelum opsi diacak aplikasi, mulai dari 0 sampai 4. Jangan memakai huruf A–E yang terlihat setelah pengacakan. Saat merekam jawaban, aplikasi perlu mengubah posisi tampilan melalui `optionIndexes[displayIndex]` untuk mendapatkan indeks kanonis.

Template kosong: `data/pilot-response-template.csv`.

## Menjalankan analisis

```bash
node scripts/analyze-pilot-responses.mjs --input data/pilot-responses.csv --output data/pilot-analysis.json --min-sample 100
```

## Statistik yang dihitung

Untuk TWK/TIU:
- proporsi jawaban benar sebagai indeks kesulitan empiris;
- distribusi pilihan A–E dan distraktor tidak berfungsi (dipilih kurang dari 5%);
- indeks daya pembeda kelompok atas 27% dikurangi kelompok bawah 27%, dengan total subtes tanpa butir yang sedang dihitung;
- korelasi item-rest dan sinyal distraktor yang berkorelasi positif dengan kemampuan.

Untuk TKP:
- distribusi pilihan dan skor editorial 1–5;
- rerata dan simpangan baku skor yang dipilih;
- selisih rerata kelompok atas/bawah dan korelasi item-rest.

## Aturan kehati-hatian

- Analisis ini bersifat eksploratif; hasil psikometrik bukan pengesahan kunci pemerintah.
- Sampel di bawah 100 respons per butir ditandai; di bawah 30 sangat tidak stabil. Target pilot idealnya mencakup peserta yang beragam dan beberapa sesi; jangan menyimpulkan kesulitan/ketepatan hanya dari sampel kecil.
- Item yang terlalu mudah/sulit, daya pembeda rendah/negatif, distraktor yang hampir tidak dipilih, atau opsi salah yang berkorelasi positif dengan skor kemampuan harus masuk antrian review.
- TKP tidak mempunyai kunci resmi A–E yang dipublikasikan untuk soal orisinal. Statistik pilihan dapat menunjukkan pola respons, tetapi tidak membuktikan bahwa urutan skor editorial benar.
- Jangan mengumpulkan identitas sensitif. Gunakan ID anonim dan minimalkan data peserta.

## Batasan implementasi saat ini

Script menghitung analisis jika file respons tersedia. Ia tidak membuat respons peserta dan tidak mengklaim bank telah diuji. Integrasi ekspor respons kanonis dari browser perlu dilakukan sebelum pengumpulan pilot berskala besar.
