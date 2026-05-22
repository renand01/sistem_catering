import { X, Save, Upload, Image as ImageIcon } from 'lucide-react';
import { useState, useEffect } from 'react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { resolveAssetUrl, toDisplayPackage, type PackageDisplay } from '../../lib/api';
import { adminFetch } from '../../lib/adminApi';

interface EditPackageModalProps {
  isOpen: boolean;
  onClose: () => void;
  packageData: PackageDisplay;
  packageIndex: number;
  onSave: (index: number, updatedData: PackageDisplay) => void;
}

export function EditPackageModal({ isOpen, onClose, packageData, packageIndex, onSave }: EditPackageModalProps) {
  const [formData, setFormData] = useState({
    title: packageData.title,
    description: packageData.description,
    price: packageData.price.replace('Rp ', '').replace(/\./g, ''),
    stock: packageData.stock,
    image: packageData.image || ''
  });

  // Update form data when packageData changes
  useEffect(() => {
    if (isOpen) {
      setFormData({
        title: packageData.title,
        description: packageData.description,
        price: packageData.price.replace('Rp ', '').replace(/\./g, ''),
        stock: packageData.stock,
        image: packageData.image || ''
      });
    }
  }, [isOpen, packageData]);

  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const priceNumeric = parseInt(formData.price, 10);
    const stockNumeric = parseInt(String(formData.stock), 10);
    if (!priceNumeric || priceNumeric <= 0) {
      alert('Harga harus lebih dari 0');
      return;
    }
    if (!stockNumeric || stockNumeric < 1) {
      alert('Stok minimal 1');
      return;
    }

    let image = formData.image;
    if (image.startsWith('data:')) {
      alert('Simpan ulang gambar: upload file atau gunakan URL, jangan base64 langsung');
      return;
    }

    try {
      setSubmitting(true);
      const result = await adminFetch(`/packages/${packageData.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
          price: priceNumeric,
          perPerson: packageData.perPerson || 'per orang',
          stock: stockNumeric,
          image,
        }),
      });

      onSave(packageIndex, toDisplayPackage(result.data));
      onClose();
    } catch (error) {
      console.error('Error updating package:', error);
      alert(error instanceof Error ? error.message : 'Terjadi kesalahan');
    } finally {
      setSubmitting(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert('Ukuran gambar maksimal 5MB');
      return;
    }
    try {
      const fd = new FormData();
      fd.append('image', file);
      const data = await adminFetch('/packages/upload-image', { method: 'POST', body: fd });
      setFormData({ ...formData, image: data.data.imageUrl });
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Gagal upload gambar');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h3 className="text-xl font-semibold text-gray-900">Edit Paket Catering</h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* Modal Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Package Image */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Gambar Paket
            </label>
            <div className="flex items-start gap-4">
              {/* Image Preview */}
              <div className="w-48 h-32 bg-gray-100 rounded-lg overflow-hidden border-2 border-gray-200 flex items-center justify-center">
                {formData.image ? (
                  <ImageWithFallback
                    src={resolveAssetUrl(formData.image)}
                    alt="Preview paket"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center text-gray-400">
                    <ImageIcon className="w-8 h-8 mx-auto mb-1" />
                    <p className="text-xs">Tidak ada gambar</p>
                  </div>
                )}
              </div>

              {/* Upload Button */}
              <div className="flex-1">
                <label className="block cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <div className="flex items-center gap-2 px-4 py-3 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded-lg transition-colors">
                    <Upload className="w-4 h-4 text-gray-600" />
                    <span className="text-sm font-medium text-gray-700">Upload Gambar</span>
                  </div>
                </label>
                <p className="text-xs text-gray-500 mt-2">
                  Format: JPG, PNG. Maksimal 5MB
                </p>
              </div>
            </div>
          </div>

          {/* Package Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nama Paket
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2D5F3F] focus:border-transparent"
              placeholder="Masukkan nama paket"
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Deskripsi
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={4}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2D5F3F] focus:border-transparent resize-none"
              placeholder="Masukkan deskripsi paket"
              required
            />
          </div>

          {/* Price and Stock Row */}
          <div className="grid grid-cols-2 gap-4">
            {/* Price */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Harga per Orang (Rp)
              </label>
              <input
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2D5F3F] focus:border-transparent"
                placeholder="0"
                required
              />
            </div>

            {/* Stock */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Stok Tersedia
              </label>
              <input
                type="number"
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2D5F3F] focus:border-transparent"
                placeholder="0"
                min="0"
                required
              />
            </div>
          </div>

          {/* Stock Status Indicator */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-700">Status Stok</p>
                <p className="text-xs text-gray-500 mt-1">
                  Informasi ketersediaan paket saat ini
                </p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-gray-900">{formData.stock}</p>
                <p className={`text-xs font-medium mt-1 ${
                  formData.stock > 50 ? 'text-green-600' :
                  formData.stock > 20 ? 'text-yellow-600' :
                  'text-red-600'
                }`}>
                  {formData.stock > 50 ? 'Stok Banyak' :
                   formData.stock > 20 ? 'Stok Terbatas' :
                   formData.stock > 0 ? 'Stok Menipis' : 'Habis'}
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-[#2D5F3F] hover:bg-[#234A32] text-white font-medium rounded-lg transition-colors disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              {submitting ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
