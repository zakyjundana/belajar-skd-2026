# Permintaan Pemeriksaan Independen — Rubrik TKP Belajar SKD

**Tujuan:** meminta reviewer/panel independen menilai kewajaran skor A–E pada 45 arketipe TKP (450 variasi konteks) dalam bank latihan orisinal Belajar SKD.

## Status yang perlu diketahui

- Bank berisi 45 arketipe dengan 10 variasi konteks per arketipe.
- Belum ada reviewer independen yang menyelesaikan atau menandatangani penilaian.
- Skor A–E yang digunakan tim penyusun adalah rubrik editorial internal, bukan kunci skor resmi BKN/PANRB.
- Rujukan kerangka kompetensi: [KepmenPANRB Nomor 674 Tahun 2026](https://data-jdih.menpan.go.id/dokumen/2026kepmenpanrb674.pdf), Lampiran I dan II bagian TKP (domain dan rentang skor 1–5).
- KepmenPANRB menetapkan kerangka kompetensi dan rentang skor TKP; keputusan tersebut tidak memuat skor resmi per opsi untuk soal latihan orisinal ini.

## Ronde 1 — penilaian independen tanpa melihat skor internal

Untuk menjaga independensi penilaian:

1. Buka **hanya** dua berkas berikut sebelum menyelesaikan penilaian:
   - [Paket blind review 450 soal (JSON)](./tkp-independent-review-packet.json)
   - [Template respons 450 soal (CSV)](./tkp-independent-review-response-template.csv)
2. Jangan membuka bank sumber, sidecar kalibrasi, manifest review, atau dokumen audit internal sampai penilaian mandiri dikembalikan.
3. Opsi A–E dalam paket telah diacak secara deterministik per soal. Urutan tersebut berbeda dari urutan internal pada source bank dan tidak mengungkap skor sebelumnya.
4. Berikan skor 1–5 untuk setiap opsi, disertai alasan singkat. Gunakan teks opsi sebagai acuan, bukan indeks atau urutan pada source bank.
5. Periksa seluruh 10 variasi untuk setiap arketipe. Jangan memaksakan tangga skor identik jika perubahan konteks mengubah kualitas tindakan.
6. Tandai ambiguitas, dua opsi yang sama-sama kuat, respons tidak realistis, risiko bias, dan masalah hukum/privasi/keselamatan.
7. Beri keputusan per soal: **accept**, **revise**, atau **hold**. Catat kualifikasi profesional reviewer secukupnya.

### Fokus penilaian

- Efektivitas dan ketepatan tindakan terhadap masalah yang ditanyakan.
- Etika, integritas, kepatuhan pada aturan, serta kewenangan pelaksana.
- Keselamatan pihak terdampak dan proporsionalitas tindakan.
- Kualitas pembeda antara opsi yang nilainya berdekatan (terutama 4 vs 5 dan 2 vs 3).
- Ketiadaan bias terhadap identitas, keyakinan, asal daerah, gender, kondisi sosial, atau pendapat damai.
- Konsistensi penerapan penilaian pada 10 variasi konteks tanpa mengabaikan fakta spesifik tiap skenario.

## Kriteria khusus domain Anti Radikalisme

Nilai penolakan terhadap kekerasan/pemaksaan, perlindungan keselamatan, pemeriksaan fakta, penghormatan perbedaan, dan penggunaan jalur yang berwenang. Kritik kebijakan, aksi damai, perbedaan pendapat, agama, etnis, pakaian, atau identitas pribadi bukan indikator otomatis radikalisme. Hindari memberi nilai rendah hanya karena seseorang menyampaikan kritik damai.

## Batasan akses dan independensi

Repositori ini bersifat publik sehingga berkas kalibrasi internal secara teknis tetap dapat ditemukan melalui penelusuran repositori. Agar penilaian awal tetap independen, kirimkan dua berkas blind di atas secara langsung dan minta reviewer tidak membuka berkas lain sampai hasil penilaian diserahkan. Blind review ini bersifat prosedural, bukan pembatasan akses teknis.

## Rekonsiliasi setelah ronde 1

Setelah file respons dikembalikan, tim akan:
- mencocokkan nilai reviewer berdasarkan teks opsi, bukan huruf/urutan lama;
- membandingkan perbedaan nilai dan alasan antar reviewer;
- mengidentifikasi soal yang perlu ditulis ulang atau ditahan;
- baru kemudian membuka rubrik internal untuk analisis selisih;
- menyimpan keputusan, versi, tanggal, dan kualifikasi reviewer.

Jangan mengubah bank Production sebelum hasil penilaian direkonsiliasi, tes dijalankan ulang, dan keputusan rilis dibuat secara terpisah.
