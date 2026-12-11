/* Step 10 — first item-specific explanation batch.
   Attach explanations by immutable question ID. Existing answer keys and TKP scores are untouched. */
(function applyBatch02EditorialExplanations() {
  const entries = {
    "SKD26-SET01-TWK-001": {
      field: "option_explanations",
      notes: {
        A: "Melarang seluruh ekspresi agama bukan sikap netral; tindakan itu justru membatasi kebebasan berkeyakinan.",
        B: "Memisahkan layanan semata-mata karena agama menciptakan perlakuan berbeda tanpa dasar yang sah.",
        C: "Memberi hak lebih besar hanya karena jumlah anggota bertentangan dengan kesetaraan warga.",
        D: "Mewajibkan semua orang mengikuti praktik mayoritas berarti memaksakan keyakinan dan mengabaikan kebebasan individu.",
        E: "Pilihan ini menjaga kesetaraan, menghormati keyakinan yang berbeda, dan memastikan tidak ada pihak yang dipaksa."
      }
    },
    "SKD26-SET01-TWK-002": {
      field: "option_explanations",
      notes: {
        A: "Akses layanan publik tidak boleh bergantung pada imbalan atau tekanan; hak pemohon harus tetap dilayani.",
        B: "Mempermalukan pemohon merendahkan martabat dan sama sekali tidak menyelesaikan hambatan penggunaan formulir digital.",
        C: "Meminta warga kembali tanpa menawarkan bantuan memindahkan beban layanan kepada pemohon yang sedang membutuhkan dukungan.",
        D: "Bantuan yang sesuai kebutuhan membuat akses lebih setara tanpa mengurangi hak atau merendahkan martabat pemohon.",
        E: "Mengabaikan permohonan karena memerlukan waktu tambahan bertentangan dengan pelayanan yang inklusif dan berorientasi pada warga."
      }
    },
    "SKD26-SET01-TWK-003": {
      field: "option_explanations",
      notes: {
        A: "Memperuncing persaingan antarkelompok berdasarkan identitas memperbesar prasangka dan melemahkan persatuan.",
        B: "Kerja sama yang setara dan penghargaan terhadap perbedaan menyatukan kelompok dengan menempatkan kepentingan bersama di atas prasangka.",
        C: "Mengutamakan satu kelompok dan membatasi kelompok lain menciptakan diskriminasi, bukan persatuan dalam keberagaman.",
        D: "Menghapus identitas lokal bukan syarat persatuan; identitas budaya dapat dihormati dalam kerangka kebangsaan.",
        E: "Menghindari dialog membiarkan salah paham dan prasangka berkembang tanpa upaya mencari titik temu."
      }
    },
    "SKD26-SET01-TWK-004": {
      field: "option_explanations",
      notes: {
        A: "Keputusan sepihak menutup partisipasi dan mengabaikan pertimbangan warga yang terdampak.",
        B: "Suara terbanyak dapat menjadi pertimbangan, tetapi tanpa ruang musyawarah dan pengujian alasan, keputusan belum tentu bijaksana.",
        C: "Kesempatan bicara yang seimbang, pengujian alasan dan data, serta keputusan yang dapat dipertanggungjawabkan mencerminkan musyawarah yang bijaksana.",
        D: "Menunda keputusan tanpa batas tidak menyelesaikan persoalan dan menghilangkan kepastian bagi warga.",
        E: "Menyerahkan keputusan kepada pihak terkuat mengganti musyawarah dengan dominasi."
      }
    },
    "SKD26-SET01-TWK-005": {
      field: "option_explanations",
      notes: {
        A: "Pembagian sama rata tampak seragam, tetapi mengabaikan kesenjangan kebutuhan dan dapat menghasilkan ketidakadilan.",
        B: "Kriteria terbuka dan data kebutuhan membuat alokasi lebih proporsional serta memberi perhatian kepada kelompok yang paling membutuhkan.",
        C: "Kedekatan dengan pengambil keputusan bukan ukuran kebutuhan; cara ini membuka ruang favoritisme.",
        D: "Besarnya kelompok saja tidak menunjukkan tingkat kebutuhan setiap penerima dan dapat mengabaikan kelompok rentan.",
        E: "Menghapus program hanya menghindari keputusan; langkah itu tidak memperbaiki cara sumber daya dibagikan secara adil."
      }
    },
    "SKD26-SET01-TKP-004": {
      field: "score_rationales",
      notes: {
        A: "Skor 5 — Belajar aktif melalui panduan dan uji aman, berbagi temuan, serta mencari bantuan untuk kendala yang belum terpecahkan menunjukkan adaptasi dan kolaborasi.",
        B: "Skor 4 — Menunggu pelatihan resmi mengurangi risiko salah langkah, tetapi menunda pembelajaran aktif padahal panduan dan lingkungan uji dapat dipelajari lebih dulu.",
        C: "Skor 3 — Bertahan dengan cara lama tanpa memberi tahu pengelola tidak membantu transisi dan membuat kendala tetap tersembunyi.",
        D: "Skor 2 — Membebankan seluruh transaksi kepada rekan secara permanen menghindari peningkatan kompetensi dan menciptakan ketergantungan.",
        E: "Skor 1 — Menyalahkan aplikasi tanpa mengumpulkan bukti atau mencoba memahami fitur tidak menyelesaikan masalah dan tidak menunjukkan sikap adaptif."
      }
    },
    "SKD26-SET01-TKP-007": {
      field: "score_rationales",
      notes: {
        A: "Skor 4 — Mengikuti pelatihan menambah pengetahuan, tetapi mengejar sertifikat tanpa praktik belum memperbaiki keterampilan yang menyebabkan pekerjaan terlambat.",
        B: "Skor 3 — Menunggu atasan mengirim pelatihan memang mengikuti arahan, tetapi belum menunjukkan inisiatif untuk menutup kesenjangan kompetensi.",
        C: "Skor 5 — Rencana belajar yang spesifik, latihan pada tugas nyata, umpan balik, dan evaluasi berkala langsung menargetkan penyebab keterlambatan.",
        D: "Skor 2 — Menghindari tugas analisis membiarkan kesenjangan keterampilan dan memindahkan beban pekerjaan kepada orang lain.",
        E: "Skor 1 — Menyalahkan beban kerja sebagai satu-satunya penyebab tanpa mengevaluasi keterampilan atau cara kerja menghambat perbaikan."
      }
    },
    "SKD26-SET01-TKP-023": {
      field: "score_rationales",
      notes: {
        A: "Skor 1 — Mengambil semua keputusan tanpa mendengar informasi lapangan memusatkan kendali dan menghilangkan masukan yang dibutuhkan tim.",
        B: "Skor 3 — Memberi kebebasan kepada setiap anggota dapat memunculkan inisiatif, tetapi tanpa arah bersama pekerjaan berisiko berjalan sendiri-sendiri.",
        C: "Skor 4 — Instruksi singkat memberi arah awal, tetapi tanpa menjelaskan alasan perubahan dan peran, pemahaman serta komitmen tim belum terbentuk.",
        D: "Skor 5 — Menjelaskan alasan perubahan, menyusun tujuan dan peran bersama, lalu memantau pelaksanaan memberi konteks sekaligus arah kerja yang jelas.",
        E: "Skor 2 — Menyalahkan tim atas target lama tidak membantu menetapkan prioritas baru dan dapat merusak kepercayaan."
      }
    },
    "SKD26-SET01-TKP-026": {
      field: "score_rationales",
      notes: {
        A: "Skor 4 — Menyelesaikan tugas yang mudah dapat mengurangi daftar pekerjaan, tetapi tidak memastikan pekerjaan paling mendesak dan berdampak tertangani lebih dulu.",
        B: "Skor 3 — Mendahulukan tugas yang disukai membuat pekerjaan terasa ringan, tetapi preferensi pribadi bukan dasar prioritas yang dapat dipertanggungjawabkan.",
        C: "Skor 2 — Menunggu pimpinan mengurutkan seluruh tugas menunda tindakan, padahal prioritas awal dapat dianalisis dan dikomunikasikan.",
        D: "Skor 5 — Mempertimbangkan urgensi, dampak, dan ketergantungan lalu mengomunikasikan keterbatasan kapasitas menghasilkan prioritas yang realistis.",
        E: "Skor 1 — Membagi waktu sama rata tanpa melihat tenggat dan dampak berisiko membuat pekerjaan kritis terlambat."
      }
    },
    "SKD26-SET01-TKP-037": {
      field: "score_rationales",
      notes: {
        A: "Skor 4 — Percakapan dengan pegawai lama dapat memindahkan sebagian pengetahuan, tetapi ingatan lisan saja mudah terlewat dan sulit digunakan ulang.",
        B: "Skor 2 — Menyimpan catatan hanya di perangkat pribadi membuat pengetahuan tidak tersedia secara andal bagi organisasi dan penerus tugas.",
        C: "Skor 3 — Memberi kesempatan penerus belajar dapat membantu, tetapi menunggu sampai pegawai pindah berisiko menimbulkan kesenjangan pengetahuan.",
        D: "Skor 5 — Serah terima terstruktur, dokumentasi proses kritis, dan praktik langsung memastikan pengetahuan dapat diteruskan dan digunakan.",
        E: "Skor 1 — Mengandalkan pegawai lama untuk selalu dihubungi bukan sistem alih pengetahuan yang berkelanjutan dan menciptakan ketergantungan."
      }
    }
  };

  const questions = window.SKD_BATCH_02?.questions;
  if (!Array.isArray(questions)) {
    throw new Error("Batch 02 must load before its editorial explanation file.");
  }

  const byId = new Map(questions.map((question) => [question.id, question]));
  let applied = 0;

  for (const [id, entry] of Object.entries(entries)) {
    const question = byId.get(id);
    if (!question) throw new Error("Editorial explanation target not found: " + id);
    if (question[entry.field]) {
      throw new Error("Refusing to overwrite existing explanations: " + id);
    }
    question[entry.field] = entry.notes;
    applied += 1;
  }

  window.SKD_BATCH_02_EDITORIAL_EXPLANATION_COUNT = applied;
})();
