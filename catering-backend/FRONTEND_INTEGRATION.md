# Frontend Integration Guide 🔗

Panduan lengkap untuk menghubungkan frontend React ke backend CaterCase API.

---

## 📌 Quick Start

Ubah data hardcoded di setiap component menjadi fetch dari API.

### API Base URL
```typescript
const API_URL = 'http://localhost:3000/api';
```

---

## 1. AddPackageModal.tsx

### SEBELUM (Hardcoded)
```typescript
const handleAddPackage = () => {
  const packageData = {
    title: formData.title,
    description: formData.description,
    price: formData.price,
    perPerson: formData.perPerson,
    stock: formData.stock,
    image: formData.image
  };
  
  // Langsung update state parent
  onAddPackage(packageData);
};
```

### SESUDAH (Fetch dari API)
```typescript
const handleAddPackage = async () => {
  // Validasi form
  if (!formData.title || !formData.description || !formData.price || !formData.stock || !formData.image) {
    alert('Semua field harus diisi!');
    return;
  }

  try {
    // Parse harga: "Rp 250.000" → 250000
    const priceNumeric = parseInt(formData.price.replace(/[^\d]/g, ''));

    const response = await fetch('http://localhost:3000/api/packages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        title: formData.title,
        description: formData.description,
        price: priceNumeric,
        perPerson: formData.perPerson || 'per orang',
        stock: parseInt(formData.stock),
        image: formData.image
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Gagal menambah paket');
    }

    const result = await response.json();
    console.log('✅ Paket berhasil dibuat:', result.data);
    
    // Call parent function dengan data dari backend
    onAddPackage(result.data);
    
    // Reset form
    setFormData({
      title: '',
      description: '',
      price: '',
      perPerson: 'per orang',
      stock: '',
      image: ''
    });

  } catch (error) {
    console.error('❌ Error:', error);
    alert(`Error: ${error instanceof Error ? error.message : 'Terjadi kesalahan'}`);
  }
};
```

---

## 2. EditPackageModal.tsx

### SEBELUM (Hardcoded)
```typescript
const handleSave = () => {
  const updatedData = {
    ...packageData,
    ...formData
  };
  onSavePackage(selectedPackageIndex, updatedData);
};
```

### SESUDAH (Fetch dari API)
```typescript
const handleSave = async () => {
  try {
    const priceNumeric = parseInt(formData.price.replace(/[^\d]/g, ''));

    const response = await fetch(
      `http://localhost:3000/api/packages/${packageData.id}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
          price: priceNumeric,
          perPerson: formData.perPerson,
          stock: parseInt(formData.stock),
          image: formData.image
        })
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Gagal update paket');
    }

    const result = await response.json();
    console.log('✅ Paket berhasil diupdate:', result.data);
    
    // Update parent state dengan data terbaru dari backend
    onSavePackage(selectedPackageIndex, result.data);

  } catch (error) {
    console.error('❌ Error:', error);
    alert(`Error: ${error instanceof Error ? error.message : 'Terjadi kesalahan'}`);
  }
};
```

---

## 3. App.tsx - Fetch Initial Packages

### SEBELUM (Hardcoded)
```typescript
const [packages, setPackages] = useState([
  {
    title: 'Paket Premium',
    description: 'Menu lengkap untuk acara formal dengan hidangan premium pilihan',
    price: 'Rp 250.000',
    perPerson: 'per orang',
    stock: 75,
    image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&h=600&fit=crop'
  },
  // ... more hardcoded packages
]);
```

### SESUDAH (Fetch dari API)
```typescript
import { useEffect } from 'react';

// Di dalam component App()...

const [packages, setPackages] = useState([]);
const [packagesLoading, setPackagesLoading] = useState(true);
const [packagesError, setPackagesError] = useState<string | null>(null);

