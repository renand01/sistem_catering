# 🎯 QUICK START GUIDE - CaterCase Backend

**Untuk Pemula: Penjelasan Simpel dan Langsung** 💡

---

## Apa itu Backend? (Penjelasan Mudah)

```
Frontend (React)                 Backend (Node.js + Express)
    ↓                                    ↓
User Click "Add Package" ─────→ Server terima request
User lihat List Package  ←────── Database baca data
    ↑                                    ↑
   React UI               SQLite (Tempat Simpan Data)
```

**Analogi:**
- **Frontend** = Toko (tampilan)
- **Backend** = Gudang (data & logika bisnis)
- **Database** = Rak penyimpanan barang

---

## 🚀 Jalankan Server (PALING PENTING!)

**Step 1: Buka Terminal PowerShell (Windows)**
1. Buka folder: `d:\software prac\project\catering-backend`
2. Di address bar, ketik: `powershell`
3. Enter

**Step 2: Jalankan Server**
```bash
npm run dev
```

**Jika berhasil, akan keluar ini:**
```
╔════════════════════════════════════════════╗
║     CaterCase Backend Server Started! 🎉   ║
╠════════════════════════════════════════════╣
║ Server URL: http://localhost:3000
║ Environment: development
║ Database: SQLite (file:./dev.db)
╚════════════════════════════════════════════╝

Siap menerima request dari frontend! 🚀
```

✅ **JANGAN TUTUP TERMINAL INI!** Biarkan terus running.

---

## 🧪 Test API Agar Tahu Jalan atau Tidak

Buka **Terminal baru** (jangan tutup yang tadi):

### Test 1: Health Check (Apakah server hidup?)
```bash
curl http://localhost:3000/api/health
```

**Harus keluar response:**
```json
{
  "success": true,
  "message": "Server CaterCase berjalan dengan baik 🚀",
  "timestamp": "2026-05-20T..."
}
```

Kalau muncul itu = ✅ Server hidup!

### Test 2: Lihat Package List (Ambil data dari database)
```bash
curl http://localhost:3000/api/packages
```

**Jika belum ada data:**
```json
{
  "success": true,
  "data": [],
  "count": 0
}
```

### Test 3: Tambah Paket Baru (POST data ke database)
```bash
curl -X POST http://localhost:3000/api/packages ^
  -H "Content-Type: application/json" ^
  -d "{\"title\":\"Paket Test\",\"description\":\"Test\",\"price\":100000,\"stock\":10,\"image\":\"https://example.com/img.jpg\"}"
```

**Response:**
```json
{
  "success": true,
  "message": "Paket berhasil dibuat",
  "data": {
    "id": "abc123...",
    "title": "Paket Test",
    "price": 100000,
    "stock": 10,
    ...
  }
}
```

✅ Kalau muncul itu = Database kamu bekerja!

---

## 🌱 Add Sample Data (Optional, tapi Recommended)

**Buka terminal baru lagi** dan jalankan:

```bash
cd "d:\software prac\project\catering-backend"
npx tsx prisma/seed.ts
```

**Output:**
```
✅ Paket "Paket Premium" berhasil ditambahkan (ID: clj9k5m0w...)
✅ Paket "Paket Reguler" berhasil ditambahkan (ID: clj9k5m0x...)
✅ Paket "Paket Ekonomis" berhasil ditambahkan (ID: clj9k5m0y...)
🎉 Seeding berhasil! Database sudah punya 3 paket sample.
```

Sekarang coba test lagi: `curl http://localhost:3000/api/packages`
→ Harus keluar 3 paket data!

---

## 🔍 Lihat Data di Database (GUI)

**Cara tercepat:** Pakai Prisma Studio

```bash
npm run prisma:studio
```

Browser akan otomatis buka halaman: `http://localhost:5555`

Di sana kamu bisa:
- ✅ Lihat semua paket (visual)
- ✅ Add paket baru (manual)
- ✅ Edit/Delete paket
- ✅ Real-time preview

---

## 🔌 Connect Frontend ke Backend

### Step 1: Buka Frontend Code
File: `d:\software prac\project\catering\src\app\App.tsx`

### Step 2: Ganti Data Hardcoded dengan Fetch

**SEBELUM (bawaan, hardcoded):**
```typescript
const [packages, setPackages] = useState([
  {
    title: 'Paket Premium',
    description: '...',
    price: 'Rp 250.000',  // ← Format string
    stock: 75,
    image: '...'
  },
  // ... more hardcoded
]);
```

