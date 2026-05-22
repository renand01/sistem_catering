# 🧪 API Testing Cheatsheet

Kumpulan perintah siap pakai untuk test semua API endpoint. Copy-paste langsung ke terminal!

---

## 1️⃣ Health Check (Test apakah server hidup)

```bash
curl http://localhost:3000/api/health
```

**Expected Response:**
```json
{"success":true,"message":"Server CaterCase berjalan dengan baik 🚀","timestamp":"2026-05-20T..."}
```

---

## 2️⃣ GET All Packages (Lihat semua paket)

```bash
curl http://localhost:3000/api/packages
```

**Expected Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "clj9k5m0w0000lcde1v2v3x0y",
      "title": "Paket Premium",
      "description": "Menu lengkap untuk acara formal dengan hidangan premium pilihan",
      "price": 250000,
      "perPerson": "per orang",
      "stock": 75,
      "image": "https://images.unsplash.com/...",
      "createdAt": "2026-05-20T15:04:08.123Z",
      "updatedAt": "2026-05-20T15:04:08.123Z"
    }
  ],
  "count": 1
}
```

---

## 3️⃣ GET Package Detail (Lihat 1 paket)

Ganti `PACKAGE_ID` dengan ID dari paket yang ingin dilihat:

```bash
curl http://localhost:3000/api/packages/clj9k5m0w0000lcde1v2v3x0y
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "id": "clj9k5m0w0000lcde1v2v3x0y",
    "title": "Paket Premium",
    "description": "Menu lengkap untuk acara formal dengan hidangan premium pilihan",
    "price": 250000,
    "perPerson": "per orang",
    "stock": 75,
    "image": "https://images.unsplash.com/...",
    "createdAt": "2026-05-20T15:04:08.123Z",
    "updatedAt": "2026-05-20T15:04:08.123Z"
  }
}
```

---

## 4️⃣ POST - Add New Package (Tambah paket baru)

### Option A: Basic Paket
```bash
curl -X POST http://localhost:3000/api/packages ^
  -H "Content-Type: application/json" ^
  -d "{\"title\":\"Paket VIP\",\"description\":\"Menu eksklusif\",\"price\":500000,\"stock\":30,\"image\":\"https://example.com/image.jpg\"}"
```

### Option B: Lengkap (dengan perPerson)
```bash
curl -X POST http://localhost:3000/api/packages ^
  -H "Content-Type: application/json" ^
  -d "{\"title\":\"Paket Corporate\",\"description\":\"Menu untuk acara corporate meeting\",\"price\":300000,\"perPerson\":\"per orang\",\"stock\":100,\"image\":\"https://example.com/corporate.jpg\"}"
```

### Option C: Multi-line (lebih jelas)
```bash
curl -X POST http://localhost:3000/api/packages ^
  -H "Content-Type: application/json" ^
  -d "{
    \"title\": \"Paket Honeymoon\",
    \"description\": \"Paket khusus untuk pengantin dengan menu romantis\",
    \"price\": 750000,
    \"perPerson\": \"per orang\",
    \"stock\": 20,
    \"image\": \"https://example.com/honeymoon.jpg\"
  }"
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Paket berhasil dibuat",
  "data": {
    "id": "clj9k5m0w0001lcde1v2v3x0z",
    "title": "Paket VIP",
    "description": "Menu eksklusif",
    "price": 500000,
    "perPerson": "per orang",
    "stock": 30,
    "image": "https://example.com/image.jpg",
    "createdAt": "2026-05-20T15:30:45.123Z",
    "updatedAt": "2026-05-20T15:30:45.123Z"
  }
}
```

---

## 5️⃣ PUT - Update Package (Edit paket)

### Update Harga Saja
```bash
curl -X PUT http://localhost:3000/api/packages/clj9k5m0w0000lcde1v2v3x0y ^
  -H "Content-Type: application/json" ^
  -d "{\"price\":275000}"
```

### Update Stock
```bash
curl -X PUT http://localhost:3000/api/packages/clj9k5m0w0000lcde1v2v3x0y ^
  -H "Content-Type: application/json" ^
  -d "{\"stock\":50}"
```

### Update Multiple Fields
```bash
curl -X PUT http://localhost:3000/api/packages/clj9k5m0w0000lcde1v2v3x0y ^
  -H "Content-Type: application/json" ^
  -d "{\"title\":\"Paket Premium Updated\",\"price\":275000,\"stock\":50}"
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Paket berhasil diupdate",
  "data": {
    "id": "clj9k5m0w0000lcde1v2v3x0y",
    "title": "Paket Premium Updated",
    "description": "Menu lengkap untuk acara formal dengan hidangan premium pilihan",
    "price": 275000,
    "perPerson": "per orang",
    "stock": 50,
    "image": "https://images.unsplash.com/...",
    "createdAt": "2026-05-20T15:04:08.123Z",
    "updatedAt": "2026-05-20T15:35:22.456Z"
  }
}
```

---

## 6️⃣ DELETE - Remove Package (Hapus paket)

```bash
curl -X DELETE http://localhost:3000/api/packages/clj9k5m0w0000lcde1v2v3x0y
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Paket berhasil dihapus"
}
```

### Error Case (Paket masih ada order):
```json
{
  "success": false,
  "message": "Tidak bisa menghapus paket ini karena masih ada 2 pesanan yang menggunakannya"
}
```

---

## 🧬 Full Testing Workflow

### Scenario: Add → Get → Update → Delete

```bash
# 1. Lihat paket yang ada (harus kosong atau ada data lama)
curl http://localhost:3000/api/packages