// Fetch packages saat component mount
useEffect(() => {
  const fetchPackages = async () => {
    try {
      setPackagesLoading(true);
      const response = await fetch('http://localhost:3000/api/packages');
      
      if (!response.ok) {
        throw new Error('Gagal fetch packages');
      }

      const result = await response.json();
      
      // Format harga dari number → string "Rp xxx"
      const formattedPackages = result.data.map((pkg: any) => ({
        ...pkg,
        price: formatCurrency(pkg.price)
      }));

      setPackages(formattedPackages);
      setPackagesError(null);
    } catch (error) {
      console.error('❌ Error fetching packages:', error);
      setPackagesError('Gagal memuat paket catering');
    } finally {
      setPackagesLoading(false);
    }
  };

  fetchPackages();
}, []);

// Helper function format harga
const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
};

// Di JSX, tampilkan loading state
if (packagesLoading) {
  return <div>Loading paket catering...</div>;
}

if (packagesError) {
  return <div className="text-red-600">{packagesError}</div>;
}

// Render packages normal...
```

---

## 4. Delete Package

Tambahkan function untuk delete package di App.tsx:

```typescript
const handleDeletePackage = async (packageId: string) => {
  // Confirm dulu
  const confirmed = window.confirm('Yakin ingin menghapus paket ini?');
  if (!confirmed) return;

  try {
    const response = await fetch(`http://localhost:3000/api/packages/${packageId}`, {
      method: 'DELETE'
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Gagal hapus paket');
    }

    // Update state dengan menghapus dari array
    setPackages(packages.filter(pkg => pkg.id !== packageId));
    console.log('✅ Paket berhasil dihapus');

  } catch (error) {
    console.error('❌ Error:', error);
    alert(`Error: ${error instanceof Error ? error.message : 'Terjadi kesalahan'}`);
  }
};
```

---

## 5. Custom Hook (Optional tapi Recommended)

Buat file `src/hooks/usePackages.ts`:

```typescript
import { useState, useEffect } from 'react';

interface Package {
  id: string;
  title: string;
  description: string;
  price: number;
  perPerson: string;
  stock: number;
  image: string;
  createdAt: string;
  updatedAt: string;
}

export const usePackages = () => {
  const [packages, setPackages] = useState<Package[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPackages = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:3000/api/packages');
      
      if (!response.ok) throw new Error('Gagal fetch packages');
      
      const result = await response.json();
      setPackages(result.data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  const addPackage = async (packageData: Omit<Package, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const response = await fetch('http://localhost:3000/api/packages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(packageData)
      });

      if (!response.ok) throw new Error('Gagal add package');
      
      const result = await response.json();
      setPackages([result.data, ...packages]);
      return result.data;
    } catch (err) {
      throw err;
    }
  };

  const updatePackage = async (id: string, updates: Partial<Package>) => {
    try {
      const response = await fetch(`http://localhost:3000/api/packages/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });

      if (!response.ok) throw new Error('Gagal update package');
      
      const result = await response.json();
      setPackages(packages.map(pkg => pkg.id === id ? result.data : pkg));
      return result.data;
    } catch (err) {
      throw err;
    }
  };

  const deletePackage = async (id: string) => {
    try {
      const response = await fetch(`http://localhost:3000/api/packages/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error('Gagal delete package');
      
      setPackages(packages.filter(pkg => pkg.id !== id));
    } catch (err) {
      throw err;
    }
  };

  useEffect(() => {
    fetchPackages();
  }, []);

  return {
    packages,
    loading,
    error,
    addPackage,
    updatePackage,
    deletePackage,
    refetch: fetchPackages
  };
};
```

Pakai di component:
```typescript
import { usePackages } from './hooks/usePackages';

export default function App() {
  const { packages, loading, error, addPackage, updatePackage, deletePackage } = usePackages();

  if (loading) return <div>Loading...</div>;
  if (error) return <div className="text-red-600">{error}</div>;

  return (
    <div>
      {/* Use packages, addPackage, updatePackage, deletePackage */}
    </div>
  );
}
```

---

## 6. Format Currency Helper

Buat file `src/utils/formatCurrency.ts`:

```typescript
export const formatCurrency = (amount: number | string): string => {
  // Jika string, parse dulu
  const numAmount = typeof amount === 'string' 
    ? parseInt(amount.replace(/[^\d]/g, ''))
    : amount;

  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(numAmount);
};

// Usage:
// formatCurrency(250000) → "Rp 250.000"
// formatCurrency('Rp 250.000') → "Rp 250.000"
```

---

## 7. Environment Variables (Frontend)

Buat file `.env` di folder `catering/`:

```
VITE_API_URL=http://localhost:3000/api
```

Gunakan di component:
```typescript
const API_URL = import.meta.env.VITE_API_URL;

fetch(`${API_URL}/packages`);
```

Untuk production, ubah di `.env.production`:
```
VITE_API_URL=https://api.catercase.com
```

---

## 8. Error Handling Best Practices

### Jangan:
```typescript
❌ fetch('...').then(res => res.json())  // Bisa hang jika error

❌ throw new Error('error')  // Console.error yang generic

❌ Hardcode API URL di setiap fetch
```

### Lakukan:
```typescript
✅ if (!response.ok) {
  const error = await response.json();
  throw new Error(error.message);
}

✅ console.error('Error fetching packages:', error);

✅ Use environment variables untuk API URL

✅ Show user-friendly error messages
```

---

## 9. Testing dengan DevTools

Buka browser DevTools (F12) → Console tab:

```javascript
// Test fetch packages
fetch('http://localhost:3000/api/packages')
  .then(res => res.json())
  .then(data => console.table(data.data))

// Test add package
fetch('http://localhost:3000/api/packages', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    title: 'Test Paket',
    description: 'Test',
    price: 100000,
    perPerson: 'per orang',
    stock: 10,
    image: 'https://example.com/image.jpg'
  })
})
  .then(res => res.json())
  .then(data => console.log(data))
