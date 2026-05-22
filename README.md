# CaterCase — Sistem Catering

Aplikasi manajemen catering full-stack (RPL Praktikum).

## Struktur

| Folder | Deskripsi |
|--------|-----------|
| `catering-backend/` | API Express + Prisma (SQLite) — port **3000** |
| `catering/` | Frontend React + Vite — port **5173** |

## Menjalankan

### Backend

```powershell
cd catering-backend
Copy-Item .env.example .env   # jika belum ada
node node_modules/prisma/build/index.js migrate deploy
node node_modules/.bin/tsx.cmd watch src/index.ts
```

### Frontend

```powershell
cd catering
node node_modules/.bin/vite.cmd
```

## URL

- Pelanggan: http://localhost:5173/pelanggan/login
- Admin: http://localhost:5173/admin/login

## Akun demo

| Peran | Email | Password |
|-------|-------|----------|
| Admin | admin@catercase.com | admin123 |
| Pelanggan | budi@catercase.com | user123 |

## Fitur

- Login terpisah admin & pelanggan
- Manajemen paket, pesanan, pembayaran, chat
- Notifikasi alur BPMN (sistem → admin → dapur → pengiriman)
- Upload bukti pembayaran

## Smoke test API

```powershell
cd catering-backend
node scripts/smoke-test.mjs
```
