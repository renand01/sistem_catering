import { X, ShoppingCart } from 'lucide-react';
import { useState } from 'react';
import { formatCurrency, type PackageRecord } from '../../lib/api';
import { customerFetch } from '../../lib/customerApi';

interface OrderPackageModalProps {
  isOpen: boolean;
  onClose: () => void;
  pkg: PackageRecord;
  onOrdered: () => void;
}

export function OrderPackageModal({ isOpen, onClose, pkg, onOrdered }: OrderPackageModalProps) {
  const [portions, setPortions] = useState(10);
  const [eventDate, setEventDate] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Transfer Bank');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const total = pkg.price * portions;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await customerFetch('/orders', {
        method: 'POST',
        body: JSON.stringify({
          packageId: pkg.id,
          eventDate,
          portions,
          address,
          paymentMethod,
        }),
      });
      onOrdered();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat pesanan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-lg w-full">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h3 className="text-lg font-semibold">Pesan {pkg.title}</h3>
          <button type="button" onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal Acara</label>
            <input
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Jumlah Porsi</label>
            <input
              type="number"
              min={1}
              max={pkg.stock}
              value={portions}
              onChange={(e) => setPortions(parseInt(e.target.value, 10) || 1)}
              className="w-full px-4 py-2 border rounded-lg"
              required
            />
            <p className="text-xs text-gray-500 mt-1">Stok tersedia: {pkg.stock}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Alamat Pengiriman</label>
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              rows={3}
              className="w-full px-4 py-2 border rounded-lg resize-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Metode Pembayaran</label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg"
            >
              <option>Transfer Bank</option>
              <option>COD</option>
            </select>
          </div>
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-sm text-gray-600">Total estimasi</p>
            <p className="text-xl font-bold text-gray-900">{formatCurrency(total)}</p>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-[#2563eb] hover:bg-[#1d4ed8] text-white py-3 rounded-lg font-medium disabled:opacity-60"
          >
            <ShoppingCart className="w-4 h-4" />
            {loading ? 'Memproses...' : 'Buat Pesanan'}
          </button>
        </form>
      </div>
    </div>
  );
}
