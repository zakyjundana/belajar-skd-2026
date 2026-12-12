/* Editorial calibration for the remaining 18 Batch 02 TKP archetypes.
   Together with batch-02-tkp-calibration.js, all 45 archetypes receive an internal
   score ladder and A–E rationales. This is not an official BKN key or independent certification. */
(function applyRemainingTkpCalibration18() {
  const definitions = {
  "TKP-001": {
    "expectedOptions": [
      "Menutup loket sampai sistem pulih tanpa memberi informasi lanjutan.",
      "Menjelaskan gangguan, menyampaikan perkiraan pemulihan yang sudah diverifikasi, dan memberi pembaruan berkala, tetapi belum membuka pencatatan antrean manual atau jalur prioritas.",
      "Menjelaskan gangguan dan meminta pemohon kembali setelah sistem pulih, tetapi belum memeriksa urgensi atau menawarkan kanal alternatif.",
      "Mendahulukan pemohon yang dikenal agar keluhan cepat reda.",
      "Menjelaskan gangguan, membuka antrean manual yang tercatat, memprioritaskan kebutuhan mendesak sesuai aturan, dan memberi pembaruan berkala."
    ],
    "scores": [
      2,
      4,
      3,
      1,
      5
    ],
    "rationales": [
      "Menutup loket tanpa memberi informasi menghentikan layanan dan membuat warga kehilangan kepastian. Jika sistem tidak dapat dipakai, setidaknya perlu penjelasan dan alternatif yang aman.",
      "Menyampaikan gangguan, perkiraan pemulihan yang terverifikasi, dan pembaruan berkala membantu warga merencanakan langkah. Namun opsi ini belum menyediakan pencatatan manual atau prioritas untuk kebutuhan mendesak.",
      "Meminta semua pemohon kembali setelah sistem pulih memberi langkah sederhana, tetapi mengabaikan urgensi dan belum memeriksa pilihan layanan alternatif yang masih mungkin.",
      "Mendahulukan kenalan merupakan favoritisme karena urutan ditentukan hubungan pribadi, bukan urgensi atau kriteria layanan yang sah. Tindakan itu merusak keadilan dan kepercayaan warga.",
      "Menjelaskan gangguan, menjaga catatan antrean, memprioritaskan kebutuhan mendesak berdasarkan aturan, dan memberi pembaruan menjaga layanan tetap adil serta akuntabel."
    ]
  },
  "TKP-002": {
    "expectedOptions": [
      "Menghapus data pendukung yang menunjukkan selisih.",
      "Menyampaikan keberatan kepada atasan dan meminta pelaporan memakai data sebenarnya, tetapi belum menyiapkan analisis penyebab atau usulan perbaikan.",
      "Meminta arahan tentang cara melaporkan selisih target, tetapi belum secara tegas menolak permintaan untuk mengubah angka.",
      "Mengubah angka sedikit agar tidak terlalu terlihat.",
      "Menolak perubahan yang tidak berdasar, menyajikan data sebenarnya, dan menawarkan analisis penyebab serta rencana perbaikan."
    ],
    "scores": [
      2,
      4,
      3,
      1,
      5
    ],
    "rationales": [
      "Menghapus data pendukung menyembunyikan bukti selisih dan melemahkan akuntabilitas, meskipun tidak secara langsung memperbaiki angka pada laporan.",
      "Menolak perubahan dan meminta laporan memakai data sebenarnya menjaga integritas, tetapi belum menambahkan analisis penyebab atau rencana perbaikan untuk menjawab target yang tidak tercapai.",
      "Meminta arahan tentang cara melaporkan selisih menunjukkan upaya mencari prosedur, tetapi belum tegas menolak manipulasi atau memastikan angka tetap benar.",
      "Mengubah angka dengan sengaja agar selisih tidak terlihat merupakan pemalsuan data dan dapat menyesatkan pengambilan keputusan. Ini merupakan tindakan paling merusak integritas.",
      "Menolak permintaan yang tidak berdasar, menyajikan angka sebenarnya, serta menyiapkan analisis penyebab dan rencana perbaikan menggabungkan kejujuran dengan penyelesaian masalah."
    ]
  },
  "TKP-004": {
    "expectedOptions": [
      "Mempelajari panduan, mencoba pada lingkungan uji, berbagi temuan dengan tim, dan meminta pendampingan untuk kendala yang belum terpecahkan.",
      "Mempelajari panduan resmi dan menunggu pelatihan praktik untuk fitur yang belum dipahami, tetapi belum mencoba di lingkungan uji.",
      "Tetap memakai cara lama tanpa memberi tahu pengelola sistem.",
      "Meminta rekan mengerjakan semua transaksi digital untuk selamanya.",
      "Menyalahkan aplikasi di depan pengguna tanpa mengumpulkan bukti."
    ],
    "scores": [
      5,
      4,
      3,
      2,
      1
    ],
    "rationales": [
      "Mempelajari panduan, berlatih di lingkungan uji, berbagi temuan, dan meminta pendampingan untuk kendala yang tersisa menunjukkan adaptasi aktif sekaligus membantu tim bertransisi dengan aman.",
      "Mempelajari panduan resmi dan menunggu pelatihan praktik untuk fitur yang belum dipahami lebih aman daripada mencoba tanpa arahan, tetapi belum menguji fitur yang sudah dapat dipelajari secara mandiri.",
      "Tetap memakai cara lama tanpa memberi tahu pengelola sistem menghambat transisi, menyembunyikan hambatan, dan dapat membuat layanan tidak konsisten.",
      "Menyerahkan seluruh transaksi digital kepada rekan secara permanen menciptakan ketergantungan dan tidak membangun kompetensi yang diperlukan dalam pekerjaan.",
      "Menyalahkan aplikasi di depan pengguna tanpa bukti tidak menyelesaikan kendala, mengurangi kepercayaan, dan mengabaikan kewajiban mencari penyebab secara profesional."
    ]
  },
  "TKP-005": {
    "expectedOptions": [
      "Menyusun daftar pekerjaan tertunda dan meminta penyesuaian target, tetapi belum menyertakan analisis kapasitas atau usulan tahapan.",
      "Meminta target dihapus tanpa menyampaikan analisis kapasitas.",
      "Mengejar jumlah selesai dengan mengurangi pemeriksaan mutu.",
      "Menyusun pembagian tugas untuk mengejar target, tetapi belum memeriksa hambatan proses atau dampaknya pada mutu.",
      "Memetakan prioritas dan hambatan, menyusun tahapan kerja terukur, serta memantau mutu agar kecepatan tidak mengorbankan hasil."
    ],
    "scores": [
      4,
      2,
      1,
      3,
      5
    ],
    "rationales": [
      "Menyusun daftar pekerjaan tertunda dan meminta penyesuaian target merupakan langkah awal yang konstruktif, tetapi belum didukung analisis kapasitas, prioritas, atau tahapan kerja yang realistis.",
      "Meminta target dihapus tanpa analisis kapasitas atau alternatif perbaikan belum menunjukkan tanggung jawab untuk menyusun cara mencapai hasil dengan sumber daya yang tersedia.",
      "Mengurangi pemeriksaan mutu demi mengejar jumlah selesai mempertaruhkan akurasi dan manfaat layanan. Kecepatan tidak dapat menggantikan hasil kerja yang dapat dipercaya.",
      "Membagi tugas dan meminta tim bekerja lebih cepat menunjukkan koordinasi awal, tetapi belum mengidentifikasi hambatan proses atau risiko bahwa mutu ikut turun.",
      "Memetakan prioritas dan hambatan, menyusun tahapan kerja terukur, serta memantau mutu menjaga target dan kualitas secara seimbang."
    ]
  },
  "TKP-007": {
    "expectedOptions": [
      "Mengikuti pelatihan yang relevan dan memperoleh sertifikat, tetapi belum mempraktikkan kompetensi pada tugas nyata.",
      "Menunggu atasan mengirim pelatihan tanpa mengambil inisiatif.",
      "Menyusun rencana belajar spesifik, berlatih dengan tugas nyata, meminta umpan balik, dan mengevaluasi peningkatan secara berkala.",
      "Menghindari tugas analisis agar kelemahan tidak terlihat.",
      "Menyalahkan beban kerja sebagai satu-satunya penyebab."
    ],
    "scores": [
      4,
      3,
      5,
      2,
      1
    ],
    "rationales": [
      "Mengikuti pelatihan yang relevan dan memperoleh sertifikat merupakan langkah pengembangan, tetapi belum mempraktikkan keterampilan pada pekerjaan nyata atau mengukur dampaknya terhadap ketepatan waktu.",
      "Menunggu atasan mengirim pelatihan mengikuti jalur organisasi, tetapi belum mengambil inisiatif belajar ketika kesenjangan kompetensi sudah diketahui.",
      "Menyusun rencana belajar, berlatih pada tugas nyata, meminta umpan balik, dan mengevaluasi peningkatan langsung menangani penyebab keterlambatan serta membangun kompetensi berkelanjutan.",
      "Menghindari tugas analisis membuat kelemahan tidak terlihat sementara, tetapi membiarkan kesenjangan keterampilan dan memindahkan beban kepada rekan.",
      "Menyalahkan beban kerja sebagai satu-satunya penyebab tanpa memeriksa keterampilan atau proses menghalangi perbaikan yang diperlukan."
    ]
  },
  "TKP-009": {
    "expectedOptions": [
      "Menyebarkan cerita konflik agar tim lain memberi tekanan.",
      "Mendukung rekan yang lebih senior agar konflik cepat selesai.",
      "Membiarkan konflik karena dianggap urusan pribadi.",
      "Memfasilitasi pembicaraan berbasis fakta, mendengar kepentingan kedua pihak, dan menyepakati pembagian kerja serta tindak lanjut.",
      "Meminta kedua pihak menghentikan perdebatan sementara dan kembali bekerja, tetapi belum memfasilitasi pembahasan akar masalah atau pembagian tugas."
    ],
    "scores": [
      1,
      3,
      2,
      5,
      4
    ],
    "rationales": [
      "Menyebarkan cerita konflik untuk menekan rekan memperluas masalah, merusak kepercayaan, dan tidak menyelesaikan gangguan pekerjaan.",
      "Mendukung rekan yang lebih senior tanpa memeriksa fakta menunjukkan loyalitas personal, tetapi berisiko memihak dan tidak menengahi penyebab konflik.",
      "Membiarkan konflik karena dianggap urusan pribadi mengabaikan dampaknya terhadap pelayanan dan tidak membantu tim menyelesaikan hambatan.",
      "Memfasilitasi dialog berbasis fakta, mendengar kepentingan kedua pihak, dan menyepakati pembagian kerja serta tindak lanjut menyelesaikan akar masalah sambil menjaga pelayanan.",
      "Menghentikan perdebatan sementara dapat meredakan situasi, tetapi tanpa dialog lanjutan akar konflik dan pembagian kerja yang terganggu tetap belum ditangani."
    ]
  },
  "TKP-011": {
    "expectedOptions": [
      "Mendokumentasikan kendala dan mengusulkan perbaikan formulir kepada pemilik proses, tetapi belum menyiapkan uji dampak atau memeriksa seluruh persyaratan.",
      "Mengeluh kepada rekan tetapi tidak mengumpulkan bukti.",
      "Menghapus kolom yang dianggap tidak perlu tanpa memeriksa dasar hukum.",
      "Mendokumentasikan titik duplikasi, mengusulkan perbaikan berbasis kebutuhan dan aturan, lalu menguji solusi bersama pemilik proses.",
      "Membiarkan karena proses tersebut sudah lama digunakan."
    ],
    "scores": [
      4,
      3,
      2,
      5,
      1
    ],
    "rationales": [
      "Mendokumentasikan kendala dan mengusulkan perbaikan kepada pemilik proses merupakan inisiatif konstruktif, tetapi belum menyiapkan uji dampak atau memeriksa seluruh persyaratan yang berlaku.",
      "Mengeluh kepada rekan tanpa mengumpulkan bukti dapat menunjukkan adanya masalah, tetapi tidak memberi dasar yang cukup untuk menilai atau memperbaiki proses.",
      "Menghapus kolom formulir tanpa memeriksa dasar hukum dapat menghilangkan informasi wajib dan mengganggu validitas layanan.",
      "Mendokumentasikan duplikasi, mengusulkan perbaikan berbasis kebutuhan dan aturan, lalu menguji solusi bersama pemilik proses merupakan tindakan yang terukur dan dapat dipertanggungjawabkan.",
      "Membiarkan proses berulang hanya karena sudah lama digunakan mempertahankan beban yang sebenarnya dapat dikurangi dan mengabaikan peluang perbaikan."
    ]
  },
  "TKP-012": {
    "expectedOptions": [
      "Menyerahkan seluruh tugas kepada rekan yang lebih berpengalaman.",
      "Menolak tugas tanpa memeriksa apakah dukungan tersedia.",
      "Mengerjakan dengan cara sendiri tanpa memeriksa standar.",
      "Mencoba menjalankan tugas mengikuti arahan awal, tetapi belum memeriksa pedoman atau meminta klarifikasi pada bagian yang berisiko.",
      "Memastikan tujuan dan standar, mempelajari pedoman, meminta arahan pada bagian kritis, dan menyampaikan progres serta risiko sejak awal."
    ],
    "scores": [
      2,
      3,
      1,
      4,
      5
    ],
    "rationales": [
      "Menyerahkan seluruh tugas kepada rekan berpengalaman dapat mengurangi risiko kesalahan sesaat, tetapi menghindari tanggung jawab dan tidak membangun kompetensi sendiri.",
      "Menolak tugas sebelum memeriksa standar, dukungan, atau ruang konsultasi membuat pekerjaan terhenti dan belum menunjukkan upaya profesional untuk belajar.",
      "Mengerjakan dengan cara sendiri tanpa memeriksa standar berisiko menghasilkan pekerjaan yang tidak sesuai ketentuan dan sulit dipertanggungjawabkan.",
      "Mengikuti arahan awal menunjukkan kemauan mencoba, tetapi tanpa memeriksa pedoman atau meminta klarifikasi pada bagian berisiko, hasil kerja masih dapat keliru.",
      "Memastikan tujuan dan standar, mempelajari pedoman, meminta arahan pada bagian kritis, serta menyampaikan progres dan risiko sejak awal menunjukkan profesionalisme dan akuntabilitas."
    ]
  },
  "TKP-016": {
    "expectedOptions": [
      "Menghapus kanal keluhan agar jumlah aduan turun.",
      "Menelusuri titik kebingungan, memperbaiki petunjuk bersama pemilik proses, dan menguji apakah perubahan dipahami pengguna.",
      "Meminta pengguna membaca ulang panduan yang sama.",
      "Menganggap keluhan berulang sebagai tanda pengguna kurang teliti.",
      "Menjawab setiap keluhan secara individual tanpa memperbaiki sumber masalah."
    ],
    "scores": [
      2,
      5,
      3,
      1,
      4
    ],
    "rationales": [
      "Menghapus kanal keluhan menurunkan keterlihatan masalah, bukan memperbaiki pengalaman pengguna, dan menghilangkan masukan yang diperlukan untuk evaluasi layanan.",
      "Menelusuri titik kebingungan, memperbaiki petunjuk bersama pemilik proses, dan menguji pemahaman pengguna menangani akar masalah sekaligus mengevaluasi hasilnya.",
      "Meminta pengguna membaca panduan yang sama dapat memberi rujukan, tetapi belum memeriksa bagian yang membingungkan atau memperbaiki petunjuk yang tidak jelas.",
      "Menganggap keluhan sebagai tanda pengguna kurang teliti menyalahkan pengguna dan mengabaikan tanggung jawab instansi untuk menyediakan informasi yang mudah dipahami.",
      "Menjawab setiap keluhan secara individual membantu kasus tertentu, tetapi belum mengurangi kebingungan yang berulang pada seluruh pengguna."
    ]
  },
  "TKP-017": {
    "expectedOptions": [
      "Menyalahkan unit lain ketika data belum diterima.",
      "Membuat data pengganti sendiri tanpa validasi.",
      "Menunda seluruh permohonan sampai unit lain menghubungi.",
      "Mengirim permintaan data dengan format yang jelas, tetapi belum menyepakati tenggat, penanggung jawab, atau mekanisme eskalasi bersama.",
      "Menyepakati format data, penanggung jawab, tenggat, dan mekanisme eskalasi bersama kedua unit."
    ],
    "scores": [
      3,
      2,
      1,
      4,
      5
    ],
    "rationales": [
      "Menyalahkan unit lain tanpa klarifikasi belum menghasilkan data dan kesepakatan kerja, serta dapat memperburuk koordinasi antarunit.",
      "Membuat data pengganti tanpa validasi berisiko memasukkan informasi yang salah ke proses layanan dan tidak dapat dipertanggungjawabkan.",
      "Menunda seluruh permohonan sampai unit lain menghubungi membuat layanan mandek dan tidak melakukan upaya koordinasi yang diperlukan.",
      "Mengirim permintaan dengan format data yang jelas membantu mengurangi salah paham, tetapi belum menyepakati tenggat, penanggung jawab, atau jalur eskalasi.",
      "Menyepakati format, penanggung jawab, tenggat, serta mekanisme eskalasi bersama kedua unit menciptakan koordinasi yang jelas dan dapat dipantau."
    ]
  },
  "TKP-019": {
    "expectedOptions": [
      "Membuat daftar tugas dan mengumpulkan informasi tenggat, tetapi belum mengurutkannya berdasarkan urgensi dan dampak atau membagi pekerjaan.",
      "Menyembunyikan keterlambatan sampai tenggat lewat.",
      "Mengambil seluruh pekerjaan sendiri tanpa koordinasi.",
      "Mengurangi pemeriksaan kualitas agar semua cepat selesai.",
      "Menyusun prioritas berdasarkan urgensi dan dampak, membagi pekerjaan secara realistis, serta mengomunikasikan risiko kapasitas."
    ],
    "scores": [
      4,
      2,
      1,
      3,
      5
    ],
    "rationales": [
      "Menyusun daftar tugas dan mengumpulkan informasi tenggat merupakan langkah awal yang berguna, tetapi belum mengurutkan pekerjaan menurut urgensi serta dampak atau membagi kapasitas secara realistis.",
      "Menyembunyikan keterlambatan menghalangi tim mengambil tindakan korektif dan dapat membuat risiko tenggat semakin besar.",
      "Mengambil seluruh pekerjaan sendiri tanpa koordinasi membuat beban tidak realistis, menghambat kolaborasi, dan meningkatkan risiko kesalahan.",
      "Mengurangi pemeriksaan kualitas demi kecepatan dapat menghasilkan pekerjaan yang salah dan menambah beban perbaikan di kemudian hari.",
      "Menyusun prioritas berdasarkan urgensi dan dampak, membagi pekerjaan secara realistis, serta mengomunikasikan risiko kapasitas membantu tim memenuhi tenggat dengan mutu terjaga."
    ]
  },
  "TKP-021": {
    "expectedOptions": [
      "Menghentikan seluruh layanan tanpa rencana pemulihan.",
      "Menambah pemeriksaan tanpa melihat penyebab dan kapasitas.",
      "Menyembunyikan kesalahan agar indikator mutu tidak turun.",
      "Mencatat jenis kesalahan dan menyampaikan temuan sementara sambil menjaga proses tetap berjalan, tetapi belum memperbaiki kontrol mutu.",
      "Menganalisis sumber kesalahan, memperbaiki langkah kontrol, dan memantau mutu setelah perubahan diterapkan."
    ],
    "scores": [
      1,
      3,
      2,
      4,
      5
    ],
    "rationales": [
      "Menghentikan seluruh layanan tanpa rencana pemulihan membuat pengguna kehilangan akses dan tidak menangani sumber kesalahan secara terarah.",
      "Menambah pemeriksaan dapat menjadi kontrol awal, tetapi tanpa analisis penyebab dan kapasitas, pemeriksaan tambahan mungkin tidak menyasar sumber kesalahan.",
      "Menyembunyikan kesalahan untuk menjaga indikator melanggar akuntabilitas dan menghilangkan kesempatan memperbaiki mutu layanan.",
      "Mencatat jenis kesalahan dan menyampaikan temuan sementara membantu visibilitas masalah, tetapi belum mengubah kontrol mutu atau memantau efek perbaikan.",
      "Menganalisis sumber kesalahan, memperbaiki kontrol, dan memantau mutu setelah perubahan diterapkan mengatasi akar masalah serta memastikan hasil perbaikan."
    ]
  },
  "TKP-023": {
    "expectedOptions": [
      "Mengambil semua keputusan tanpa mendengar informasi lapangan.",
      "Membiarkan tiap anggota menentukan arah sendiri.",
      "Menyampaikan prioritas baru dan tugas awal secara jelas, tetapi belum menjelaskan alasan perubahan atau membuka ruang masukan tim.",
      "Menjelaskan alasan perubahan, menyusun ulang tujuan dan peran bersama tim, lalu menetapkan pemantauan berkala.",
      "Menyalahkan tim karena target lama tidak tercapai."
    ],
    "scores": [
      1,
      3,
      4,
      5,
      2
    ],
    "rationales": [
      "Mengambil semua keputusan tanpa mendengar informasi lapangan menghilangkan masukan penting dan berisiko membuat tim menjalankan prioritas yang tidak realistis.",
      "Membiarkan setiap anggota menentukan arah sendiri memberi ruang inisiatif, tetapi tanpa tujuan bersama dapat membuat pekerjaan saling bertentangan.",
      "Menyampaikan prioritas baru dan tugas awal dengan jelas membantu tim mulai bergerak, tetapi belum menjelaskan alasan perubahan atau membuka ruang masukan.",
      "Menjelaskan alasan perubahan, menyusun ulang tujuan dan peran bersama, lalu memantau pelaksanaan memberi arah, keterlibatan, dan akuntabilitas yang seimbang.",
      "Menyalahkan tim karena target lama tidak tercapai tidak membantu memahami perubahan kondisi atau menetapkan cara kerja baru."
    ]
  },
  "TKP-026": {
    "expectedOptions": [
      "Mengurutkan tugas berdasarkan tenggat terdekat, tetapi belum mempertimbangkan dampak atau ketergantungan antarpekerjaan.",
      "Mengerjakan tugas yang paling disukai terlebih dahulu.",
      "Menunda semua tugas sampai pimpinan menentukan urutan.",
      "Mengurutkan tugas berdasarkan urgensi, dampak, dan ketergantungan, lalu mengomunikasikan penyesuaian bila kapasitas tidak cukup.",
      "Membagi waktu sama rata tanpa melihat tenggat dan dampak."
    ],
    "scores": [
      4,
      3,
      2,
      5,
      1
    ],
    "rationales": [
      "Mengurutkan berdasarkan tenggat terdekat memberi struktur awal, tetapi belum mempertimbangkan dampak dan ketergantungan pekerjaan yang dapat mengubah urutan prioritas.",
      "Mengerjakan tugas yang disukai lebih dahulu memakai preferensi pribadi, bukan urgensi, dampak, atau kebutuhan pengguna.",
      "Menunda semua tugas sampai pimpinan menentukan urutan dapat menghabiskan waktu dan belum menunjukkan analisis prioritas awal.",
      "Mengurutkan tugas berdasarkan urgensi, dampak, dan ketergantungan serta mengomunikasikan keterbatasan kapasitas menghasilkan rencana kerja yang realistis.",
      "Membagi waktu sama rata tanpa melihat tenggat dan dampak berisiko membuat tugas paling penting terlambat atau tidak selesai."
    ]
  },
  "TKP-027": {
    "expectedOptions": [
      "Meninjau penyebab sistemik, melibatkan pelaksana, memperbarui kontrol kerja, dan memeriksa efektivitas perbaikan.",
      "Memindahkan pegawai tanpa memperbaiki proses.",
      "Melakukan pembinaan kepada pelaksana dan mengingatkan SOP, tetapi belum menelaah faktor proses atau kontrol yang membuat kesalahan berulang.",
      "Menghapus catatan kesalahan agar reputasi unit terjaga.",
      "Menganggap kesalahan sebagai kelalaian individu semata."
    ],
    "scores": [
      5,
      1,
      4,
      2,
      3
    ],
    "rationales": [
      "Meninjau penyebab sistemik, melibatkan pelaksana, memperbarui kontrol, dan memeriksa efektivitas perbaikan mencegah pengulangan melalui perubahan proses yang terukur.",
      "Memindahkan pegawai tanpa memperbaiki proses hanya memindahkan masalah dan tidak mengurangi kemungkinan kesalahan yang sama terulang.",
      "Melakukan pembinaan dan mengingatkan SOP memberi tindak lanjut kepada pelaksana, tetapi belum menelaah faktor proses atau kontrol yang menyebabkan kesalahan berulang.",
      "Menghapus catatan kesalahan demi reputasi unit menghilangkan jejak pembelajaran dan menghambat akuntabilitas.",
      "Menganggap kesalahan sebagai kelalaian individu semata mengabaikan kemungkinan kelemahan proses, alat, beban, atau kontrol kerja."
    ]
  },
  "TKP-029": {
    "expectedOptions": [
      "Mengabaikan kekhawatiran karena perubahan wajib dilakukan.",
      "Mengumumkan tujuan, jadwal, dan dampak perubahan secara jelas, tetapi belum membuka dialog atau menyediakan dukungan transisi.",
      "Menunda perubahan tanpa batas untuk menghindari penolakan.",
      "Mengganti seluruh anggota yang menyampaikan keberatan.",
      "Menjelaskan tujuan dan dampak, mendengar hambatan, melibatkan perwakilan dalam uji coba, dan memberi dukungan transisi."
    ],
    "scores": [
      3,
      4,
      2,
      1,
      5
    ],
    "rationales": [
      "Mengabaikan kekhawatiran karena perubahan wajib dapat mendorong pelaksanaan, tetapi tidak memahami hambatan yang dapat menggagalkan transisi.",
      "Mengumumkan tujuan, jadwal, dan dampak perubahan secara jelas memberi kepastian, tetapi belum membuka dialog atau menyediakan dukungan bagi pegawai yang terdampak.",
      "Menunda perubahan tanpa batas untuk menghindari penolakan menghilangkan kepastian dan tidak menyiapkan solusi atas kekhawatiran pegawai.",
      "Mengganti pegawai yang menyampaikan keberatan menekan partisipasi, menghilangkan informasi lapangan, dan tidak menyelesaikan akar masalah.",
      "Menjelaskan tujuan dan dampak, mendengar hambatan, melibatkan perwakilan dalam uji coba, serta memberi dukungan transisi meningkatkan penerimaan dan kesiapan."
    ]
  },
  "TKP-034": {
    "expectedOptions": [
      "Memeriksa persyaratan yang belum lengkap dan menjelaskan kekurangannya, tetapi belum memastikan apakah ada prosedur darurat yang sah.",
      "Meloloskan tanpa verifikasi atau pencatatan apa pun.",
      "Memeriksa ketentuan penanganan darurat, memastikan identitas melalui cara yang diperbolehkan, dan mendokumentasikan tindak lanjut.",
      "Meminta orang tersebut kembali setelah seluruh dokumen pulih.",
      "Meminta petugas lain mengambil keputusan tanpa memberi informasi."
    ],
    "scores": [
      4,
      3,
      5,
      2,
      1
    ],
    "rationales": [
      "Memeriksa dokumen yang belum lengkap dan menjelaskan kekurangannya membantu pemohon, tetapi belum menilai apakah aturan menyediakan prosedur darurat yang sah.",
      "Meloloskan permohonan tanpa verifikasi atau pencatatan mengabaikan kontrol identitas dan meninggalkan risiko penyalahgunaan.",
      "Memeriksa ketentuan darurat, memastikan identitas melalui cara yang diperbolehkan, dan mendokumentasikan tindak lanjut menjaga akses layanan sekaligus kepatuhan.",
      "Meminta pemohon kembali setelah dokumen pulih dapat menunda hak layanan ketika situasi bencana masih berlangsung dan belum memeriksa alternatif resmi.",
      "Mendelegasikan keputusan tanpa memberi informasi konteks dan kebutuhan membuat petugas lain tidak dapat menilai permohonan dengan benar."
    ]
  },
  "TKP-037": {
    "expectedOptions": [
      "Menjadwalkan sesi tanya jawab dan pendampingan dengan pegawai lama, tetapi belum mengubah pengetahuan tersebut menjadi dokumentasi dan praktik serah terima.",
      "Menyimpan catatan hanya di perangkat pribadi pegawai lama.",
      "Menunggu penerus belajar sendiri setelah pegawai pindah.",
      "Mengatur serah terima terstruktur, mendokumentasikan proses kritis, dan memastikan penerus dapat mempraktikkan tugas.",
      "Meminta pegawai lama tetap dihubungi tanpa batas waktu."
    ],
    "scores": [
      4,
      2,
      3,
      5,
      1
    ],
    "rationales": [
      "Menjadwalkan tanya jawab dan pendampingan membantu memindahkan pengetahuan, tetapi belum menjadikannya dokumentasi dan praktik serah terima yang dapat digunakan kembali.",
      "Menyimpan catatan pada perangkat pribadi membuat pengetahuan tidak tersedia secara andal bagi organisasi dan dapat hilang saat pegawai pindah.",
      "Menunggu penerus belajar sendiri memberi ruang belajar, tetapi tanpa pengenalan terstruktur proses kritis berisiko terlewat atau salah dilakukan.",
      "Serah terima terstruktur, dokumentasi proses kritis, dan praktik langsung memastikan penerus mampu menjalankan pekerjaan setelah pegawai berpengalaman pindah.",
      "Meminta pegawai lama selalu dihubungi tanpa batas waktu menciptakan ketergantungan dan tidak membangun pengetahuan organisasi."
    ]
  }
};
  const questions = window.SKD_BATCH_02?.questions;
  if (!Array.isArray(questions)) throw new Error("Batch 02 must load before remaining TKP calibration.");
  let appliedQuestions=0;
  for (const [archetype,definition] of Object.entries(definitions)) {
    const matches=questions.filter(q=>q.id.endsWith("-"+archetype));
    if(matches.length!==10)throw new Error(archetype+" must have ten contextual variants; found "+matches.length);
    for(const q of matches){
      if(q.score_rationales)throw new Error("Refusing to overwrite TKP rationale "+q.id);
      if(!Array.isArray(q.o)||q.o.length!==5||definition.expectedOptions.some((v,i)=>q.o[i].trim()!==v.trim())) {
        throw new Error("Option wording/order changed unexpectedly: "+q.id);
      }
      if(!Array.isArray(q.scores)||q.scores.length!==5)throw new Error("Invalid scores: "+q.id);
      q.scores=definition.scores.slice();
      q.score_rationales=Object.fromEntries(definition.rationales.map((note,i)=>["ABCDE"[i],"Skor "+definition.scores[i]+" — "+note]));
      appliedQuestions++;
    }
  }
  window.SKD_BATCH_02_TKP_CALIBRATION_REST={patternCount:Object.keys(definitions).length,questionCount:appliedQuestions,rationaleCount:appliedQuestions*5};
})();
