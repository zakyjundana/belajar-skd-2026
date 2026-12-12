# Permintaan Pemeriksaan Independen — 45 Rubrik Skor TKP

**Tujuan:** meminta panel/reviewer independen memeriksa kewajaran penilaian A–E pada 45 arketipe TKP (450 variasi konteks) di bank latihan Belajar SKD.

## Status yang harus dipahami reviewer

- 45 arketipe telah menerima kalibrasi editorial internal.
- 19 arketipe ditandai prioritas tinggi dan 26 prioritas menengah.
- Seluruh skor 1–5 adalah **penilaian editorial internal**. Bukan skor resmi per opsi dari BKN/PANRB.
- Belum ada pemeriksaan independen atau validasi psikometrik yang selesai.
- Rujukan kerangka kompetensi: [KepmenPANRB Nomor 674 Tahun 2026](https://data-jdih.menpan.go.id/dokumen/2026kepmenpanrb674.pdf), khususnya Lampiran I dan Lampiran II bagian TKP (domain dan rentang skor 1–5).

## Metode review yang diminta

Mohon reviewer menilai tanpa menganggap skor internal yang ada sebagai kunci resmi. Untuk setiap arketipe:

1. Baca konteks dan kelima opsi untuk seluruh 10 variasinya.
2. Beri peringkat mandiri A–E dari 1 sampai 5 berdasarkan perilaku yang paling efektif, etis, aman, proporsional, dan sesuai kewenangan.
3. Jelaskan alasan per opsi, terutama perbedaan antara skor berdekatan (misalnya 4 vs 5 dan 2 vs 3).
4. Tandai opsi ambigu, lebih dari satu jawaban yang sama-sama kuat, opsi yang tidak realistis, risiko bias, atau respons yang berpotensi melanggar hukum/privasi/keselamatan.
5. Periksa apakah urutan skor konsisten di seluruh 10 variasi konteks. Jika tidak, sarankan penyesuaian per item, bukan memaksa satu tangga skor yang sama.
6. Beri rekomendasi akhir: **accept**, **revise**, atau **hold**.

## Kriteria mutu

- Tidak mengutamakan kepatuhan buta kepada atasan; pertimbangkan bukti, integritas, aturan, dan kewenangan.
- Tidak memberi skor tinggi pada pelanggaran privasi, pemalsuan, favoritisme, pembiaran ancaman, diskriminasi, atau tindakan main hakim sendiri.
- Respons skor 4 harus tetap konstruktif, tetapi memiliki kekurangan yang jelas dibanding skor 5.
- Respons skor 3 harus menjadi upaya awal yang masuk akal tetapi belum tuntas.
- Respons skor 1–2 harus dibedakan berdasarkan tingkat risiko dan dampak, bukan sekadar pilihan yang terdengar tidak ideal.
- Domain anti-radikalisme harus menguji penolakan kekerasan/pemaksaan serta penghormatan perbedaan; kritik damai atau identitas pribadi tidak boleh menjadi indikator radikalisme.

## Berkas kerja

- [Matriks reviewer 45 arketipe (CSV)](./tkp-independent-review-matrix.csv)
- [Paket butir buta 450 soal (JSON, tanpa skor internal)](./tkp-independent-review-packet.json)
- [Template respons reviewer 450 butir (CSV)](./tkp-independent-review-response-template.csv)
- [Audit konsistensi internal](./TKP_SCORE_CONSISTENCY_AUDIT.md)
- [Daftar prioritas dan isu](./tkp-score-review.json)
- [Rubrik 19 prioritas tinggi](./TKP_SCORE_CALIBRATION_19.md)
- [Rubrik 8 prioritas menengah](./TKP_SCORE_CALIBRATION_MEDIUM_8.md)
- [Rubrik 18 arketipe lainnya](./TKP_SCORE_CALIBRATION_REST_18.md)

Reviewer diharapkan mengembalikan matriks dengan keputusan, skor independen A–E, alasan, dan identitas kompetensi reviewer. Jangan mengubah bank produksi sebelum hasil review direkonsiliasi.



## Paket blind review

File JSON menyajikan 450 butir dengan opsi A–E yang diacak secara deterministik untuk setiap pertanyaan. Skor internal dan penjelasan skor tidak disertakan. Reviewer diminta menilai tiap opsi secara mandiri. CSV respons menyediakan kolom skor 1–5 per opsi, alasan, keputusan, isu ambiguitas/bias, dan identitas reviewer. Rekonsiliasi akhir harus menggunakan teks opsi asli, bukan huruf atau urutan lama.
