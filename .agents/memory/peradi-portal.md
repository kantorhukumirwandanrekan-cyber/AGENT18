---
name: PERADI Portal constraints
description: Non-obvious permanent rules and gotchas for the Portal MUSCAB II DPC PERADI SAI Medan project.
---

## Permanent constraints

- Footer must always say exactly: `"Dikembangkan oleh Irwan, S.H. berkolaborasi dengan Replit © 2026"` — never change or remove.
- Second footer line: `"Hak Cipta dan Hak Kekayaan Intelektual dilindungi Undang-Undang"` — never change or remove.
- Deploy target is Linode VPS, NOT Replit Deployments.
- File uploads use multer local disk (`artifacts/api-server/uploads/`), NOT Replit Object Storage.

## Role system gotcha

`full_access` is NOT automatically included in `requireRole()`. Always write it explicitly:

```typescript
// CORRECT:
requireRole("full_access", "keuangan")
// WRONG (full_access gets 403):
requireRole("keuangan")
```

**Why:** The middleware checks exact role membership — `full_access` is not treated as a superset.

## Express 5 params typing

`req.params["id"]` in Express 5 is typed as `string | string[]`, not `string`. Always cast: `String(req.params["id"])`. Passing it directly to Drizzle `eq()` causes TS2769 overload errors.

**Why:** Express 5 changed the params type to support multi-value params. Drizzle's `eq()` only accepts `string | SQLWrapper`.

## URL routing architecture

Public pages use a custom `useUrlTab()` hook (window.history.pushState + popstate) — NOT wouter. The `/admin` path is handled separately in `main.tsx` mounting `AdminPanel.tsx` which uses wouter internally.

**Why:** Per original agent handoff doc — design decision to avoid React Router dependency for public pages.

## File upload security

Upload filenames are assigned using MIME-type-derived extensions only — never trust `path.extname(file.originalname)`. The `MIME_TO_EXT` map in `peserta.ts` is the source of truth.

**Why:** Trusting the original filename extension allows MIME spoofing attacks (e.g., uploading `.html` or `.svg` with image MIME type → stored XSS).

## Session / CORS

CORS origin allowlist is built from `REPLIT_DOMAINS` env var in production. Cookie has `sameSite: "strict"` in prod, `"lax"` in dev.

**Why:** `origin: true` reflects arbitrary origins for credentialed requests, which is unsafe for admin session cookies.

## Admin seeding

`ensureSeedAdmin()` requires `ADMIN_PASSWORD` env var — it will throw in production if not set, and skip seeding in dev with a warning. Never commit or hardcode default admin passwords.

**Why:** Hardcoded fallback passwords are a trivial credential-compromise vector.

## Pending items (as of 4 July 2026)

- e-Voting still MOCK DATA — `/hasil` hardcodes vote counts. Needs `suara_muscab` table + admin endpoint + live fetch.
- SSL/HTTPS not configured — needs domain + `certbot --nginx -d domain.com`.
- Automated DB backup not set up — needs `pg_dump` cron job.
- Code not yet pushed to GitHub push target (`irwxx1/Entityhub-Agent12`).
