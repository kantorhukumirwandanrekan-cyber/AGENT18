# Portal MUSCAB II DPC PERADI SAI Medan

Portal resmi sistem e-Muscab Online untuk MUSCAB II DPC PERADI SAI Medan, 25 Juli 2026, Grand Inna Medan.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/peradi-portal run dev` — run the frontend portal
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL`, `SESSION_SECRET`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 19 + Vite 7 + Tailwind CSS 4 + Framer Motion
- API: Express 5 + bcryptjs + multer + express-session
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (zod/v4), drizzle-zod
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (API) + Vite (frontend)

## Where things live

- `artifacts/peradi-portal/src/App.tsx` — semua halaman publik + useUrlTab() hook routing
- `artifacts/peradi-portal/src/AdminPanel.tsx` — panel admin multi-role (login + semua fitur admin)
- `artifacts/peradi-portal/src/main.tsx` — entry: /admin → AdminPanel, else → App
- `artifacts/peradi-portal/src/index.css` — tema navy/gold PERADI
- `artifacts/api-server/src/app.ts` — Express app setup (sessions, CORS, static files)
- `artifacts/api-server/src/routes/peserta.ts` — POST /api/peserta/daftar, GET /api/peserta/cek
- `artifacts/api-server/src/routes/admin.ts` — /api/admin/* (auth + CRUD peserta + CRUD admin users)
- `artifacts/api-server/src/routes/stats.ts` — GET /api/stats
- `artifacts/api-server/src/lib/adminAuth.ts` — requireAdmin, requireRole, ensureSeedAdmin
- `artifacts/api-server/src/lib/whatsapp.ts` — kirimVerifikasiPembayaran, kirimPembayaranDitolak, kirimKonfirmasiCheckIn
- `lib/db/src/schema/peserta.ts` — source of truth tabel peserta_muscab
- `lib/db/src/schema/adminUsers.ts` — source of truth tabel admin_users
- `lib/api-spec/openapi.yaml` — source of truth API contract
- `lib/api-client-react/src/generated/api.ts` — generated hooks (jangan edit manual)
- `artifacts/api-server/uploads/` — file uploads (selfie, KTA, bukti transfer) via multer

## Architecture decisions

- URL routing di frontend menggunakan custom `useUrlTab()` hook (window.history.pushState + popstate) — BUKAN React Router/Wouter untuk halaman publik
- `/admin` di-handle secara terpisah di `main.tsx` → mounts `AdminPanel.tsx` (menggunakan Wouter)
- File upload via `multer` local disk (bukan cloud storage) — disimpan di `uploads/`
- Session auth untuk admin menggunakan `express-session` + bcrypt (bukan JWT)
- `full_access` TIDAK otomatis termasuk di `requireRole()` — harus ditulis eksplisit
- WA notifikasi via Fonnte API (fire-and-forget) — di-skip jika `FONNTE_API_KEY` tidak di-set

## Product

- Portal publik: Beranda, Pendaftaran online (upload file), Pengumuman, Agenda, Tata Tertib, Dokumen, LPJ, Kuorum, Hasil Pemilihan
- Panel admin multi-role: full_access (semua), registrasi (data peserta + hadir), keuangan (status bayar), spectator (read-only)
- Live stats polling 30 detik di halaman Beranda
- Check-in hadir hari-H dengan notifikasi WA otomatis

## User preferences

- Footer wajib (2 baris, TIDAK BOLEH diubah):
  "Dikembangkan oleh Irwan, S.H. berkolaborasi dengan Replit © 2026"
  "Hak Cipta dan Hak Kekayaan Intelektual dilindungi Undang-Undang"
- Deploy target: Linode VPS (bukan Replit Deployments)
- File uploads: multer local disk — bukan cloud storage

## Gotchas

- Setelah ubah `openapi.yaml` → WAJIB `pnpm --filter @workspace/api-spec run codegen`
- Setelah ubah DB schema → WAJIB `pnpm --filter @workspace/db run push`
- `full_access` TIDAK otomatis include di `requireRole()` — tulis eksplisit: `requireRole("full_access", "keuangan")`
- Express 5: `req.params["id"]` bertipe `string | string[]` — selalu gunakan `String(req.params["id"])`
- Setelah ubah lib → jalankan `pnpm run typecheck:libs` sebelum typecheck artifact

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- Default admin: username `admin`, password `Admin@Muscab2026!` (jika env ADMIN_USERNAME/ADMIN_PASSWORD tidak di-set)
- Untuk setup Linode: lihat `HANDOFF-AGENT-CURRENT.md` (Lampiran A)
