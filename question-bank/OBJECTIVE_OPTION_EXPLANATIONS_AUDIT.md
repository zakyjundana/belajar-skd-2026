# Audit penjelasan opsi A–E — Batch 02

**Tanggal:** 12 Desember 2026  
**Cakupan:** 650 soal objektif Batch 02 (300 TWK, 350 TIU).  
**Status pekerjaan:** first-pass editorial explanations added; human subject-matter review remains required.

## Hasil cakupan

- Lima soal TWK sudah memiliki penjelasan opsi A–E dari sidecar editorial sebelumnya.
- 645 soal yang sebelumnya belum lengkap kini memperoleh lima penjelasan opsi A–E: 295 TWK dan 350 TIU.
- Total penjelasan yang ditambahkan pada pass ini: 3.225.
- Penjelasan diterapkan berdasarkan ID soal dan teks opsi aslinya.
- Stem, opsi, kunci jawaban, dan pembahasan utama tidak diubah.
- Sidecar dimuat setelah `batch-02-editorial-explanations.js` dan sebelum logika aplikasi.

## Metode penulisan

Penjelasan jawaban benar menghubungkan opsi dengan kaidah/pembahasan soal. Penjelasan distraktor menggunakan karakter opsi dan domain kompetensi; pada TIU, alasan merujuk pola, operasi hitung, hubungan premis, urutan, atau transformasi yang dinyatakan dalam pembahasan.

## Batasan dan status

Ini merupakan **first-pass editorial draft**, bukan hasil pemeriksaan independen. Penjelasan yang terbentuk dari pola redaksional masih harus diperiksa manusia, terutama:
- kecermatan setiap alasan terhadap konteks skenario spesifik;
- apakah distraktor benar-benar salah dan tidak memiliki interpretasi alternatif;
- kebenaran langkah numerik, silogisme, urutan analitis, dan transformasi figural;
- ketepatan klaim TWK bila menyentuh hak konstitusional, peraturan, atau fakta sejarah.

Jangan menyebut penjelasan ini telah disahkan BKN/PANRB atau telah divalidasi ahli. Bank tetap berstatus `review_required`.

## Validasi otomatis yang ditambahkan

Tes memeriksa 650 soal objektif, cakupan A–E, jumlah 645 × 5 penjelasan baru, panjang minimum penjelasan, dan tidak berubahnya stem, opsi, kunci, maupun pembahasan utama. Tes ini mengukur integritas data dan kelengkapan field, bukan ketepatan substantif seluruh penjelasan.


## Pass lanjutan — kekhususan distraktor TWK

Setelah pass pertama, audit teks menemukan 595 penjelasan TWK masih memakai kalimat fallback yang terlalu generik walaupun telah menyebut teks opsi. Kelima ratus sembilan puluh lima catatan itu kemudian diganti dengan alasan konseptual yang lebih spesifik berdasarkan opsi dan kompetensi, termasuk keseimbangan hak/kewajiban, pembagian kewenangan, anti-diskriminasi, konflik kepentingan/gratifikasi, akuntabilitas, bahasa resmi, partisipasi publik, kebebasan berpendapat, wawasan nusantara, akses layanan, pembatasan hak, keterbukaan informasi, lingkungan, kebijakan berbasis bukti, serta netralitas ASN.

Tes regresi kini menolak placeholder generik tersebut. Perubahan ini meningkatkan kekhususan editorial, namun tetap belum menggantikan review manusia atas seluruh opsi, konteks skenario, dan dasar hukum.


## Pass lanjutan — kekhususan penjelasan TIU

Seluruh 350 soal TIU kini memiliki penjelasan benar/salah yang dirangkai menurut tipe penalarannya. Penjelasan distraktor diperinci untuk deret, perhitungan persentase, perbandingan, laju kerja, silogisme, analitis, penalaran induktif, analogi arah, serial simbol, dan matriks. Pemeriksaan contoh khusus memperbaiki pembedaan kesalahan silogisme (kontradiksi terhadap premis, pembalikan arah relasi, dan generalisasi kuantor) serta menghindari duplikasi satuan pada soal laju kerja. Tes regresi ditambahkan untuk melindungi contoh-contoh tersebut.

Ini memperbaiki kejelasan editorial, tetapi belum menggantikan pengecekan manual setiap soal dan semua distraktor oleh reviewer TIU independen. Untuk pola figural dan soal dengan beberapa kemungkinan aturan, reviewer tetap perlu memeriksa apakah satu aturan yang dimaksud memang cukup tegas dari stimulus.