# 2. Tambah paket baru
curl -X POST http://localhost:3000/api/packages ^
  -H "Content-Type: application/json" ^
  -d "{\"title\":\"Test Paket\",\"description\":\"Ini paket test\",\"price\":200000,\"stock\":25,\"image\":\"https://example.com/test.jpg\"}"

# COPY ID dari response di atas, misalnya: "clj9k5m0w0002lcde1v2v3x0a"

# 3. Lihat detail paket yang baru ditambah
curl http://localhost:3000/api/packages/clj9k5m0w0002lcde1v2v3x0a

# 4. Update harga paket
curl -X PUT http://localhost:3000/api/packages/clj9k5m0w0002lcde1v2v3x0a ^
  -H "Content-Type: application/json" ^
  -d "{\"price\":225000}"

# 5. Lihat hasilnya
curl http://localhost:3000/api/packages/clj9k5m0w0002lcde1v2v3x0a

# 6. Hapus paket
curl -X DELETE http://localhost:3000/api/packages/clj9k5m0w0002lcde1v2v3x0a

# 7. Verifikasi sudah terhapus
curl http://localhost:3000/api/packages
```

---

## 📋 Request Formats Reference

### GET Request
```bash
curl http://localhost:3000/api/packages
```
- Simpel, no body needed

### POST Request
```bash
curl -X POST http://localhost:3000/api/packages ^
  -H "Content-Type: application/json" ^
  -d "{\"title\":\"value\"}"
```
- Ada body dengan JSON

### PUT Request
```bash
curl -X PUT http://localhost:3000/api/packages/ID ^
  -H "Content-Type: application/json" ^
  -d "{\"price\":100000}"
```
- Ada ID di URL, ada body

### DELETE Request
```bash
curl -X DELETE http://localhost:3000/api/packages/ID
```
- Ada ID di URL, no body needed

---

## ⚠️ Common Errors & Solutions

### Error: "Judul paket tidak boleh kosong"
**Problem:** Field `title` kosong
**Solution:** Pastikan `"title":"..."` ada di request body

### Error: "Harga paket harus lebih dari 0"
**Problem:** Price <= 0 atau kosong
**Solution:** Gunakan nilai positif, contoh: `"price":250000`

### Error: "Paket tidak ditemukan"
**Problem:** ID paket salah atau tidak ada
**Solution:** Copy ID dari `GET /api/packages` response

### Error: "Tidak bisa menghapus paket... masih ada pesanan"
**Problem:** Paket masih digunakan order
**Solution:** Delete order dulu, atau keep paket itu

### Error: "Cannot POST /api/packages" (404)
**Problem:** Method salah (pakai GET instead of POST)
**Solution:** Pastikan pakai `-X POST`

---

## 🖥️ Testing via Browser Console

Buka browser DevTools (F12) → Console tab, paste:

```javascript
// Get all packages
fetch('http://localhost:3000/api/packages')
  .then(r => r.json())
  .then(d => console.table(d.data))

// Get package detail
fetch('http://localhost:3000/api/packages/clj9k5m0w0000lcde1v2v3x0y')
  .then(r => r.json())
  .then(d => console.log(d.data))

// Add new package
fetch('http://localhost:3000/api/packages', {
  method: 'POST',
  headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({
    title: 'Browser Test Package',
    description: 'Added from browser console',
    price: 123456,
    stock: 99,
    image: 'https://example.com/image.jpg'
  })
})
  .then(r => r.json())
  .then(d => console.log('Success:', d.data))
  .catch(e => console.error('Error:', e))

// Update package
fetch('http://localhost:3000/api/packages/ID_HERE', {
  method: 'PUT',
  headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({ price: 999999 })
})
  .then(r => r.json())
  .then(d => console.log('Updated:', d.data))

// Delete package
fetch('http://localhost:3000/api/packages/ID_HERE', {
  method: 'DELETE'
})
  .then(r => r.json())
  .then(d => console.log('Deleted:', d.message))
```

---

## 🎯 Testing Checklist

- [ ] Health check OK → `curl http://localhost:3000/api/health`
- [ ] GET packages OK → `curl http://localhost:3000/api/packages`
- [ ] POST package OK → Tambah 1 paket
- [ ] GET detail OK → `curl http://localhost:3000/api/packages/{ID}`
- [ ] PUT update OK → Update harga/stock
- [ ] DELETE OK → Hapus paket

All checks passed? ✅ **Backend siap diconnect ke frontend!**

---

## 📞 Need Help?

1. Check error message di response JSON
2. Baca README.md untuk penjelasan lengkap
3. Baca FRONTEND_INTEGRATION.md untuk connect ke React
4. Check server logs di terminal (error detail ada di sana)

Happy Testing! 🧪✨
