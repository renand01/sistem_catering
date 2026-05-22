# CaterCase Backend 🚀

Backend API untuk CaterCase Admin Dashboard Catering.

**Status**: Phase 1 - Package Management API

---

## 📋 Daftar Isi
1. [Persiapan & Setup](#persiapan--setup)
2. [Menjalankan Server](#menjalankan-server)
3. [Testing API](#testing-api)
4. [Endpoint Documentation](#endpoint-documentation)
5. [Struktur Database](#struktur-database)
6. [Connecting Frontend](#connecting-frontend)
7. [Development Notes](#development-notes)

---

## Persiapan & Setup

### Apa yang Sudah Done:
✅ Folder structure dibuat  
✅ `package.json` dengan semua dependencies  
✅ `tsconfig.json` untuk TypeScript  
✅ Prisma schema dengan 6 models (Admin, Package, Customer, Order, Payment, ChatMessage)  
✅ SQLite database (file: `dev.db`)  
✅ Express server dengan CORS enabled  
✅ 5 REST API endpoints untuk Packages  

### Yang Masih di TODO (Phase 2-3):
❌ Orders API endpoints  
❌ Chat API endpoints  
❌ Payments API endpoints  
❌ Authentication & Login  
❌ Image upload handling  

---

## Menjalankan Server

### 1. Install Dependencies (Hanya Sekali)
```bash
npm install
```

### 2. Environment Variables
Salin `.env.example` ke `.env` dan set `JWT_SECRET` (wajib untuk login JWT).

### 3. Setup Database (Hanya Sekali)
```bash
# Generate Prisma Client
npx prisma generate

# Jalankan migration (create tables)
npx prisma migrate dev
```

### 4. Seed Data Awal (Opsional)
Setelah migrate, jalankan seed untuk akun demo admin & pelanggan:
```bash
tsx prisma/seed.ts
```

Atau pakai Prisma Studio untuk add data secara manual:
```bash
npm run prisma:studio
```

### 4. Start Server Development
```bash
npm run dev
```

**Output yang diharapkan:**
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

Server akan otomatis restart kalau ada perubahan file (thanks to `tsx watch`).

---

## Testing API

### Metode 1: Testing pakai cURL (Terminal/PowerShell)

#### A. Test Health Check
```bash
curl http://localhost:3000/api/health
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Server CaterCase berjalan dengan baik 🚀",
  "timestamp": "2026-05-20T15:30:45.123Z"
}
```

#### B. GET - List Semua Packages
```bash
curl http://localhost:3000/api/packages
```

#### C. GET - Detail 1 Package (ganti ID-nya dengan ID yang ada)
```bash
curl http://localhost:3000/api/packages/abc123
```

#### D. POST - Tambah Package Baru
```bash
curl -X POST http://localhost:3000/api/packages \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Paket VIP",
    "description": "Menu eksklusif dengan harga premium",
    "price": 500000,
    "perPerson": "per orang",
    "stock": 30,
    "image": "https://example.com/image.jpg"
  }'
```

#### E. PUT - Update Package
```bash
curl -X PUT http://localhost:3000/api/packages/abc123 \
  -H "Content-Type: application/json" \
  -d '{
    "price": 275000,
    "stock": 50
  }'
```

#### F. DELETE - Hapus Package
```bash
curl -X DELETE http://localhost:3000/api/packages/abc123
```

---

### Metode 2: Testing pakai Postman/Insomnia (GUI)

1. Download [Postman](https://www.postman.com/downloads/) atau [Insomnia](https://insomnia.rest/download)
2. Buat request baru dengan URL:
   ```
   GET http://localhost:3000/api/packages
   ```
3. Copy-paste request dari section "Metode 1" di atas, sesuaikan ke Postman

---

### Metode 3: Testing dari Frontend React

Buka browser DevTools (F12) dan jalankan di Console:

```javascript
// GET all packages
fetch('http://localhost:3000/api/packages')
  .then(res => res.json())
  .then(data => console.log(data));

// GET package detail
fetch('http://localhost:3000/api/packages/abc123')
  .then(res => res.json())
  .then(data => console.log(data));

// POST new package
fetch('http://localhost:3000/api/packages', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    title: 'Paket VIP',
    description: 'Menu eksklusif',
    price: 500000,
    perPerson: 'per orang',
    stock: 30,
    image: 'https://example.com/image.jpg'
  })
})
  .then(res => res.json())
  .then(data => console.log(data));
```

---

## Endpoint Documentation

### Base URL
```
http://localhost:3000/api
```

### 1. GET /packages
**Deskripsi:** Mendapatkan semua paket catering

**Method:** `GET`

**URL:** `http://localhost:3000/api/packages`

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "clj9k5m0w0000lcde1v2v3x0y",
      "title": "Paket Premium",
      "description": "Menu lengkap untuk acara formal",
      "price": 250000,
      "perPerson": "per orang",
      "stock": 75,
      "image": "https://images.unsplash.com/...",
      "createdAt": "2026-05-20T15:04:08.123Z",
      "updatedAt": "2026-05-20T15:04:08.123Z"
    },
    {
      "id": "clj9k5m0w0001lcde1v2v3x0z",
      "title": "Paket Reguler",
      "description": "Menu standar dengan variasi hidangan",
      "price": 150000,
      "perPerson": "per orang",
      "stock": 42,
      "image": "https://images.unsplash.com/...",
      "createdAt": "2026-05-20T15:04:08.123Z",
      "updatedAt": "2026-05-20T15:04:08.123Z"
    }
  ],
  "count": 2
}
```

**Error Response (500):**
```json
{
  "success": false,
  "message": "Gagal mengambil data paket",
  "error": "Database connection error"
}
```

---

### 2. GET /packages/:id
**Deskripsi:** Mendapatkan detail satu paket berdasarkan ID

**Method:** `GET`

**URL:** `http://localhost:3000/api/packages/clj9k5m0w0000lcde1v2v3x0y`

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "clj9k5m0w0000lcde1v2v3x0y",
    "title": "Paket Premium",
    "description": "Menu lengkap untuk acara formal",
    "price": 250000,
    "perPerson": "per orang",
    "stock": 75,
    "image": "https://images.unsplash.com/...",
    "createdAt": "2026-05-20T15:04:08.123Z",
    "updatedAt": "2026-05-20T15:04:08.123Z"
  }
}
```

**Error Response (404 Not Found):**
```json
{
  "success": false,
  "message": "Paket tidak ditemukan"
}
```

---

### 3. POST /packages
**Deskripsi:** Membuat paket catering baru

**Method:** `POST`

**URL:** `http://localhost:3000/api/packages`

**Request Body:**
```json
{
  "title": "Paket VIP",
  "description": "Menu eksklusif dengan harga premium",
  "price": 500000,
  "perPerson": "per orang",
  "stock": 30,
  "image": "https://example.com/image.jpg"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Paket berhasil dibuat",
  "data": {
    "id": "clj9k5m0w0002lcde1v2v3x0a",
    "title": "Paket VIP",
    "description": "Menu eksklusif dengan harga premium",
    "price": 500000,
    "perPerson": "per orang",
    "stock": 30,
    "image": "https://example.com/image.jpg",
    "createdAt": "2026-05-20T15:30:45.123Z",
    "updatedAt": "2026-05-20T15:30:45.123Z"
  }
}
```

**Error Response (400 Bad Request):**
```json
{
  "success": false,
  "message": "Judul paket tidak boleh kosong"
}
```

**Validasi:**
- `title`: tidak boleh kosong
- `description`: tidak boleh kosong
- `price`: harus > 0
- `stock`: tidak boleh negatif
- `image`: tidak boleh kosong

---

### 4. PUT /packages/:id
**Deskripsi:** Update data paket yang sudah ada

**Method:** `PUT`

**URL:** `http://localhost:3000/api/packages/clj9k5m0w0000lcde1v2v3x0y`

**Request Body (bisa partial, tidak semua field harus ada):**
```json
{
  "price": 275000,
  "stock": 50,
  "title": "Paket Premium Updated"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Paket berhasil diupdate",
  "data": {
    "id": "clj9k5m0w0000lcde1v2v3x0y",
    "title": "Paket Premium Updated",
    "description": "Menu lengkap untuk acara formal",
    "price": 275000,
    "perPerson": "per orang",
    "stock": 50,
    "image": "https://images.unsplash.com/...",
    "createdAt": "2026-05-20T15:04:08.123Z",
    "updatedAt": "2026-05-20T15:35:22.456Z"
  }
}
```

**Error Response (404 Not Found):**
```json
{
  "success": false,
  "message": "Paket tidak ditemukan"
}
```

---

### 5. DELETE /packages/:id
**Deskripsi:** Menghapus paket

**Method:** `DELETE`

**URL:** `http://localhost:3000/api/packages/clj9k5m0w0000lcde1v2v3x0y`

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Paket berhasil dihapus"
}
```

**Error Response (400 Bad Request):**
```json
{
  "success": false,
  "message": "Tidak bisa menghapus paket ini karena masih ada 2 pesanan yang menggunakannya"
}
```

---

## Struktur Database

### Entity Relationship Diagram (ERD)

```
Admin
├─ id (primary key)
├─ email (unique)
├─ password (hashed)
├─ name
└─ timestamps

Package ──────┐
├─ id         │
├─ title      │
├─ description│
├─ price      │
├─ perPerson  │
├─ stock      │
├─ image      │
└─ timestamps │
              │
        Order ├─────────── Customer
        ├─ id │           ├─ id
        ├─ customerId      ├─ email (unique)
        ├─ packageId       ├─ name
        ├─ eventDate       ├─ phone
        ├─ portions        └─ timestamps
        ├─ address    
        ├─ paymentMethod   ChatMessage
        ├─ totalAmount     ├─ id
        ├─ dpAmount        ├─ customerId ─────┘
        ├─ status          ├─ sender
        └─ timestamps      ├─ message
                           └─ timestamps
        └─────────┬
              Payment
              ├─ id
              ├─ orderId
              ├─ amount
              ├─ dpAmount
              ├─ status
              ├─ imageUrl
              └─ timestamps
```

### Penjelasan Field

**Package:**
- `price`: Harga dalam Rupiah (integer, bukan string). Contoh: 250000 = Rp 250.000
- `perPerson`: Unit harga. Biasanya "per orang"
- `stock`: Jumlah kapasitas yang tersedia

**Order:**
- `orderId`: Unique identifier untuk user (e.g., "ORD-001"). Auto-generated di frontend atau trigger di backend
- `status`: Enum - "Menunggu Konfirmasi", "Dikonfirmasi", "Menunggu DP", "DP Terbayar", "Selesai"
- `totalAmount`: `price * portions` (calculated dari Package + portions)
- `dpAmount`: DP untuk metode pembayaran COD

---

## Connecting Frontend

### 1. Update AddPackageModal.tsx

Ganti `useState` yang hardcoded dengan `fetch`:

```typescript
// SEBELUM (hardcoded)
const handleAddPackage = () => {
  onAddPackage(formData);
};

// SESUDAH (fetch ke backend)
const handleAddPackage = async () => {
  try {
    const response = await fetch('http://localhost:3000/api/packages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: formData.title,
        description: formData.description,
        price: parseFloat(formData.price.replace('Rp ', '').replace('.', '')), // Remove "Rp " prefix
        stock: formData.stock,
        image: formData.image
      })
    });

    if (!response.ok) throw new Error('Failed to add package');
    
    const result = await response.json();
    onAddPackage(result.data);
  } catch (error) {
    console.error('Error adding package:', error);
    // Show error toast/alert
  }
};
```

### 2. Update App.tsx

Ganti initial `packages` state dengan fetch dari API:

```typescript
// SEBELUM
const [packages, setPackages] = useState([
  {
    title: 'Paket Premium',
    // ... hardcoded data
  }
]);

