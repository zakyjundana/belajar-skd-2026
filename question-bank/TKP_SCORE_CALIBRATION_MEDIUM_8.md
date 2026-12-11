# TKP score calibration — 8 medium-priority archetypes

**Status:** calibrated in the editorial sidecar for all 80 Batch 02 variants (8 patterns × 10 contexts), with 400 option-level A–E explanations. Together with the 19 high-priority patterns, all 27 flagged archetypes now cover 270 contextual questions and 1,350 explanations.

## Calibration basis

The official 2026 SKD framework defines TKP competency domains and a weighted answer range of 1–5, but it does not publish a per-option scoring key for these original practice questions. This file records an internal editorial learning rubric, not an official BKN answer key or independent expert certification.

The same behavioral ladder is used across all eight patterns:

- **5:** the most effective, safe, fair, evidence-based response, with appropriate coordination and follow-through.
- **4:** a constructive and comparatively safe step, but one meaningful element remains incomplete.
- **3:** partly addresses the issue but has a material weakness in clarity, evidence, cooperation, or follow-through.
- **2:** materially ineffective, passive, unfair, or procedurally unsafe.
- **1:** the most harmful response in the set, such as abandoning service, serious credential misuse, favoritism, or an arbitrary intervention.

## Recalibrated patterns

| Pattern | Score 5 | Score 4 | Score 3 | Score 2 | Score 1 |
|---|---|---|---|---|---|
| Komunikasi | Mendengar, menjelaskan perubahan dengan bahasa sederhana dan bukti resmi, lalu memberi kanal klarifikasi | Tetap tenang dan menjelaskan inti perubahan, tetapi belum memeriksa pemahaman atau memberi kanal klarifikasi | Mengulang istilah teknis tanpa memeriksa pemahaman | Menyalahkan petugas lain tanpa memeriksa fakta | Mengakhiri percakapan dan menyuruh warga membaca sendiri |
| Keamanan informasi | Menjaga kata sandi, membantu pemulihan akun resmi, dan menghubungi dukungan TI bila perlu | Mengarahkan rekan ke pemulihan akun resmi, tetapi belum membantu tindak lanjut dengan dukungan TI | Menolak membantu meski prosedur pemulihan tersedia | Mengirim kata sandi melalui pesan pribadi | Menggunakan satu akun bersama |
| Empati | Memberi waktu, bertanya dengan sopan, memastikan kebutuhan dipahami, dan menjelaskan pilihan bantuan | Mendengarkan dan memberi waktu, tetapi belum mengklarifikasi kebutuhan | Mengalihkan pemohon tanpa menjelaskan alasan atau langkah berikutnya | Meminta pemohon membawa pendamping tanpa menilai kebutuhan | Mempercepat percakapan demi mengurangi antrean |
| Pelayanan inklusif | Menyediakan bantuan dan alternatif akses setara, lalu melaporkan kebutuhan perbaikan sistem | Membantu kebutuhan saat ini, tetapi belum memastikan alternatif setara atau melaporkan perbaikan | Menunggu sistem diperbarui tanpa alternatif sementara | Menggunakan perangkat pribadi tanpa izin atau prosedur | Mengarahkan ke layanan lain yang tidak setara |
| Penyelesaian masalah | Mengumpulkan kronologi dan data, menguji penyebab, melibatkan teknisi, dan memantau hasil | Mencatat gangguan dan meminta pemeriksaan teknis, tetapi belum menelusuri kronologi atau memantau perbaikan | Memakai solusi sementara tanpa mencatat dampak | Mengabaikan gangguan selama layanan masih berjalan | Menyalahkan operator tanpa bukti |
| Kreativitas kerja | Memetakan proses, memilih perubahan aman, menguji hasil, dan mendokumentasikan standar baru | Membahas usulan dengan pemilik proses, tetapi belum menyiapkan uji terbatas atau ukuran hasil | Memilih ide yang menarik tanpa mengukur manfaat | Menolak ide hanya karena belum pernah dilakukan | Menerapkan semua ide sekaligus tanpa pengujian |
| Pengambilan perspektif | Mengumpulkan masukan terpilah dari kelompok terdampak dan menilai penyesuaian berdasarkan bukti | Mencatat pengalaman seorang pengguna sebagai sinyal awal, tetapi belum membandingkannya dengan kelompok lain | Hanya meminta masukan dari pengguna yang paling aktif | Mempertahankan aturan yang menimbulkan hambatan yang bisa dihindari | Menghapus kebijakan tanpa mengukur dampak |
| Pengelolaan sumber daya | Menginventarisasi kebutuhan, memprioritaskan berdasar urgensi dan dampak, serta mengatur pemakaian bersama | Mendata kebutuhan dan ketersediaan di unit sendiri, tetapi belum mengatur pemakaian bersama lintas unit | Membeli alat tambahan tanpa mengecek pemanfaatan yang ada | Membiarkan unit berebut peralatan | Mengalokasikan alat berdasarkan kedekatan dengan pimpinan |

