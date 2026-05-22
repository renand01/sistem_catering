import { X, Save, Upload, Image as ImageIcon, Link as LinkIcon } from 'lucide-react';
import { useState } from 'react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { resolveAssetUrl, toDisplayPackage, type PackageDisplay } from '../../lib/api';
import { adminFetch } from '../../lib/adminApi';

interface AddPackageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (packageData: PackageDisplay) => void;
}

export function AddPackageModal({ isOpen, onClose, onAdd }: AddPackageModalProps) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    stock: '10',
    imageUrl: '',
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const resetForm = () => {
    setFormData({ title: '', description: '', price: '', stock: '10', imageUrl: '' });
    setImageFile(null);
    setImagePreview('');
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert('Ukuran gambar maksimal 5MB');
      return;
    }
    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const resolveImageForSave = async (): Promise<string> => {
    if (imageFile) {
      const fd = new FormData();
      fd.append('image', imageFile);
      const data = await adminFetch('/packages/upload-image', { method: 'POST', body: fd });
      return data.data.imageUrl;
    }
    if (formData.imageUrl.trim()) {
      return formData.imageUrl.trim();
    }
    throw new Error('Upload gambar atau masukkan URL gambar');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const priceNumeric = parseInt(formData.price, 10);
    const stockNumeric = parseInt(formData.stock, 10);

    if (!formData.title.trim() || !formData.description.trim()) {
      alert('Nama dan deskripsi wajib diisi');
      return;
    }
    if (!priceNumeric || priceNumeric <= 0) {
      alert('Harga harus lebih dari 0');
      return;
    }
    if (!stockNumeric || stockNumeric < 1) {
      alert('Stok minimal 1');
      return;
    }

    try {
      setSubmitting(true);
      const image = await resolveImageForSave();

      const result = await adminFetch('/packages', {
        method: 'POST',
        body: JSON.stringify({
          title: formData.title.trim(),
          description: formData.description.trim(),
          price: priceNumeric,
          perPerson: 'per orang',
          stock: stockNumeric,
          image,
        }),
      });

      onAdd(toDisplayPackage(result.data));
      resetForm();
      onClose();
    } catch (error) {
      console.error('Error adding package:', error);
      alert(error instanceof Error ? error.message : 'Terjadi kesalahan');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const previewSrc = imagePreview || (formData.imageUrl ? resolveAssetUrl(formData.imageUrl) : '');

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h3 className="text-xl font-semibold text-gray-900">Tambah Paket Catering Baru</h3>
          <button type="button" onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Gambar Paket</label>
            <div className="flex items-start gap-4">
              <div className="w-48 h-32 bg-gray-100 rounded-lg overflow-hidden border-2 border-gray-200 flex items-center justify-center">
                {previewSrc ? (
                  <ImageWithFallback src={previewSrc} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <div className="text-center text-gray-400">
                    <ImageIcon className="w-8 h-8 mx-auto mb-1" />
                    <p className="text-xs">Belum ada gambar</p>
                  </div>
                )}
              </div>
              <div className="flex-1 space-y-3">
                <label className="block cursor-pointer">
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  <div className="flex items-center gap-2 px-4 py-3 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded-lg">
                    <Upload className="w-4 h-4 text-gray-600" />
                    <span className="text-sm font-medium text-gray-700">Upload dari komputer</span>
                  </div>
                </label>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Atau URL gambar</label>
                  <div className="relative">
                    <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="url"
                      value={formData.imageUrl}
                      onChange={(e) => {
                        setImageFile(null);
                        setImagePreview('');
                        setFormData({ ...formData, imageUrl: e.target.value });
                      }}
                      placeholder="https://..."
                      className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg text-sm"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Nama Paket</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#2D5F3F] focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Deskripsi</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={4}
              className="w-full px-4 py-3 border border-gray-200 rounded-lg resize-none focus:ring-2 focus:ring-[#2D5F3F] focus:outline-none"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Harga per Orang (Rp)</label>
              <input
                type="number"
                min={1}
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#2D5F3F] focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Stok Tersedia</label>
              <input
                type="number"
                min={1}
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#2D5F3F] focus:outline-none"
                required
              />
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-[#2D5F3F] hover:bg-[#234A32] text-white font-medium rounded-lg disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              {submitting ? 'Menyimpan...' : 'Tambah Paket'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
