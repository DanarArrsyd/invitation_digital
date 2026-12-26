# Temuraya

Temuraya adalah platform undangan digital dengan katalog desain, dashboard
admin untuk menyiapkan dan menerbitkan undangan, serta halaman undangan
publik dengan RSVP, ucapan, dan tautan personal. Model datanya berpusat pada
satu undangan. Setiap tema merender data undangan yang sama dengan
presentasi dan bagian yang sesuai desainnya.

[Temuraya Production](https://invitation-digital-delta.vercel.app)

## Status per 26 Desember 2026

| Area | Status |
| --- | --- |
| Kode aplikasi | `main` dan Production berada di `c23fc1a` ([PR #61](https://github.com/DanarArrsyd/invitation_digital/pull/61)). |
| Storefront | Landing baru dengan judul “Bagikan undangan. Pantau siapa yang hadir.” dan satu harga Rp150.000 tampil di Production. Katalog, detail desain, dan demo tersedia. |
| Checkout dan portal | Terimplementasi dan diuji di staging. Kedua rute mengembalikan HTTP 404 di Production sesuai persetujuan rollout awal. |
| Database | Sembilan migrasi restrukturisasi sudah diterapkan ke Production. Ledger Production berisi 46 migrasi dan satu operator terkonfirmasi memiliki role admin Temuraya. |
| Verifikasi | 637 tes, lint, typecheck, build, dan Vercel Preview lulus pada kandidat rilis. Landing, katalog, halaman login admin, dan demo lulus smoke test Production. Login operator dengan akun asli masih menunggu verifikasi browser. |

## Lanjut dari sini

1. Baca [aturan Claude](CLAUDE.md), [aturan agen](AGENTS.md), dan
   [checkpoint Project Memory](docs/PROJECT_MEMORY.md#checkpoint--26-december-2026).
2. Verifikasi login operator Production melalui browser sebelum mengatur
   rekening bisnis atau mengubah flag checkout.
3. Konfirmasi peserta, cakupan layanan, ketentuan pembatalan dan refund,
   serta SMTP produksi sebelum membuka pilot berbayar. Gunakan
   [runbook checkout](docs/operations/checkout.md) dan
   [runbook portal](docs/operations/customer-portal.md).
4. Cek ledger tujuan sebelum migrasi. Versi baseline Production, staging,
   dan folder repo punya riwayat yang berbeda. Hindari push seluruh folder
   migrasi ke Production. Kesembilan migrasi PR #52 sudah diterapkan.

`docs/HANDOFF.md` dan `docs/operations/p3-pilot.md` berisi catatan
operasional yang lebih rinci jika tersedia pada checkout lokal.

## Menjalankan di lokal

Gunakan Node.js 24 dan proyek Supabase yang terisolasi untuk pengujian.
Buat `.env.local` dari [`.env.example`](.env.example) jika file belum ada,
lalu isi URL dan kunci Supabase serta test keys Cloudflare Turnstile.
Simpan service-role key dan konfigurasi peserta hanya di server.

```bash
npm ci
TEMURAYA_SINGLE_OFFER=1 npm run dev
```

Buka `http://localhost:3000` untuk storefront atau
`http://localhost:3000/admin/login` untuk login operator.

| Flag server | Fungsi |
| --- | --- |
| `TEMURAYA_SINGLE_OFFER=1` | Mengaktifkan storefront satu harga. Flag ini aktif di Production. |
| `TEMURAYA_CHECKOUT=1` | Membuka checkout dan dashboard pesanan saat mode satu harga aktif. Pesanan baru memerlukan rekening aktif. |
| `TEMURAYA_CHECKOUT_PILOT=1` | Memeriksa email dan kode peserta sebelum membuat pesanan. `TEMURAYA_CHECKOUT_PILOT_INVITES` memuat pasangan email dan digest SHA-256. |
| `TEMURAYA_PORTAL=1` | Membuka portal setelah checkout aktif. Pelanggan masuk dengan OTP setelah transfer diverifikasi dan aksesnya disetujui admin. |

```bash
npm test
npm run lint
npm run typecheck
npm run build
```

## Struktur dan referensi

Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4, shadcn/ui,
Motion, Supabase Postgres/Auth/Storage, Zod, Cloudflare Turnstile, dan Vercel.

| Lokasi | Isi |
| --- | --- |
| `src/app/(marketing)` dan `src/app/demo` | Landing, katalog, detail desain, checkout, dan demo. |
| `src/app/simulasi` | Simulasi alur pemesanan untuk presentasi. Memakai data contoh, tidak menulis data, dan tidak diindeks. |
| `src/app/(public)/[slug]` dan `src/themes` | Undangan publik, personalisasi, RSVP, serta registry dan implementasi tema. |
| `src/app/admin` dan `src/app/portal` | Backoffice operator, pesanan, dan portal pelanggan. |
| `src/server` dan `src/proxy.ts` | Otorisasi, logika domain, penyegaran sesi, dan cookie analytics. |
| `supabase/migrations` dan `tests` | Riwayat skema, RLS, RPC, pengujian aplikasi dan database. |

Referensi tambahan tersedia di [indeks dokumentasi](docs/README.md),
[runbook otorisasi admin](docs/operations/admin-authorization.md),
dan [kebijakan siklus data](docs/operations/data-lifecycle.md).