## Score-4 wording refined across all variants

The prior score-4 choices normalized behavior that was too risky, incomplete, or unfair. Each was replaced consistently in all ten contexts by a constructive but incomplete action:

| Pattern | Revised option |
|---|---|
| TKP-006 | Menjaga nada tetap tenang dan menyampaikan inti perubahan sesuai aturan, tetapi belum memeriksa pemahaman warga atau menunjukkan kanal klarifikasi. |
| TKP-010 | Tidak membagikan kata sandi dan mengarahkan rekan ke prosedur pemulihan akun resmi, tetapi belum membantu menghubungi dukungan TI atau memastikan akses kembali pulih. |
| TKP-013 | Memberi waktu kepada pemohon untuk menyampaikan masalahnya dan mendengarkan, tetapi belum mengajukan pertanyaan klarifikasi untuk memastikan kebutuhan yang sebenarnya. |
| TKP-024 | Menawarkan bantuan langsung untuk menyelesaikan kebutuhan pengguna saat ini, tetapi belum memastikan alternatif akses yang setara atau melaporkan kebutuhan perbaikan sistem. |
| TKP-032 | Mencatat waktu gangguan dan meminta petugas teknis memeriksa perangkat, tetapi belum mengumpulkan kronologi penyebab atau memantau efektivitas perbaikan. |
| TKP-035 | Membahas usulan dengan pemilik proses dan meminta persetujuan awal, tetapi belum menyiapkan uji terbatas atau ukuran keberhasilan. |
| TKP-038 | Mencatat pengalaman satu pengguna sebagai sinyal awal dan mempertimbangkan penyesuaian, tetapi belum membandingkannya dengan pengalaman kelompok terdampak lain. |
| TKP-042 | Mendata kebutuhan dan ketersediaan peralatan di unit sendiri, tetapi belum mengatur peminjaman bersama atau berkoordinasi dengan unit lain. |

## Implementation safeguards

- The sidecar keys each rule to the original score and verifies the exact original option text before changing it.
- All ten contextual variants of each pattern receive the same score and explanation mapping.
- Each question retains exactly one occurrence of every score from 1 through 5.
- Every option receives an A–E explanation tied to its original option position, so the application's option randomization can keep the rationale attached to the correct answer.
- Automated checks cover all 27 flagged archetypes, all 270 contextual questions, score permutations, explanation alignment, variant consistency, and the eight revised score-4 phrases.
- No prompt wording outside the eight listed score-4 refinements, TWK/TIU answer keys, database data, or payment settings is changed.

## Reference framework

KepmenPANRB No. 674 Tahun 2026, Lampiran I, defines the TKP competency framework and weighted score range. It does not publish official item-level weights for this original question bank:
https://data-jdih.menpan.go.id/dokumen/2026kepmenpanrb674.pdf

The revised score ladders are editorial judgments based on the observable behavior in each option. They should not be described as official BKN answer keys or as having independent subject-matter expert validation.
