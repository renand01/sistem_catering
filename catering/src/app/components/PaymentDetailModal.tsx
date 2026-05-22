import { X, Download, Check, XIcon, Calendar, User, CreditCard } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface PaymentDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  payment: {
    id: string;
    orderId: string;
    customerName: string;
    amount: string;
    uploadDate: string;
    status: string;
    imageUrl: string;
  };
  onVerify: () => void;
  onReject: () => void;
}

export function PaymentDetailModal({ isOpen, onClose, payment, onVerify, onReject }: PaymentDetailModalProps) {
  if (!isOpen) return null;

  const handleDownload = () => {
    // Create a temporary link to download the image
    const link = document.createElement('a');
    link.href = payment.imageUrl;
    link.download = `bukti-pembayaran-${payment.id}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleVerifyClick = () => {
    onVerify();
    onClose();
  };

  const handleRejectClick = () => {
    onReject();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h3 className="text-xl font-semibold text-gray-900">Detail Bukti Pembayaran</h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 space-y-6">
          {/* Payment Image - Large */}
          <div className="w-full rounded-lg overflow-hidden border border-gray-200">
            <ImageWithFallback
              src={payment.imageUrl}
              alt={`Bukti pembayaran ${payment.id}`}
              className="w-full h-auto max-h-96 object-contain bg-gray-50"
            />
          </div>

          {/* Payment Information */}
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-500 mb-1">
                  <CreditCard className="w-4 h-4" />
                  ID Pembayaran
                </label>
                <p className="text-lg font-semibold text-gray-900">{payment.id}</p>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-500 mb-1">
                  <User className="w-4 h-4" />
                  Nama Pelanggan
                </label>
                <p className="text-lg font-semibold text-gray-900">{payment.customerName}</p>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-500 mb-1 block">
                  ID Pesanan
                </label>
                <p className="text-lg font-semibold text-gray-900">{payment.orderId}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-500 mb-1 block">
                  Jumlah Pembayaran
                </label>
                <p className="text-2xl font-bold text-[#2D5F3F]">{payment.amount}</p>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-500 mb-1">
                  <Calendar className="w-4 h-4" />
                  Tanggal Upload
                </label>
                <p className="text-lg font-semibold text-gray-900">{payment.uploadDate}</p>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-500 mb-1 block">
                  Status
                </label>
                <span className={`inline-flex px-3 py-1 text-sm font-medium rounded-full ${
                  payment.status === 'Diverifikasi'
                    ? 'bg-green-100 text-green-800'
                    : payment.status === 'Ditolak'
                    ? 'bg-red-100 text-red-800'
                    : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {payment.status}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <button
              onClick={handleDownload}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors"
            >
              <Download className="w-4 h-4" />
              Unduh Bukti
            </button>

            {payment.status === 'Menunggu Verifikasi' && (
              <>
                <button
                  onClick={handleRejectClick}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors"
                >
                  <XIcon className="w-4 h-4" />
                  Tolak
                </button>
                <button
                  onClick={handleVerifyClick}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-[#2D5F3F] hover:bg-[#234A32] text-white font-medium rounded-lg transition-colors"
                >
                  <Check className="w-4 h-4" />
                  Verifikasi
                </button>
              </>
            )}

            {payment.status !== 'Menunggu Verifikasi' && (
              <button
                onClick={onClose}
                className="flex-1 px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors"
              >
                Tutup
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