```

---

## 10. Loading & Error States

Pattern yang baik:

```typescript
import { useState, useEffect } from 'react';

export function PackagesList() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPackages = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await fetch('http://localhost:3000/api/packages');
        if (!response.ok) throw new Error('Failed to fetch');
        
        const result = await response.json();
        setPackages(result.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchPackages();
  }, []);

  if (loading) {
    return <div className="flex justify-center items-center h-screen">Loading...</div>;
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded">
        Error: {error}
        <button onClick={() => window.location.reload()} className="ml-4 underline">
          Coba lagi
        </button>
      </div>
    );
  }

  return (
    <div>
      {packages.length === 0 ? (
        <div className="text-gray-500 text-center py-8">Tidak ada paket</div>
      ) : (
        <div className="grid grid-cols-3 gap-4">
          {packages.map(pkg => (
            <div key={pkg.id} className="border p-4 rounded">
              {/* Render package */}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
```

---

## Checklist

- [ ] Update AddPackageModal.tsx untuk POST ke API
- [ ] Update EditPackageModal.tsx untuk PUT ke API
- [ ] Update App.tsx untuk fetch packages saat mount
- [ ] Hapus hardcoded package data
- [ ] Create usePackages custom hook (optional)
- [ ] Create formatCurrency utility
- [ ] Add environment variables
- [ ] Test semua CRUD operations
- [ ] Verify data di Prisma Studio
- [ ] Test error handling

---

## Troubleshooting

### Q: CORS Error?
**A:** Pastikan:
1. Backend server jalan di port 3000
2. Frontend URL ada di CORS allowed origins di `src/index.ts`
3. Gunakan `credentials: true` kalau perlu cookies

### Q: Data tidak muncul setelah add?
**A:** Pastikan:
1. Response dari POST return `data` dengan format lengkap
2. Component re-render setelah state update
3. Check console untuk error messages

### Q: Harga format berubah?
**A:** Gunakan helper `formatCurrency()` saat display, tapi simpan data asli (number) di state

### Q: Request timeout?
**A:** Backend mungkin crash. Check terminal server untuk error logs

---

Happy Coding! 🚀