// SESUDAH
useEffect(() => {
  const fetchPackages = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/packages');
      const result = await response.json();
      setPackages(result.data);
    } catch (error) {
      console.error('Error fetching packages:', error);
    }
  };

  fetchPackages();
}, []);
```

### 3. Update EditPackageModal.tsx

```typescript
// SESUDAH (fetch ke backend)
const handleSave = async () => {
  try {
    const response = await fetch(`http://localhost:3000/api/packages/${packageId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: formData.title,
        description: formData.description,
        price: parseFloat(formData.price.replace('Rp ', '').replace('.', '')),
        stock: formData.stock,
        image: formData.image
      })
    });

    if (!response.ok) throw new Error('Failed to update package');
    
    const result = await response.json();
    onSavePackage(result.data);
  } catch (error) {
    console.error('Error updating package:', error);
  }
};
```

### 4. Hapus Hardcoded Data

Setelah menghubungkan semua endpoint, hapus data hardcoded dari component untuk menghindari duplikasi.

---

## Development Notes

### Folder Structure
```
catering-backend/
├── src/
│   ├── index.ts           ← Main server file
│   ├── routes/
│   │   └── packages.ts    ← Package endpoints (CRUD)
│   ├── controllers/       ← (Future: business logic)
│   ├── middleware/        ← (Future: auth, validation)
│   └── types/             ← (Future: TypeScript interfaces)
├── prisma/
│   ├── schema.prisma      ← Database schema
│   ├── migrations/        ← Auto-generated migration files
│   ├── seed.ts            ← Script untuk seed data
│   └── dev.db             ← SQLite database file
├── .env                   ← Environment variables
├── .env.example           ← Template .env
├── .gitignore
├── tsconfig.json
├── package.json
└── README.md
```

### Kenapa Harga Integer (bukan String)?

Di frontend, harga ditampilkan sebagai string: `"Rp 250.000"`

Tapi di backend/database, kita simpan sebagai integer (number): `250000`

**Keuntungan:**
- ✅ Mudah untuk kalkulasi (misal: `price * portions`)
- ✅ Tidak ada masalah dengan formatting/locale
- ✅ Lebih kecil di storage
- ✅ Query sorting lebih cepat

**Konversi:**
```typescript
// Frontend -> Backend (hapus "Rp " dan titik)
parseFloat("Rp 250.000".replace('Rp ', '').replace(/\./g, ''))

// Backend -> Frontend (format ke Rp)
const formatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR'
});
formatter.format(250000) // Output: "Rp 250.000,00"
```

### Tips Development

1. **Gunakan Prisma Studio** untuk lihat & edit data dengan GUI:
   ```bash
   npm run prisma:studio
   ```

2. **Check Error Logs** - Semua error tercatat di server terminal

3. **CORS Issues?** - Pastikan frontend URL ada di `CORS_ORIGIN` di `src/index.ts`

4. **Database Issues?** - Reset database dengan:
   ```bash
   rm dev.db
   npx prisma migrate dev
   ```

5. **TypeScript Errors?** - Compile check:
   ```bash
   npx tsc --noEmit
   ```

---

## Apa Selanjutnya? (Phase 2 TODO)

- [ ] Authentication & Login endpoint
- [ ] Orders API (CRUD)
- [ ] Payments API (CRUD, image upload)
- [ ] Chat API (CRUD, real-time messaging)
- [ ] Input validation middleware
- [ ] Error handling improvements
- [ ] Logging system
- [ ] Environment config management
- [ ] Deployment setup (production)

---

**Happy Coding! 🚀**

Kalau ada pertanyaan atau error, check console log di server terminal ya!