**SESUDAH (fetch dari API):**
```typescript
import { useEffect } from 'react';

export default function App() {
  const [packages, setPackages] = useState([]);

  // Jalankan 1x saat component pertama kali dimuat
  useEffect(() => {
    fetchPackages();
  }, []);

  const fetchPackages = async () => {
    try {
      // Fetch data dari backend
      const response = await fetch('http://localhost:3000/api/packages');
      const result = await response.json();
      
      // Format harga: 250000 → "Rp 250.000"
      const formatted = result.data.map(pkg => ({
        ...pkg,
        price: `Rp ${pkg.price.toLocaleString('id-ID')}`  // Format currency
      }));

      setPackages(formatted);
    } catch (error) {
      console.error('Error fetching packages:', error);
    }
  };

  // ... rest of component
}
```

### Step 3: Update Add Package Modal
File: `d:\software prac\project\catering\src\app\components\AddPackageModal.tsx`

**Ganti fungsi `handleAddPackage`:**
```typescript
const handleAddPackage = async () => {
  try {
    // Parse harga: "Rp 250.000" → 250000
    const priceNumber = parseInt(formData.price.replace(/[^\d]/g, ''));

    const response = await fetch('http://localhost:3000/api/packages', {
      method: 'POST',  // ← Penting! POST untuk add data
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: formData.title,
        description: formData.description,
        price: priceNumber,  // ← Kirim sebagai number, bukan string
        perPerson: formData.perPerson || 'per orang',
        stock: parseInt(formData.stock),
        image: formData.image
      })
    });

    const result = await response.json();
    if (!response.ok) throw new Error(result.message);

    // Data yang baru di-add dari backend
    onAddPackage(result.data);
    
  } catch (error) {
    alert(`Error: ${error instanceof Error ? error.message : 'Gagal tambah paket'}`);
  }
};
```

### Step 4: Test di Frontend
1. Buka browser: `http://localhost:5173`
2. Buka DevTools (F12) → Console
3. Coba "Tambah Paket Baru"
4. Lihat di console → harus ada fetch ke `http://localhost:3000/api/packages`
5. Coba refresh page → paket yang ditambah harus masih ada (dari database!)

---

## 🛠️ Apa Itu API? (Penjelasan Awam)

**API** = Jembatan komunikasi antar aplikasi

```
Frontend (React)          API (Express)            Database (SQLite)
   ↓                         ↓                           ↓
User: "Ambil            Server: "Baca dari      SQLite: "Sini
semua paket"     →     database paket"    →    3 paket
                                                 data"
   ↑                         ←                           
User dapat                  Response: JSON
3 paket data
```

**Request & Response:**

```
REQUEST (dari frontend ke backend):
GET http://localhost:3000/api/packages

RESPONSE (dari backend ke frontend):
{
  "success": true,
  "data": [
    { "id": "1", "title": "Paket Premium", "price": 250000, ... },
    { "id": "2", "title": "Paket Reguler", "price": 150000, ... },
    { "id": "3", "title": "Paket Ekonomis", "price": 85000, ... }
  ],
  "count": 3
}
```

---

## 📝 Paket Sudah Punya Apa?

Struktur data paket (dari database):

```typescript
{
  id: "clj9k5m0w0000lcde1v2v3x0y",    // Auto-generated ID
  title: "Paket Premium",              // Nama paket
  description: "Menu lengkap...",      // Deskripsi
  price: 250000,                       // Harga dalam Rupiah (BUKAN string!)
  perPerson: "per orang",              // Unit
  stock: 75,                           // Stock/kapasitas
  image: "https://...",                // URL gambar
  createdAt: "2026-05-20T15:04:08Z",   // Waktu dibuat
  updatedAt: "2026-05-20T15:04:08Z"    // Waktu diupdate
}
```

**Perbedaan Frontend vs Backend:**
- Frontend: `price: "Rp 250.000"` (string, untuk tampilan)
- Backend: `price: 250000` (number, untuk kalkulasi)

---

## 🚦 REST API - 5 Endpoint Paket

| Operasi | Method | URL | Contoh |
|---------|--------|-----|--------|
| Lihat semua | GET | `/api/packages` | Tampil di home page |
| Lihat 1 paket | GET | `/api/packages/:id` | Detail page |
| Tambah paket | POST | `/api/packages` | Click "Add Package" |
| Update paket | PUT | `/api/packages/:id` | Click "Edit Package" |
| Hapus paket | DELETE | `/api/packages/:id` | Click "Delete Package" |

---

## 🎓 Penjelasan Keyword Backend

### TypeScript
- **Apa:** JavaScript dengan type (biar aman dari bugs)
- **Contoh:** `price: number` (pasti angka, bukan string)
- **File:** `.ts` (bukan `.js`)

