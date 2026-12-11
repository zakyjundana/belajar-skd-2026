/* Editorial TKP calibration for 27 flagged archetypes (19 high-priority and 8 medium-priority).
   Loads after the Batch 02 editorial sidecar and before assets/app.js.
   This is an internal learning rubric, not an official BKN answer key. */
(function applyTkpScoreCalibration27() {
  const definitions = {
  "TKP-003": {
    "topic": "Kerja sama",
    "optionsByOldScore": {
      "1": {
        "expected": "Langsung melaporkan rekan tanpa mencari informasi atau mencoba koordinasi.",
        "score": 3,
        "explanation": "Melapor tanpa lebih dulu mencari tahu hambatan atau mencoba koordinasi dapat membawa masalah ke perhatian pimpinan, tetapi terlalu dini dan belum mengupayakan solusi bersama."
      },
      "2": {
        "expected": "Membiarkan keterlambatan karena bagian itu bukan tanggung jawab pribadi.",
        "score": 1,
        "explanation": "Membiarkan keterlambatan karena menganggapnya bukan tanggung jawab pribadi mengabaikan target tim dan risiko pekerjaan tidak selesai."
      },
      "3": {
        "expected": "Mengambil alih seluruh tugas tanpa berdiskusi sehingga koordinasi makin kabur.",
        "score": 4,
        "explanation": "Bersedia mengambil bagian pekerjaan yang terhambat menunjukkan inisiatif, tetapi tanpa menyepakati ulang peran dengan rekan dapat membuat pembagian tugas kabur.",
        "replacement": "Bersedia mengambil bagian pekerjaan yang terhambat, tetapi belum berdiskusi untuk membagi ulang tanggung jawab dengan rekan."
      },
      "4": {
        "expected": "Menyampaikan keluhan tentang rekan di grup tanpa menawarkan bantuan.",
        "score": 2,
        "explanation": "Mengeluhkan rekan di grup tanpa menawarkan bantuan memperkeruh suasana dan tidak menangani penyebab keterlambatan."
      },
      "5": {
        "expected": "Menghubungi rekan untuk memahami hambatan, menyepakati bantuan dan pembagian ulang yang realistis, lalu mengabarkan risiko kepada koordinator.",
        "score": 5,
        "explanation": "Menggali hambatan, menyepakati bantuan serta pembagian tugas, lalu memberi tahu koordinator menggabungkan kepedulian, kolaborasi, dan akuntabilitas tenggat."
      }
    }
  },
  "TKP-008": {
    "topic": "Pengambilan keputusan",
    "optionsByOldScore": {
      "1": {
        "expected": "Memilih secara acak agar keputusan cepat dibuat.",
        "score": 1,
        "explanation": "Memilih secara acak tidak memakai data, kriteria, atau pertimbangan risiko sehingga hasilnya tidak dapat dipertanggungjawabkan."
      },
      "2": {
        "expected": "Mengikuti pilihan mayoritas meski kriteria belum disepakati.",
        "score": 4,
        "explanation": "Mendengar kecenderungan mayoritas memberi ruang partisipasi, tetapi tanpa kriteria bersama dan pengujian risiko keputusan masih dapat mengabaikan dampak penting.",
        "replacement": "Mengundang pandangan seluruh anggota dan merangkum kecenderungan mayoritas, tetapi belum menyepakati kriteria keputusan atau menguji risiko tiap alternatif."
      },
      "3": {
        "expected": "Menunda tanpa batas sampai semua data sempurna.",
        "score": 2,
        "explanation": "Menunggu seluruh data sempurna tanpa batas waktu membuat keputusan mandek; keputusan yang baik dapat memakai data paling menentukan dan mengelola ketidakpastian."
      },
      "4": {
        "expected": "Memilih alternatif yang paling disukai pimpinan tanpa analisis.",
        "score": 3,
        "explanation": "Mengikuti pilihan pimpinan menghasilkan keputusan, tetapi tanpa analisis alasan dan dampak, pilihan itu bergantung pada preferensi satu orang."
      },
      "5": {
        "expected": "Menetapkan kriteria keputusan, memeriksa data yang paling menentukan, meminta masukan ahli, dan mendokumentasikan risiko serta alasan pilihan.",
        "score": 5,
        "explanation": "Menetapkan kriteria, memeriksa bukti yang relevan, meminta keahlian, dan mencatat risiko membuat keputusan terukur serta dapat diaudit."
      }
    }
  },
  "TKP-014": {
    "topic": "Akuntabilitas",
    "optionsByOldScore": {
      "1": {
        "expected": "Menyalahkan petugas sebelumnya tanpa memeriksa asal kesalahan.",
        "score": 2,
        "explanation": "Menyalahkan petugas sebelumnya tanpa memeriksa sumber kesalahan menggeser tanggung jawab dan belum memperbaiki angka yang keliru."
      },
      "2": {
        "expected": "Menghapus salinan laporan agar tidak dapat dibandingkan.",
        "score": 1,
        "explanation": "Menghapus salinan laporan agar tidak dapat dibandingkan merusak jejak audit dan berpotensi menyembunyikan kesalahan."
      },
      "3": {
        "expected": "Menunggu sampai ada orang lain menemukan kesalahan.",
        "score": 4,
        "explanation": "Memeriksa ulang sumber angka dan mencatat temuan menunjukkan ketelitian, tetapi menunda pemberitahuan sampai rapat membuat penerima laporan masih berisiko memakai angka salah.",
        "replacement": "Memeriksa ulang sumber angka dan mencatat temuan, tetapi menunda pemberitahuan kepada penerima laporan sampai rapat berlangsung."
      },
      "4": {
        "expected": "Mengubah file sumber diam-diam tanpa memberi tahu penerima laporan.",
        "score": 3,
        "explanation": "Mengubah file sumber dapat memperbaiki angka, tetapi perubahan diam-diam tanpa jejak dan tanpa memberi tahu penerima membuat laporan yang sudah beredar tetap menyesatkan."
      },
      "5": {
        "expected": "Segera memberi tahu pihak terkait, menyiapkan koreksi dengan jejak perubahan, dan menjelaskan dampak kesalahan.",
        "score": 5,
        "explanation": "Memverifikasi sumber, memberi tahu semua pihak terkait, menerbitkan koreksi dengan jejak perubahan, dan menjelaskan dampak mencegah keputusan memakai data salah."
      }
    }
  },
  "TKP-015": {
    "topic": "Keadilan layanan",
    "optionsByOldScore": {
      "1": {
        "expected": "Membiarkan rekan lain memutuskan agar tanggung jawab tidak melekat.",
        "score": 4,
        "explanation": "Mengalihkan penilaian kepada petugas yang tidak memiliki hubungan pribadi menghindari konflik langsung, tetapi pengalihan tetap perlu dicatat dan memakai kriteria layanan yang sama.",
        "replacement": "Mengalihkan penilaian kepada petugas yang tidak memiliki hubungan pribadi, lalu memastikan kriteria dan pengalihan peran dicatat secara terbuka."
      },
      "2": {
        "expected": "Meminta pemohon lain memahami situasi tanpa alasan resmi.",
        "score": 3,
        "explanation": "Meminta pemohon lain memahami situasi tanpa dasar atau penjelasan resmi belum menjamin urutan yang adil dan transparan."
      },
      "3": {
        "expected": "Memberi nomor antrean baru kepada pemohon yang dikenal.",
        "score": 2,
        "explanation": "Memberi nomor antrean baru kepada kenalan mengubah urutan layanan tanpa dasar yang sah dan menciptakan perlakuan khusus."
      },
      "4": {
        "expected": "Mendahulukan kenalan karena hubungan baik dapat membantu pekerjaan.",
        "score": 1,
        "explanation": "Mendahulukan kenalan karena hubungan pribadi merupakan favoritisme dan menyimpang dari kriteria urgensi serta kelengkapan yang setara."
      },
      "5": {
        "expected": "Menggunakan kriteria antrean dan urgensi yang sama, mencatat pengecualian yang sah, dan menjelaskan urutan secara transparan.",
        "score": 5,
        "explanation": "Memakai kriteria yang sama, mendokumentasikan pengecualian yang memang sah, dan menjelaskan urutan secara terbuka menjaga perlakuan setara."
      }
    }
  },
  "TKP-018": {
    "topic": "Ketelitian",
    "optionsByOldScore": {
      "1": {
        "expected": "Meminta pemohon mengirim dokumen melalui akun pribadi.",
        "score": 2,
        "explanation": "Mengirim dokumen melalui akun pribadi mengabaikan kanal resmi dan dapat membuka data identitas kepada pihak atau sistem yang tidak berwenang."
      },
      "2": {
        "expected": "Menolak otomatis tanpa memberi kesempatan klarifikasi.",
        "score": 4,
        "explanation": "Menahan proses dan meminta klarifikasi mencegah data yang belum cocok diproses, tetapi petugas masih perlu membantu memeriksa dokumen sumber melalui prosedur resmi.",
        "replacement": "Menahan proses ketika menemukan selisih dan meminta klarifikasi pemohon, tetapi belum membantu memeriksa dokumen sumber melalui prosedur resmi."
      },
      "3": {
        "expected": "Mengabaikan selisih karena hanya satu digit.",
        "score": 3,
        "explanation": "Mengabaikan selisih satu digit membiarkan potensi ketidakcocokan identitas masuk ke proses berikutnya, meskipun tidak mengarang angka pengganti."
      },
      "4": {
        "expected": "Mengubah angka berdasarkan perkiraan agar proses tidak tertunda.",
        "score": 1,
        "explanation": "Mengganti nomor identitas berdasarkan perkiraan berarti mengarang data resmi dan dapat mengaitkan layanan dengan orang yang salah."
      },
      "5": {
        "expected": "Memeriksa dokumen sumber dan sistem, meminta klarifikasi melalui prosedur, lalu mencatat koreksi sebelum proses dilanjutkan.",
        "score": 5,
        "explanation": "Memeriksa dokumen sumber dan sistem, meminta klarifikasi melalui jalur resmi, lalu mencatat koreksi memastikan ketepatan tanpa mengorbankan layanan."
      }
    }
  },
  "TKP-020": {
    "topic": "Kepatuhan prosedur",
    "optionsByOldScore": {
      "1": {
        "expected": "Menyuruh pemohon mencari petugas lain yang lebih longgar.",
        "score": 2,
        "explanation": "Mengarahkan pemohon mencari petugas yang lebih longgar mendorong penghindaran aturan dan perlakuan tidak setara antarpetugas."
      },
      "2": {
        "expected": "Meminta imbalan untuk membantu pengecualian.",
        "score": 1,
        "explanation": "Meminta imbalan untuk meloloskan pengecualian adalah penyalahgunaan kewenangan dan praktik koruptif."
      },
      "3": {
        "expected": "Menolak tanpa menjelaskan dasar aturan.",
        "score": 4,
        "explanation": "Menolak pengecualian menjaga kepatuhan, tetapi belum menjelaskan dasar persyaratan atau mencari jalur alternatif yang memang diperbolehkan.",
        "replacement": "Menolak pengecualian karena persyaratan wajib, tetapi belum menjelaskan dasar aturan atau mencari alternatif yang sah."
      },
      "4": {
        "expected": "Meloloskan berkas karena pemohon sedang terburu-buru.",
        "score": 3,
        "explanation": "Meloloskan berkas karena pemohon terburu-buru berangkat dari empati, tetapi mengabaikan persyaratan wajib tanpa dasar pengecualian yang sah."
      },
      "5": {
        "expected": "Menjelaskan dasar persyaratan, memeriksa apakah ada mekanisme pengecualian yang sah, dan memberi alternatif sesuai ketentuan.",
        "score": 5,
        "explanation": "Menjelaskan dasar aturan, memeriksa mekanisme pengecualian yang sah, dan memberi alternatif sesuai ketentuan menyeimbangkan kepatuhan dengan pelayanan."
      }
    }
  },
  "TKP-022": {
    "topic": "Kerahasiaan",
    "optionsByOldScore": {
      "1": {
        "expected": "Menolak semua koordinasi meski ada penerima yang berwenang.",
        "score": 4,
        "explanation": "Menahan pengiriman sampai kewenangan dan kebutuhan penerima diverifikasi melindungi data, tetapi petugas masih perlu menyiapkan cara berbagi yang aman bagi penerima yang sah.",
        "replacement": "Menahan pengiriman sampai kewenangan dan kebutuhan penerima dipastikan, tetapi belum menyiapkan kanal berbagi aman untuk penerima yang sah."
      },
      "2": {
        "expected": "Mengirim melalui akun pribadi karena lebih cepat.",
        "score": 2,
        "explanation": "Mengirim berkas melalui akun pribadi melewati kontrol keamanan dan jejak akses resmi, sehingga data dapat tersebar tanpa perlindungan memadai."
      },
      "3": {
        "expected": "Mengunggah ke penyimpanan publik agar mudah diakses.",
        "score": 1,
        "explanation": "Mengunggah data pribadi ke penyimpanan publik membuka akses tanpa pembatasan yang layak dan menimbulkan risiko paparan paling luas."
      },
      "4": {
        "expected": "Mengirim seluruh berkas karena semua anggota grup adalah pegawai.",
        "score": 3,
        "explanation": "Mengirim seluruh berkas ke grup besar karena semua anggota pegawai mengabaikan prinsip kebutuhan minimum; status pegawai tidak otomatis memberi kewenangan atas semua data."
      },
      "5": {
        "expected": "Memastikan kewenangan dan kebutuhan penerima, membatasi data yang dibagikan, memakai kanal resmi, dan mencatat pengiriman.",
        "score": 5,
        "explanation": "Memastikan kewenangan dan kebutuhan, membatasi isi serta penerima, memakai kanal resmi, dan mencatat pengiriman memenuhi koordinasi sekaligus kerahasiaan."
      }
    }
  },
  "TKP-025": {
    "topic": "Pengelolaan risiko",
    "optionsByOldScore": {
      "1": {
        "expected": "Menunggu kesalahan terjadi sebelum menyiapkan kontrol.",
        "score": 2,
        "explanation": "Menunggu sampai kesalahan terjadi baru menyiapkan kontrol bersifat reaktif dan membiarkan pengguna menanggung risiko yang sudah dapat diperkirakan."
      },
      "2": {
        "expected": "Membiarkan petugas menangani risiko masing-masing.",
        "score": 3,
        "explanation": "Membiarkan tiap petugas mengelola risiko sendiri memberi ruang inisiatif, tetapi tidak membangun standar kontrol, pemilik risiko, atau pemantauan bersama."
      },
      "3": {
        "expected": "Menolak perubahan tanpa menilai kemungkinan mitigasi.",
        "score": 4,
        "explanation": "Menunda perubahan sampai risiko ditelaah merupakan kehati-hatian yang tepat, tetapi belum menghasilkan uji terbatas, kontrol, atau rencana pemulihan.",
        "replacement": "Menunda penerapan sampai risiko ditelaah lebih lanjut, tetapi belum mengusulkan uji terbatas, kontrol, atau rencana pemulihan."
      },
      "4": {
        "expected": "Menerapkan penuh karena manfaat kecepatan sudah terlihat.",
        "score": 1,
        "explanation": "Menerapkan penuh meski risiko kesalahan data sudah diketahui mengekspos seluruh layanan sebelum kontrol dan pemulihan disiapkan."
      },
      "5": {
        "expected": "Mengidentifikasi risiko, menetapkan kontrol dan uji terbatas, serta menyiapkan pemantauan dan mekanisme pemulihan.",
        "score": 5,
        "explanation": "Mengidentifikasi risiko, menguji secara terbatas, menetapkan kontrol, dan menyiapkan pemantauan serta pemulihan memungkinkan inovasi tanpa mengabaikan keselamatan data."
      }
    }
  },
  "TKP-028": {
    "topic": "Orientasi masyarakat",
    "optionsByOldScore": {
      "1": {
        "expected": "Menganggap penolakan sebagai bentuk ketidakpatuhan.",
        "score": 1,
        "explanation": "Melabeli penolakan sebagai ketidakpatuhan menutup ruang dialog dan mengabaikan kebutuhan warga yang seharusnya dipahami."
      },
      "2": {
        "expected": "Hanya berdialog dengan warga yang mendukung.",
        "score": 3,
        "explanation": "Hanya berdialog dengan pendukung program menghasilkan masukan yang bias dan tidak mengungkap alasan kelompok yang terdampak atau menolak."
      },
      "3": {
        "expected": "Menghentikan program tanpa menggali alasan penolakan.",
        "score": 4,
        "explanation": "Menangguhkan program sementara dapat mencegah dampak yang belum dipahami, tetapi tanpa dialog dan pemetaan alasan penolakan, akar masalah tetap belum terselesaikan.",
        "replacement": "Menangguhkan sementara program untuk mencegah dampak yang belum dipahami, tetapi belum berdialog dengan kelompok yang menyampaikan penolakan."
      },
      "4": {
        "expected": "Memaksa program berjalan karena sudah disetujui pimpinan.",
        "score": 2,
        "explanation": "Memaksakan program hanya karena persetujuan pimpinan mengabaikan kebutuhan lapangan dan partisipasi warga yang terkena dampak."
      },
      "5": {
        "expected": "Mengadakan dialog dengan kelompok terdampak, memetakan kebutuhan dan kekhawatiran, lalu menyesuaikan rancangan berdasarkan bukti.",
        "score": 5,
        "explanation": "Mengajak kelompok terdampak berdialog, menguji kebutuhan dan kekhawatiran, lalu menyesuaikan rancangan berdasarkan bukti membangun kepercayaan dan ketepatan program."
      }
    }
  },
  "TKP-030": {
    "topic": "Etika profesional",
    "optionsByOldScore": {
      "1": {
        "expected": "Mengabaikan dampak karena bukan pekerjaan sendiri.",
        "score": 3,
        "explanation": "Menganggap dampak kesalahan bukan urusan sendiri mengabaikan tanggung jawab profesional ketika pengguna berpotensi dirugikan."
      },
      "2": {
        "expected": "Langsung menyebarkan nama rekan di media sosial.",
        "score": 1,
        "explanation": "Menyebarkan nama rekan di media sosial memperluas paparan dan mempermalukan seseorang tanpa proses koreksi atau penanganan resmi."
      },
      "3": {
        "expected": "Membicarakan kesalahan kepada rekan lain tanpa tindakan korektif.",
        "score": 4,
        "explanation": "Mengingatkan rekan secara pribadi menunjukkan upaya awal memperbaiki keadaan, tetapi belum memastikan koreksi dilakukan atau risiko dieskalasi.",
        "replacement": "Mengingatkan rekan secara pribadi bahwa kesalahan perlu diperbaiki, tetapi belum memastikan koreksi dilakukan atau risiko dieskalasi."
      },
      "4": {
        "expected": "Menutupi kesalahan demi menjaga hubungan pertemanan.",
        "score": 2,
        "explanation": "Menutupi kesalahan untuk melindungi pertemanan mengutamakan hubungan pribadi di atas kepentingan pengguna dan integritas kerja."
      },
      "5": {
        "expected": "Menyampaikan fakta kepada rekan secara profesional, membantu koreksi segera, dan melakukan eskalasi bila risiko tidak ditangani.",
        "score": 5,
        "explanation": "Menyampaikan fakta secara profesional, membantu koreksi segera, dan mengeskalasi bila risiko tidak ditangani menjaga pengguna sekaligus proses yang adil."
      }
    }
  },
  "TKP-031": {
    "topic": "Pengelolaan antrean",
    "optionsByOldScore": {
      "1": {
        "expected": "Mendahulukan seluruh pemohon yang datang belakangan.",
        "score": 1,
        "explanation": "Mendahulukan seluruh pemohon yang datang belakangan membalik urutan tanpa dasar dan merugikan pemohon yang telah menunggu."
      },
      "2": {
        "expected": "Menutup antrean tanpa informasi.",
        "score": 4,
        "explanation": "Membatasi sementara pendaftaran baru dapat membantu mengendalikan kapasitas, tetapi tanpa pemberitahuan alasan, perkiraan, atau kanal alternatif warga kehilangan kepastian.",
        "replacement": "Membatasi sementara pendaftaran baru untuk mengendalikan kapasitas, tetapi belum mengumumkan alasan, perkiraan waktu, atau kanal alternatif."
      },
      "3": {
        "expected": "Membiarkan petugas memilih pemohon berdasarkan penilaian pribadi.",
        "score": 3,
        "explanation": "Membiarkan petugas memilih berdasarkan penilaian pribadi membuat prioritas tidak konsisten dan sulit dipertanggungjawabkan."
      },
      "4": {
        "expected": "Mendahulukan siapa pun yang paling keras mengeluh.",
        "score": 2,
        "explanation": "Mendahulukan orang yang paling keras mengeluh memberi keuntungan kepada tekanan, bukan urgensi atau kriteria yang diumumkan."
      },
      "5": {
        "expected": "Menerapkan prioritas sesuai ketentuan, menjaga antrean transparan, dan menambah kanal bantuan bila tersedia.",
        "score": 5,
        "explanation": "Menerapkan prioritas kelompok rentan sesuai ketentuan, menjaga antrean transparan, dan membuka bantuan tambahan bila tersedia melindungi akses yang adil."
      }
    }
  },
  "TKP-033": {
    "topic": "Negosiasi",
    "optionsByOldScore": {
      "1": {
        "expected": "Membagi sumber daya sama rata tanpa melihat kebutuhan.",
        "score": 3,
        "explanation": "Memaksakan kebutuhan unit sendiri berdasarkan target menunjukkan advokasi kepentingan, tetapi mengabaikan urgensi serta dampak unit lain."
      },
      "2": {
        "expected": "Menghindari diskusi hingga salah satu unit menyerah.",
        "score": 4,
        "explanation": "Pembagian sementara yang sama dapat menjaga kegiatan tetap berjalan, tetapi tanpa membandingkan urgensi dan dampak belum tentu menghasilkan alokasi yang adil.",
        "replacement": "Mengusulkan pembagian sementara yang sama agar kegiatan tetap berjalan, tetapi belum membandingkan urgensi dan dampak kebutuhan kedua unit."
      },
      "3": {
        "expected": "Menyerahkan seluruh sumber daya kepada unit yang lebih senior.",
        "score": 2,
        "explanation": "Memberikan seluruh sumber daya kepada unit yang lebih senior memakai hierarki, bukan kebutuhan dan manfaat layanan, sebagai dasar keputusan."
      },
      "4": {
        "expected": "Memaksakan kebutuhan unit sendiri karena target lebih tinggi.",
        "score": 1,
        "explanation": "Menghindari pembicaraan sampai salah satu pihak menyerah bukan negosiasi; cara ini menunda penyelesaian dan merusak kerja sama."
      },
      "5": {
        "expected": "Menyepakati kriteria prioritas berdasarkan dampak layanan, mencari opsi berbagi, dan mendokumentasikan kesepakatan.",
        "score": 5,
        "explanation": "Menyepakati kriteria berdasarkan dampak, mencari peluang berbagi, dan mendokumentasikan hasil memberi keputusan yang transparan serta dapat dijalankan."
      }
    }
  },
  "TKP-036": {
    "topic": "Keselamatan kerja",
    "optionsByOldScore": {
      "1": {
        "expected": "Memindahkan kabel tanpa mengamankan sumber listrik.",
        "score": 1,
        "explanation": "Memindahkan kabel yang masih bertegangan tanpa mengisolasi sumber listrik menimbulkan risiko sengatan dan cedera langsung."
      },
      "2": {
        "expected": "Memperbaiki sendiri tanpa kompetensi atau alat yang sesuai.",
        "score": 3,
        "explanation": "Mencoba memperbaiki tanpa kompetensi dapat memperburuk bahaya; tindakan perbaikan harus dilakukan oleh petugas yang berwenang dan terlatih."
      },
      "3": {
        "expected": "Menunggu sampai ada orang yang melaporkan insiden.",
        "score": 4,
        "explanation": "Menjauhkan pengunjung dan meminta laporan mengurangi paparan awal, tetapi area belum diamankan dan penanganan teknis belum dipastikan segera.",
        "replacement": "Menjauhkan pengunjung dari titik bahaya dan meminta laporan dibuat, tetapi belum mengamankan area atau memastikan petugas kompeten segera menangani."
      },
      "4": {
        "expected": "Menutup kabel dengan kertas dan melanjutkan kegiatan.",
        "score": 2,
        "explanation": "Menutup kabel dengan kertas lalu melanjutkan kegiatan memberi rasa aman palsu dan membiarkan bahaya listrik tetap ada."
      },
      "5": {
        "expected": "Mengamankan area sementara, memberi peringatan, dan segera melaporkan agar petugas berwenang memperbaiki dengan aman.",
        "score": 5,
        "explanation": "Mengamankan area, memberi peringatan, dan segera meminta petugas kompeten menangani sumber bahaya mengutamakan pencegahan cedera."
      }
    }
  },
  "TKP-039": {
    "topic": "Pengendalian mutu data",
    "optionsByOldScore": {
      "1": {
        "expected": "Menggunakan angka yang terakhir diperbarui tanpa pemeriksaan.",
        "score": 2,
        "explanation": "Memilih angka terbesar agar cakupan tampak luas adalah seleksi yang memihak hasil tertentu, bukan pengendalian mutu berbasis bukti."
      },
      "2": {
        "expected": "Menghapus salah satu basis data tanpa dokumentasi.",
        "score": 1,
        "explanation": "Menghapus salah satu basis data tanpa dokumentasi menghilangkan sumber pembanding dan merusak jejak audit."
      },
      "3": {
        "expected": "Mengambil rata-rata kedua angka tanpa memeriksa sebab selisih.",
        "score": 3,
        "explanation": "Mengambil rata-rata sebelum memahami sebab selisih dapat menghasilkan angka yang tidak mewakili definisi atau periode mana pun."
      },
      "4": {
        "expected": "Memilih angka yang paling besar agar cakupan tampak luas.",
        "score": 4,
        "explanation": "Memakai data yang paling baru sebagai acuan sementara dapat menjadi titik awal, tetapi tanpa memeriksa definisi, periode, dan sumber, angka belum layak ditetapkan.",
        "replacement": "Menggunakan basis data yang paling baru diperbarui sebagai acuan sementara, tetapi belum memeriksa definisi, periode, dan sumber datanya."
      },
      "5": {
        "expected": "Mencocokkan definisi, periode, dan sumber data, menelusuri selisih, lalu menetapkan data rujukan dengan catatan metodologi.",
        "score": 5,
        "explanation": "Mencocokkan definisi, periode, dan sumber, menelusuri selisih, lalu mencatat metodologi membuat angka rujukan dapat diuji ulang."
      }
    }
  },
  "TKP-040": {
    "topic": "Etika penggunaan AI",
    "optionsByOldScore": {
      "1": {
        "expected": "Membagikan akun AI pribadi kepada seluruh tim.",
        "score": 3,
        "explanation": "Berbagi akun AI pribadi dengan seluruh tim melemahkan kontrol akses dan jejak penggunaan, walau tidak otomatis berarti data sudah diunggah."
      },
      "2": {
        "expected": "Mengunggah sebagian data tanpa persetujuan atau penilaian risiko.",
        "score": 2,
        "explanation": "Mengunggah sebagian data tanpa memeriksa dasar pemrosesan atau risiko tetap memproses data pribadi tanpa penilaian yang diperlukan."
      },
      "3": {
        "expected": "Menghapus nama saja meski data lain masih mengidentifikasi orang.",
        "score": 4,
        "explanation": "Menyamarkan nama dan memeriksa pengenal langsung merupakan langkah minimisasi awal, tetapi belum menguji pengenal tidak langsung atau memastikan layanan disetujui.",
        "replacement": "Menyamarkan nama dan memeriksa pengenal langsung, tetapi belum menguji apakah kombinasi data lain masih dapat mengidentifikasi pemohon atau memastikan layanan disetujui."
      },
      "4": {
        "expected": "Mencoba dengan data asli karena hasilnya lebih akurat.",
        "score": 1,
        "explanation": "Mengunggah data pribadi mentah ke layanan AI publik demi akurasi tanpa verifikasi dasar hukum, kebijakan, dan pengamanan merupakan risiko tertinggi."
      },
      "5": {
        "expected": "Memeriksa kebijakan dan dasar pemrosesan, tidak mengunggah data sensitif ke layanan yang tidak disetujui, dan mencari alternatif aman.",
        "score": 5,
        "explanation": "Memeriksa dasar pemrosesan dan kebijakan instansi, menghindari layanan yang tidak disetujui, serta memilih alternatif aman menjaga privasi dan manfaat teknologi."
      }
    }
  },
  "TKP-041": {
    "topic": "Penanganan pengaduan",
    "optionsByOldScore": {
      "1": {
        "expected": "Meminta pelapor menyelesaikan sendiri dengan petugas terlapor.",
        "score": 2,
        "explanation": "Meminta pelapor menyelesaikan sendiri dengan petugas terlapor dapat membuat pelapor menghadapi pihak yang diadukan dan tidak menjamin pemeriksaan independen."
      },
      "2": {
        "expected": "Menyebarkan identitas pelapor untuk mencari saksi.",
        "score": 1,
        "explanation": "Menyebarkan identitas pelapor kepada pihak lain memperbesar risiko intimidasi atau pembalasan dan melanggar kerahasiaan."
      },
      "3": {
        "expected": "Mengabaikan laporan karena bukti belum lengkap.",
        "score": 4,
        "explanation": "Mencatat aduan dan meminta informasi tambahan merupakan awal yang berguna, tetapi belum melakukan verifikasi awal atau meneruskan laporan melalui kanal pengawasan.",
        "replacement": "Mencatat pengaduan dan meminta informasi tambahan, tetapi belum memulai verifikasi awal atau meneruskan laporan melalui kanal pengawasan."
      },
      "4": {
        "expected": "Menganggap laporan benar dan langsung menghukum petugas.",
        "score": 3,
        "explanation": "Menganggap tuduhan terbukti dan langsung menghukum mengabaikan asas pemeriksaan yang adil serta hak pihak yang dilaporkan untuk diverifikasi."
      },
      "5": {
        "expected": "Mencatat pengaduan secara netral, menjaga kerahasiaan pelapor, memeriksa bukti, dan meneruskan ke kanal pengawasan.",
        "score": 5,
        "explanation": "Mencatat secara netral, menjaga identitas pelapor, memeriksa bukti, dan meneruskan ke pengawasan menjaga kerahasiaan sekaligus proses yang adil."
      }
    }
  },
  "TKP-043": {
    "topic": "Orientasi keberlanjutan",
    "optionsByOldScore": {
      "1": {
        "expected": "Menghentikan program tanpa mengevaluasi manfaat.",
        "score": 1,
        "explanation": "Menghentikan program tanpa mengevaluasi manfaat mengabaikan hasil yang sudah dicapai dan tidak memberi dasar untuk keputusan keberlanjutan."
      },
      "2": {
        "expected": "Mengurangi dokumentasi agar program mudah diubah.",
        "score": 3,
        "explanation": "Mengurangi dokumentasi agar program mudah diubah justru melemahkan serah terima, pembelajaran, dan akuntabilitas perubahan."
      },
      "3": {
        "expected": "Menganggap keberlanjutan sebagai urusan periode berikutnya.",
        "score": 4,
        "explanation": "Mengenali risiko pendanaan dan memasukkannya ke agenda periode berikutnya menunjukkan kesadaran, tetapi belum menyusun langkah keberlanjutan yang dapat dimulai sekarang.",
        "replacement": "Mencatat risiko berakhirnya pendanaan untuk dibahas pada periode berikutnya, tetapi belum mengidentifikasi langkah keberlanjutan yang dapat dimulai sekarang."
      },
      "4": {
        "expected": "Menghabiskan anggaran tahun berjalan untuk memperluas kegiatan tanpa rencana lanjut.",
        "score": 2,
        "explanation": "Memperluas kegiatan dengan menghabiskan anggaran tanpa rencana sesudah proyek berakhir dapat menciptakan kewajiban yang tidak mampu dipertahankan."
      },
      "5": {
        "expected": "Menyusun rencana keberlanjutan, memperkuat kapasitas pelaksana, dan mengidentifikasi sumber daya serta indikator jangka panjang.",
        "score": 5,
        "explanation": "Menyusun rencana lanjutan, memperkuat kapasitas pelaksana, dan menetapkan sumber daya serta indikator jangka panjang menjaga manfaat program."
      }
    }
  },
  "TKP-044": {
    "topic": "Etika penggunaan fasilitas",
    "optionsByOldScore": {
      "1": {
        "expected": "Membahasnya dengan rekan tanpa melakukan tindak lanjut.",
        "score": 4,
        "explanation": "Mengingatkan rekan bahwa kendaraan hanya untuk tugas merupakan langkah awal yang benar, tetapi belum memastikan penggunaan dihentikan atau melapor melalui penanggung jawab.",
        "replacement": "Mengingatkan rekan secara lisan bahwa kendaraan hanya untuk tugas, tetapi belum memastikan penggunaan dihentikan atau melapor kepada penanggung jawab."
      },
      "2": {
        "expected": "Menyetujui selama kendaraan dikembalikan dalam keadaan baik.",
        "score": 2,
        "explanation": "Menyetujui penggunaan pribadi selama kendaraan kembali baik tetap membenarkan pemanfaatan aset negara di luar tugas."
      },
      "3": {
        "expected": "Ikut menggunakan karena tidak ada biaya langsung.",
        "score": 1,
        "explanation": "Ikut menggunakan kendaraan untuk urusan pribadi berarti turut serta dalam penyalahgunaan fasilitas kedinasan."
      },
      "4": {
        "expected": "Membiarkan karena penggunaan hanya sebentar.",
        "score": 3,
        "explanation": "Membiarkan karena pemakaian singkat tetap menoleransi penggunaan di luar tugas dan tidak mengingatkan aturan."
      },
      "5": {
        "expected": "Mengingatkan aturan penggunaan aset, menolak ikut serta, dan melaporkan indikasi penyalahgunaan melalui mekanisme yang tepat.",
        "score": 5,
        "explanation": "Mengingatkan aturan, menolak ikut serta, dan melaporkan indikasi melalui jalur tepat melindungi aset tanpa bertindak berlebihan."
      }
    }
  },
  "TKP-045": {
    "topic": "Pengelolaan ekspektasi pengguna",
    "optionsByOldScore": {
      "1": {
        "expected": "Mengabaikan pertanyaan karena standar waktu sudah dipublikasikan.",
        "score": 2,
        "explanation": "Mengabaikan pertanyaan karena standar waktu sudah dipublikasikan tidak membantu pemohon memahami status atau langkah berikutnya."
      },
      "2": {
        "expected": "Meminta pemohon menghubungi petugas lain untuk mencari jalan pintas.",
        "score": 1,
        "explanation": "Mengarahkan pemohon mencari jalan pintas mendorong prosedur tidak resmi dan menciptakan perlakuan khusus."
      },
      "3": {
        "expected": "Mengatakan tidak bisa tanpa menjelaskan proses.",
        "score": 4,
        "explanation": "Memberi tahu bahwa percepatan belum dapat dipastikan menjaga kejujuran, tetapi belum menjelaskan tahapan atau memeriksa jalur prioritas yang sah.",
        "replacement": "Memberi tahu pemohon bahwa waktu standar belum dapat dipercepat dengan pasti, tetapi belum menjelaskan tahapan atau memeriksa jalur prioritas yang sah."
      },
      "4": {
        "expected": "Menjanjikan selesai lebih cepat meski tidak dapat dipastikan.",
        "score": 3,
        "explanation": "Menjanjikan waktu lebih cepat tanpa kepastian menenangkan sesaat, tetapi membentuk harapan palsu dan dapat merusak kepercayaan."
      },
      "5": {
        "expected": "Menjelaskan standar waktu dan tahapan secara transparan, memeriksa apakah ada jalur prioritas yang sah, dan memberi pembaruan status.",
        "score": 5,
        "explanation": "Menjelaskan standar dan tahap layanan, memeriksa opsi prioritas yang sah, serta memberi pembaruan status mengelola harapan secara jujur."
      }
    }
  },
    "TKP-006": {
      "topic": "Komunikasi",
      "optionsByOldScore": {
        "1": {
          "expected": "Menyalahkan petugas lain yang menyampaikan informasi sebelumnya.",
          "score": 2,
          "explanation": "Menyalahkan petugas lain tanpa memeriksa informasi yang keliru mengalihkan tanggung jawab dan tidak membantu warga memahami persyaratan yang berlaku."
        },
        "2": {
          "expected": "Mengakhiri percakapan dan meminta warga membaca pengumuman sendiri.",
          "score": 1,
          "explanation": "Mengakhiri percakapan tanpa membantu klarifikasi meninggalkan kebutuhan warga, memperbesar ketegangan, dan membuat informasi resmi tidak benar-benar dapat diakses."
        },
        "3": {
          "expected": "Mengulang istilah teknis dari aturan tanpa memeriksa pemahaman warga.",
          "score": 3,
          "explanation": "Mengacu pada aturan menjaga ketepatan informasi, tetapi mengulang istilah teknis tanpa menyesuaikan bahasa dan memeriksa pemahaman belum menyelesaikan kesalahpahaman."
        },
        "4": {
          "expected": "Membalas dengan nada sama agar warga memahami batas kesopanan.",
          "score": 4,
          "explanation": "Menjaga nada tetap tenang dan menyampaikan inti perubahan sesuai aturan merupakan langkah yang lebih konstruktif, tetapi belum memeriksa pemahaman warga atau menunjukkan kanal klarifikasi.",
          "replacement": "Menjaga nada tetap tenang dan menyampaikan inti perubahan sesuai aturan, tetapi belum memeriksa pemahaman warga atau menunjukkan kanal klarifikasi."
        },
        "5": {
          "expected": "Mendengarkan tanpa menyela, menjelaskan perubahan dengan bahasa sederhana dan bukti resmi, lalu menunjukkan kanal klarifikasi.",
          "score": 5,
          "explanation": "Mendengar tanpa menyela, menjelaskan dengan bahasa yang mudah dipahami dan bukti resmi, lalu memberi kanal klarifikasi menangani emosi sekaligus kebutuhan informasi warga."
        }
      }
    },
    "TKP-010": {
      "topic": "Keamanan informasi",
      "optionsByOldScore": {
        "1": {
          "expected": "Menolak membantu sama sekali meski ada prosedur pemulihan.",
          "score": 3,
          "explanation": "Tidak membagikan kredensial menjaga kontrol akses, tetapi menolak membantu melalui prosedur pemulihan yang tersedia membuat rekan tetap terhambat dan mengabaikan kolaborasi."
        },
        "2": {
          "expected": "Memakai satu akun bersama agar pekerjaan cepat selesai.",
          "score": 1,
          "explanation": "Menggunakan akun bersama menghilangkan akuntabilitas pemilik tindakan, melemahkan kontrol akses, dan menyulitkan penelusuran aktivitas ketika terjadi insiden."
        },
        "3": {
          "expected": "Mengirim kata sandi melalui pesan pribadi yang dianggap aman.",
          "score": 2,
          "explanation": "Mengirim kata sandi melalui pesan pribadi tetap membuka kredensial kepada kanal yang tidak dirancang untuk pemulihan akun dan tidak menghilangkan risiko penyalahgunaan."
        },
        "4": {
          "expected": "Memberikan kata sandi sementara lalu menggantinya nanti.",
          "score": 4,
          "explanation": "Tidak membagikan kata sandi dan mengarahkan rekan ke pemulihan resmi menjaga batas akses, tetapi belum membantu menghubungi dukungan TI atau memastikan akses pulih.",
          "replacement": "Tidak membagikan kata sandi dan mengarahkan rekan ke prosedur pemulihan akun resmi, tetapi belum membantu menghubungi dukungan TI atau memastikan akses kembali pulih."
        },
        "5": {
          "expected": "Tidak membagikan kata sandi, membantu rekan memakai prosedur pemulihan akun resmi, dan menghubungi dukungan TI bila perlu.",
          "score": 5,
          "explanation": "Menjaga kerahasiaan kredensial sambil membantu pemulihan lewat prosedur resmi dan dukungan TI menyelesaikan kebutuhan kerja tanpa mengorbankan kontrol akses."
        }
      }
    },
    "TKP-013": {
      "topic": "Empati",
      "optionsByOldScore": {
        "1": {
          "expected": "Mengalihkan pemohon ke loket lain tanpa penjelasan.",
          "score": 3,
          "explanation": "Mengalihkan pemohon mungkin mengarahkannya ke layanan yang lebih sesuai, tetapi tanpa penjelasan tentang alasan, tujuan, atau langkah berikutnya pemohon tetap kebingungan."
        },
        "2": {
          "expected": "Mempercepat percakapan agar antrean segera berkurang.",
          "score": 1,
          "explanation": "Memotong interaksi demi mengurangi antrean mengutamakan kecepatan petugas daripada kebutuhan pemohon dan berisiko menghasilkan layanan yang keliru."
        },
        "3": {
          "expected": "Meminta pemohon datang kembali dengan pendamping tanpa menilai kebutuhan.",
          "score": 2,
          "explanation": "Meminta pemohon membawa pendamping tanpa menilai kebutuhannya memindahkan beban komunikasi kepada pemohon dan dapat mengurangi kemandirian serta martabatnya."
        },
        "4": {
          "expected": "Menyelesaikan kalimat pemohon dan langsung mengambil kesimpulan.",
          "score": 4,
          "explanation": "Memberi waktu dan mendengarkan pemohon menunjukkan perhatian, tetapi belum mengajukan pertanyaan klarifikasi untuk memastikan kebutuhan yang sebenarnya sebelum menyimpulkan.",
          "replacement": "Memberi waktu kepada pemohon untuk menyampaikan masalahnya dan mendengarkan, tetapi belum mengajukan pertanyaan klarifikasi untuk memastikan kebutuhan yang sebenarnya."
        },
        "5": {
          "expected": "Memberi waktu, mengajukan pertanyaan klarifikasi yang sopan, memastikan kebutuhan dipahami, dan menjelaskan pilihan bantuan.",
          "score": 5,
          "explanation": "Memberi ruang bicara, mengklarifikasi dengan sopan, memastikan pemahaman, dan menjelaskan pilihan bantuan menunjukkan empati yang menghormati pemohon sekaligus menghasilkan tindak lanjut tepat."
        }
      }
    },
    "TKP-024": {
      "topic": "Pelayanan inklusif",
      "optionsByOldScore": {
        "1": {
          "expected": "Menyarankan pengguna memakai layanan lain yang tidak setara.",
          "score": 1,
          "explanation": "Mengarahkan pengguna ke layanan yang tidak setara mengurangi hak aksesnya dan menjadikan disabilitas sebagai alasan untuk menerima mutu layanan yang lebih rendah."
        },
        "2": {
          "expected": "Meminta pengguna menunggu sampai sistem diperbarui tanpa alternatif.",
          "score": 3,
          "explanation": "Menunggu perbaikan sistem mengakui adanya hambatan akses dan menghindari jalan pintas yang tidak aman, tetapi tanpa bantuan sementara kebutuhan pengguna tetap tidak terpenuhi."
        },
        "3": {
          "expected": "Menggunakan perangkat milik pribadi tanpa izin dan prosedur.",
          "score": 2,
          "explanation": "Memakai perangkat pribadi tanpa izin atau prosedur dapat mengekspos data dan melewati kontrol instansi, meskipun maksudnya membantu pengguna."
        },
        "4": {
          "expected": "Meminta pengguna membawa pendamping setiap kali datang.",
          "score": 4,
          "explanation": "Memberikan bantuan langsung untuk menyelesaikan kebutuhan saat ini merupakan langkah awal, tetapi belum menyediakan alternatif akses yang setara atau mengusulkan perbaikan sistem.",
          "replacement": "Menawarkan bantuan langsung untuk menyelesaikan kebutuhan pengguna saat ini, tetapi belum memastikan alternatif akses yang setara atau melaporkan kebutuhan perbaikan sistem."
        },
        "5": {
          "expected": "Menyediakan bantuan dan alternatif akses yang setara, lalu melaporkan kebutuhan aksesibilitas untuk perbaikan sistem.",
          "score": 5,
          "explanation": "Menyediakan dukungan dan alternatif yang setara sekarang, lalu melaporkan hambatan untuk perbaikan sistem, menjaga akses langsung sekaligus mendorong layanan yang inklusif."
        }
      }
    },
    "TKP-032": {
      "topic": "Penyelesaian masalah",
      "optionsByOldScore": {
        "1": {
          "expected": "Menerapkan solusi sementara tanpa mencatat dampaknya.",
          "score": 3,
          "explanation": "Solusi sementara dapat menjaga layanan tetap berjalan, tetapi tanpa catatan dampak petugas kehilangan bukti untuk menilai efektivitas dan mencegah gangguan berulang."
        },
        "2": {
          "expected": "Mengabaikan gangguan selama layanan masih bisa berjalan.",
          "score": 2,
          "explanation": "Membiarkan gangguan karena layanan belum berhenti total mengabaikan dampak kumulatif dan risiko memburuk, sehingga penyebabnya tetap tidak ditangani."
        },
        "3": {
          "expected": "Menyalahkan operator yang terakhir bertugas.",
          "score": 1,
          "explanation": "Menyalahkan operator tanpa bukti mengalihkan perhatian dari penyebab masalah, berisiko menciptakan tuduhan tidak adil, dan tidak memulihkan mutu layanan."
        },
        "4": {
          "expected": "Mengganti seluruh perangkat tanpa diagnosis.",
          "score": 4,
          "explanation": "Mencatat gangguan dan meminta pemeriksaan teknis merupakan langkah awal yang terarah, tetapi belum mengumpulkan kronologi penyebab atau memantau efektivitas perbaikan.",
          "replacement": "Mencatat waktu gangguan dan meminta petugas teknis memeriksa perangkat, tetapi belum mengumpulkan kronologi penyebab atau memantau efektivitas perbaikan."
        },
        "5": {
          "expected": "Mengumpulkan kronologi dan data, menguji kemungkinan penyebab, melibatkan pihak teknis, dan memantau hasil perbaikan.",
          "score": 5,
          "explanation": "Mengumpulkan kronologi, menguji dugaan dengan data, melibatkan tenaga teknis, dan memantau hasil menyelesaikan akar masalah serta mencegah gangguan berulang."
        }
      }
    },
    "TKP-035": {
      "topic": "Kreativitas kerja",
      "optionsByOldScore": {
        "1": {
          "expected": "Menerapkan seluruh ide sekaligus tanpa uji.",
          "score": 1,
          "explanation": "Menerapkan semua perubahan sekaligus tanpa pengujian dapat mengganggu proses layanan, membuat sumber kesalahan sulit diketahui, dan mengabaikan kontrol perubahan."
        },
        "2": {
          "expected": "Memilih ide paling menarik tanpa mengukur manfaat.",
          "score": 3,
          "explanation": "Memilih ide yang tampak menarik menunjukkan inisiatif, tetapi tanpa ukuran manfaat dan dampak keputusan bertumpu pada kesan, bukan bukti."
        },
        "3": {
          "expected": "Menolak ide karena belum pernah dilakukan sebelumnya.",
          "score": 2,
          "explanation": "Menolak usulan hanya karena belum pernah dicoba menutup ruang inovasi dan tidak menilai apakah perubahan dapat diuji secara aman."
        },
        "4": {
          "expected": "Mengubah proses langsung tanpa persetujuan pemilik proses.",
          "score": 4,
          "explanation": "Membahas usulan dengan pemilik proses dan meminta persetujuan awal menghormati tata kelola, tetapi belum menyiapkan uji terbatas atau ukuran keberhasilan.",
          "replacement": "Membahas usulan dengan pemilik proses dan meminta persetujuan awal, tetapi belum menyiapkan uji terbatas atau ukuran keberhasilan."
        },
        "5": {
          "expected": "Mengajak tim memetakan proses, memilih perubahan yang aman, menguji hasil, dan mendokumentasikan standar baru.",
          "score": 5,
          "explanation": "Memetakan proses bersama tim, memilih perubahan aman, menguji manfaat, dan mendokumentasikan standar membuat inovasi terukur serta dapat dipertanggungjawabkan."
        }
      }
    },
    "TKP-038": {
      "topic": "Pengambilan perspektif",
      "optionsByOldScore": {
        "1": {
          "expected": "Hanya meminta masukan dari pengguna yang paling aktif.",
          "score": 3,
          "explanation": "Meminta masukan pengguna aktif membuka ruang partisipasi, tetapi sampelnya bias dan dapat melewatkan hambatan kelompok yang kurang terdengar."
        },
        "2": {
          "expected": "Menghapus kebijakan tanpa mengukur dampaknya.",
          "score": 1,
          "explanation": "Menghapus kebijakan tanpa menilai dampak dan konsekuensi dapat menciptakan masalah baru serta menghilangkan dasar keputusan yang dapat dipertanggungjawabkan."
        },
        "3": {
          "expected": "Mempertahankan aturan sama persis meski menciptakan hambatan yang tidak perlu.",
          "score": 2,
          "explanation": "Mempertahankan aturan tanpa mempertimbangkan hambatan yang dapat dihindari mengabaikan kebutuhan berbeda dan membuat akses tidak setara."
        },
        "4": {
          "expected": "Menganggap satu pengalaman pengguna mewakili semua kelompok.",
          "score": 4,
          "explanation": "Mencatat pengalaman satu pengguna sebagai sinyal awal dan mempertimbangkan penyesuaian menunjukkan keterbukaan, tetapi belum membandingkannya dengan pengalaman kelompok terdampak lain.",
          "replacement": "Mencatat pengalaman satu pengguna sebagai sinyal awal dan mempertimbangkan penyesuaian, tetapi belum membandingkannya dengan pengalaman kelompok terdampak lain."
        },
        "5": {
          "expected": "Mengumpulkan masukan terpilah dari kelompok terdampak dan menilai penyesuaian yang adil tanpa mengubah tujuan layanan.",
          "score": 5,
          "explanation": "Mengumpulkan masukan terpilah dan menilai penyesuaian berdasarkan dampak menjaga tujuan layanan sekaligus memastikan keputusan mempertimbangkan kelompok yang berbeda."
        }
      }
    },
    "TKP-042": {
      "topic": "Pengelolaan sumber daya",
      "optionsByOldScore": {
        "1": {
          "expected": "Membeli alat baru tanpa mengecek pemanfaatan yang ada.",
          "score": 3,
          "explanation": "Pengadaan tambahan dapat membantu kapasitas, tetapi tanpa memeriksa inventaris dan tingkat pemakaian, pembelian berisiko boros dan tidak menyelesaikan distribusi."
        },
        "2": {
          "expected": "Membiarkan unit berebut alat saat dibutuhkan.",
          "score": 2,
          "explanation": "Membiarkan unit berebut peralatan tanpa pengaturan membuat layanan tidak pasti, menghambat kerja sama, dan membuka peluang konflik antarunit."
        },
        "3": {
          "expected": "Memberikan alat kepada unit yang paling dekat dengan pimpinan.",
          "score": 1,
          "explanation": "Mengalokasikan alat berdasarkan kedekatan dengan pimpinan merupakan favoritisme yang mengabaikan urgensi, dampak layanan, dan kebutuhan unit lain."
        },
        "4": {
          "expected": "Menyimpan alat di unit sendiri agar selalu tersedia.",
          "score": 4,
          "explanation": "Mendata kebutuhan dan ketersediaan peralatan unit sendiri membantu perencanaan, tetapi belum mengoordinasikan peminjaman atau pemakaian bersama lintas unit.",
          "replacement": "Mendata kebutuhan dan ketersediaan peralatan di unit sendiri, tetapi belum mengatur peminjaman bersama atau berkoordinasi dengan unit lain."
        },
        "5": {
          "expected": "Membuat inventaris kebutuhan, menetapkan prioritas berdasarkan urgensi dan dampak, serta mengatur pemakaian bersama.",
          "score": 5,
          "explanation": "Mencatat kebutuhan, memprioritaskan berdasarkan urgensi dan dampak layanan, lalu mengatur pemakaian bersama mengoptimalkan aset secara transparan dan adil."
        }
      }
    }
};
  const questions = window.SKD_BATCH_02?.questions;
  if (!Array.isArray(questions)) throw new Error("Batch 02 must load before TKP calibration.");

  const normalize = (value) => String(value ?? "").trim().replace(/\s+/g, " ").toLocaleLowerCase("id-ID");
  let appliedQuestions = 0;

  for (const [archetype, definition] of Object.entries(definitions)) {
    const matches = questions.filter((question) => question.id.endsWith("-" + archetype));
    if (matches.length !== 10) {
      throw new Error(archetype + " must have exactly 10 contextual variants; found " + matches.length);
    }

    for (const question of matches) {
      if (question.score_rationales) {
        throw new Error("Refusing to overwrite existing score rationales: " + question.id);
      }
      if (!Array.isArray(question.o) || question.o.length !== 5 ||
          !Array.isArray(question.scores) || question.scores.length !== 5) {
        throw new Error("Invalid TKP options or scores: " + question.id);
      }

      const nextScores = [];
      const rationales = {};
      question.o.forEach((option, index) => {
        const oldScore = String(question.scores[index]);
        const rule = definition.optionsByOldScore[oldScore];
        if (!rule) throw new Error(question.id + " has unexpected original score " + oldScore);
        if (normalize(option) !== normalize(rule.expected)) {
          throw new Error(question.id + " option mapping changed unexpectedly at original score " + oldScore);
        }
        if (rule.replacement) question.o[index] = rule.replacement;
        nextScores.push(rule.score);
        rationales["ABCDE"[index]] = "Skor " + rule.score + " — " + rule.explanation;
      });

      if (nextScores.slice().sort((a,b)=>a-b).join(",") !== "1,2,3,4,5") {
        throw new Error(question.id + " calibration must preserve each score 1–5 exactly once");
      }
      question.scores = nextScores;
      question.score_rationales = rationales;
      appliedQuestions += 1;
    }
  }

  window.SKD_BATCH_02_TKP_CALIBRATION = {
    patternCount: Object.keys(definitions).length,
    questionCount: appliedQuestions,
    revisedOptionCount: Object.values(definitions).reduce((count, definition) =>
      count + Object.values(definition.optionsByOldScore).filter((rule) => Boolean(rule.replacement)).length, 0)
  };
})();
