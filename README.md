# Belajar SKD CPNS 2026

Website statis (satu file `index.html`) untuk belajar SKD CPNS 2026 sesuai kisi-kisi KepmenPANRB 674/2026:
materi TWK/TIU/TKP, latihan per topik, dan tryout 110 soal 100 menit.

## Cloudflare Pages

Project: `belajar-skd-2026`

- Framework preset: **None**
- Production branch: `main`
- Root directory: `/`
- Build command: *(kosong; no build step required)*
- Build output directory: `/`
- Production deployments: enabled
- Preview deployments: enabled for all other branches

Setiap push ke `main` akan memicu production deployment. Push ke branch lain membuat preview deployment.


## Scheduled article publishing

- Article source files: `content/articles/*.md`
- Publishing workflow: `.github/workflows/publish-scheduled-articles.yml`
- Publishing runs daily at 08:17 WIB (Asia/Jakarta) after the workflow is merged into `main`.
- Configure the Cloudflare Pages Deploy Hook and GitHub Actions secret `CLOUDFLARE_PAGES_DEPLOY_HOOK` as described in [docs/AUTO_PUBLISHING.md](docs/AUTO_PUBLISHING.md).
- The workflow generates public pages under `/blog/` only when each article's scheduled date is due.