### Express
- **Apa:** Framework untuk handle HTTP requests
- **Apa:** `/api/packages` adalah "endpoint" atau "route"
- **Method:** GET (baca), POST (buat), PUT (edit), DELETE (hapus)

### Prisma ORM
- **Apa:** Library untuk komunikasi database
- **Keuntungan:** Type-safe, no SQL needed
- **Fungsi:** JavaScript → Query Database

### SQLite
- **Apa:** Database file-based (simpel, cocok development)
- **File:** `dev.db` (yang ada di folder backend)
- **Upgrade:** Bisa ganti PostgreSQL/MySQL untuk production

### Middleware
- **Apa:** Fungsi yang berjalan sebelum endpoint dieksekusi
- **Contoh:** `cors()` (izinkan frontend akses), `express.json()` (parse JSON)

---

## ❌ Error Solving 101

### Error: "Port 3000 already in use"
**Artinya:** Ada app lain pakai port 3000
**Solusi:** 
- Tutup app lain yang pakai 3000, atau
- Ubah PORT di `.env` ke 3001, 3002, dst

### Error: "Cannot GET /api/packages"
**Artinya:** URL salah atau server down
**Solusi:**
- Pastikan server terminal masih berjalan (di terminal pertama)
- Cek URL benar: `http://localhost:3000/api/packages`

### Error: "CORS Error - Access blocked"
**Artinya:** Frontend blocked oleh backend
**Solusi:** CORS sudah disetup, pastikan frontend URL benar

### Error: "Database locked"
**Artinya:** Database sedang dipakai (crash)
**Solusi:** 
```bash
rm dev.db
npx prisma migrate dev
```

---

## 📚 Dokumentasi Lengkap

Ada 3 file di folder `catering-backend/`:

1. **README.md** - Setup & API reference
2. **FRONTEND_INTEGRATION.md** - Step-by-step connect frontend
3. **SETUP_COMPLETE.md** - Phase 1 summary

Baca file-file ini kalau ada yang tidak paham!

---

## ✅ Checklist Hari Ini

- [x] Setup backend folder & dependencies
- [x] Setup database (Prisma + SQLite)
- [x] Jalankan Express server
- [x] Buat 5 API endpoints package
- [x] Test API dengan cURL
- [x] Buat dokumentasi
- [ ] **TODO:** Connect frontend (kamu yang lakukan!)
- [ ] **TODO:** Test di browser

---

## 🎯 Langkah Berikutnya (Action Items)

### Immediate (Hari ini)
1. ✅ Jalankan: `npm run dev` (biarkan running)
2. ✅ Test: `curl http://localhost:3000/api/health`
3. ✅ Seed: `npx tsx prisma/seed.ts`
4. ✅ Test: `curl http://localhost:3000/api/packages`
5. ✅ View: `npm run prisma:studio`

### Soon (Minggu ini)
1. Update `App.tsx` pakai fetch
2. Update `AddPackageModal.tsx` pakai fetch
3. Update `EditPackageModal.tsx` pakai fetch
4. Test di browser: add, edit, delete package
5. Pastikan data persisten (refresh = data masih ada)

### Future (Phase 2, minggu depan)
1. Buat API Orders
2. Buat API Payments
3. Buat API Chat
4. Implementasi Authentication (login)
5. Deploy ke production

---

## 💬 FAQ - Yang Sering Ditanya

**Q: Backend & Frontend harus jalan bersamaan?**
A: Ya. Terminal 1 = backend, Terminal 2 = frontend.

**Q: Kalau tutup terminal backend?**
A: API mati, frontend dapat error. Always run: `npm run dev`

**Q: Apakah data Paket sudah ada?**
A: Tidak (kosong). Harus seed: `npx tsx prisma/seed.ts`

**Q: Berapa lama server startup?**
A: < 2 detik.

**Q: Kalau pakai laptop lain?**
A: Ganti `localhost` dengan IP laptop (cth: `192.168.1.5:3000`)

**Q: Bisa publish ke internet?**
A: Ya, tapi perlu deploy (Phase 2+).

---

## 🎉 YOU DID IT!

Selamat! Kamu sekarang punya backend yang bener-bener fungsi! 🚀

Backend CaterCase Phase 1:
- ✅ API hidup di port 3000
- ✅ Database setup (SQLite)
- ✅ 5 endpoint package
- ✅ Error handling & validation
- ✅ Dokumentasi lengkap

**Next:** Connect ke frontend dan test sampai sempurna.

**Questions?** Check README.md atau FRONTEND_INTEGRATION.md

**Happy Coding!** 💻✨
