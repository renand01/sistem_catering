import { Check, X, Download, Eye, Upload } from 'lucide-react';
import { useState, useEffect } from 'react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { PaymentDetailModal } from './PaymentDetailModal';

interface PaymentItem {
  id: string;
  paymentId: string;
  orderId: string;
  customerName: string;
  paymentMethod: string;
  amount: number;
  uploadDate: string;
  status: string;
  imageUrl?: string | null;
  dpAmount?: number | null;
  dpImageUrl?: string | null;
  receiptImageUrl?: string | null;
}

export function PaymentProof() {
  const [paymentList, setPaymentList] = useState<PaymentItem[]>([]);
  const [selectedPayment, setSelectedPayment] = useState<PaymentItem | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const base = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000';
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetch(`${base}/api/payments`, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: token ? `Bearer ${token}` : ''
      }
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data?.message || 'Gagal memuat pembayaran');
        setPaymentList(data.data || []);
      })
      .catch((err) => {
        console.error(err);
        setError(err.message || 'Terjadi error saat memuat data pembayaran');
      })
      .finally(() => setLoading(false));
  }, [base, token]);

  const resolveImage = (url?: string | null) => {
    if (!url) return '';
    return url.startsWith('http') ? url : `${base}${url}`;
  };

  const handleViewDetail = (payment: PaymentItem) => {
    setSelectedPayment(payment);
    setDetailModalOpen(true);
  };

  const updatePaymentInList = (updated: PaymentItem) => {
    setPaymentList((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    if (selectedPayment?.id === updated.id) setSelectedPayment(updated);
  };

  const handleDownload = (payment: PaymentItem, type: 'transfer' | 'dp' | 'receipt') => {
    let imageUrl = '';
    let filename = '';

    if (type === 'transfer') {
      imageUrl = resolveImage(payment.imageUrl);
      filename = `bukti-transfer-${payment.id}.jpg`;
    } else if (type === 'dp') {
      imageUrl = resolveImage(payment.dpImageUrl);
      filename = `bukti-dp-${payment.id}.jpg`;
    } else {
      imageUrl = resolveImage(payment.receiptImageUrl);
      filename = `nota-${payment.id}.jpg`;
    }

    if (!imageUrl) return;

    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleVerify = async (paymentId: string, type: 'transfer' | 'dp' | 'receipt' = 'transfer') => {
    try {
      const res = await fetch(`${base}/api/payments/${paymentId}/verify`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token ? `Bearer ${token}` : ''
        },
        body: JSON.stringify({ type })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || 'Gagal verifikasi pembayaran');
      updatePaymentInList(data.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleReject = async (paymentId: string) => {
    try {
      const res = await fetch(`${base}/api/payments/${paymentId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token ? `Bearer ${token}` : ''
        },
        body: JSON.stringify({ status: 'Ditolak' })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || 'Gagal menolak pembayaran');
      updatePaymentInList(data.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleUploadProof = async (paymentId: string, file: File, type: 'transfer' | 'dp' | 'receipt') => {
    const formData = new FormData();
    formData.append('proof', file);
    formData.append('type', type);

    try {
      const res = await fetch(`${base}/api/payments/${paymentId}/upload`, {
        method: 'POST',
        headers: {
          Authorization: token ? `Bearer ${token}` : ''
        },
        body: formData
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || 'Gagal upload bukti');
      updatePaymentInList(data.data);
    } catch (err) {
      console.error(err);
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'Diverifikasi':
      case 'DP Terverifikasi':
      case 'Lunas':
        return 'bg-green-100 text-green-800';
      case 'Ditolak':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };
    {
      id: 'PAY-002',
      orderId: 'ORD-002',
      customerName: 'Siti Rahayu',
      paymentMethod: 'COD',
      dpAmount: 'Rp 5.000.000',
      amount: 'Rp 15.000.000',
      uploadDate: '18 Mei 2026, 10:20',
      status: 'Menunggu Upload DP',
      dpImageUrl: '',
      receiptImageUrl: ''
    },
    {
      id: 'PAY-003',
      orderId: 'ORD-003',
      customerName: 'Ahmad Hidayat',
      paymentMethod: 'COD',
      dpAmount: 'Rp 2.000.000',
      amount: 'Rp 6.375.000',
      uploadDate: '17 Mei 2026, 16:45',
      status: 'DP Terverifikasi',
      dpImageUrl: 'https://images.unsplash.com/photo-1633158829585-23ba8f7c8caf?w=400&h=300&fit=crop',
      receiptImageUrl: ''
    }
  ]);

  const [selectedPayment, setSelectedPayment] = useState<any>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  const handleViewDetail = (payment: any) => {
    setSelectedPayment(payment);
    setDetailModalOpen(true);
  };

  const handleDownload = (payment: any, type: 'transfer' | 'dp' | 'receipt') => {
    let imageUrl = '';
    let filename = '';

    if (type === 'transfer') {
      imageUrl = payment.imageUrl;
      filename = `bukti-transfer-${payment.id}.jpg`;
    } else if (type === 'dp') {
      imageUrl = payment.dpImageUrl;
      filename = `bukti-dp-${payment.id}.jpg`;
    } else {
      imageUrl = payment.receiptImageUrl;
      filename = `nota-${payment.id}.jpg`;
    }

    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleVerify = (paymentId: string) => {
    setPaymentList(paymentList.map(payment =>
      payment.id === paymentId
        ? { ...payment, status: 'Diverifikasi' }
        : payment
    ));
  };

  const handleReject = (paymentId: string) => {
    setPaymentList(paymentList.map(payment =>
      payment.id === paymentId
        ? { ...payment, status: 'Ditolak' }
        : payment
    ));
  };

  const handleUploadDP = (paymentId: string, file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      setPaymentList(paymentList.map(payment =>
        payment.id === paymentId
          ? { ...payment, dpImageUrl: reader.result as string, status: 'Menunggu Verifikasi DP' }
          : payment
      ));
    };
    reader.readAsDataURL(file);
  };

  const handleUploadReceipt = (paymentId: string, file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      setPaymentList(paymentList.map(payment =>
        payment.id === paymentId
          ? { ...payment, receiptImageUrl: reader.result as string, status: 'Menunggu Verifikasi Nota' }
          : payment
      ));
    };
    reader.readAsDataURL(file);
  };

  const handleVerifyDP = (paymentId: string) => {
    setPaymentList(paymentList.map(payment =>
      payment.id === paymentId
        ? { ...payment, status: 'DP Terverifikasi' }
        : payment
    ));
  };

  const handleVerifyReceipt = (paymentId: string) => {
    setPaymentList(paymentList.map(payment =>
      payment.id === paymentId
        ? { ...payment, status: 'Lunas' }
        : payment
    ));
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'Diverifikasi':
        return 'bg-green-100 text-green-800';
      case 'Ditolak':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100">
        <h3 className="text-xl font-semibold text-gray-900">Verifikasi Bukti Pembayaran</h3>
      </div>
      <div className="p-6 space-y-4">
        {paymentList.map((payment) => (
          <div key={payment.id} className="border border-gray-200 rounded-lg p-4 hover:border-[#2D5F3F]/30 transition-colors">
            {payment.paymentMethod === 'COD' ? (
              // COD Payment Layout
              <div className="space-y-4">
                {/* Header Info */}
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-gray-900">{payment.id}</span>
                      <span className="text-sm text-gray-500">({payment.orderId})</span>
                      <span className="px-2 py-0.5 bg-orange-100 text-orange-800 text-xs font-medium rounded">COD</span>
                    </div>
                    <p className="text-sm text-gray-600">{payment.customerName}</p>
                  </div>
                  <span className={`inline-flex px-3 py-1 text-xs font-medium rounded-full ${getStatusStyle(payment.status)}`}>
                    {payment.status}
                  </span>
                </div>

                {/* DP Section */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-start gap-4">
                    {payment.dpImageUrl ? (
                      <div className="w-32 h-24 flex-shrink-0 bg-white rounded-lg overflow-hidden border border-blue-300">
                        <ImageWithFallback
                          src={payment.dpImageUrl}
                          alt={`Bukti DP ${payment.id}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="w-32 h-24 flex-shrink-0 bg-white rounded-lg border-2 border-dashed border-blue-300 flex items-center justify-center">
                        <Upload className="w-6 h-6 text-blue-400" />
                      </div>
                    )}
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <p className="text-sm font-semibold text-gray-900">Down Payment (DP)</p>
                          <p className="text-lg font-bold text-blue-600">{payment.dpAmount}</p>
                        </div>
                      </div>
                      <div className="flex gap-2 mt-3">
                        {!payment.dpImageUrl ? (
                          <label className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer transition-colors">
                            <Upload className="w-4 h-4" />
                            Upload Bukti DP
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) handleUploadDP(payment.id, file);
                              }}
                              className="hidden"
                            />
                          </label>
                        ) : (
                          <>
                            <button
                              onClick={() => handleDownload(payment, 'dp')}
                              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 border border-gray-300 rounded-lg transition-colors"
                            >
                              <Download className="w-4 h-4" />
                              Unduh
                            </button>
                            {payment.status === 'Menunggu Verifikasi DP' && (
                              <button
                                onClick={() => handleVerifyDP(payment.id)}
                                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-lg transition-colors"
                              >
                                <Check className="w-4 h-4" />
                                Verifikasi DP
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Receipt Section - Only show if DP is verified */}
                {payment.status === 'DP Terverifikasi' || payment.status === 'Menunggu Verifikasi Nota' || payment.status === 'Lunas' ? (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-start gap-4">
                      {payment.receiptImageUrl ? (
                        <div className="w-32 h-24 flex-shrink-0 bg-white rounded-lg overflow-hidden border border-green-300">
                          <ImageWithFallback
                            src={payment.receiptImageUrl}
                            alt={`Nota ${payment.id}`}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ) : (
                        <div className="w-32 h-24 flex-shrink-0 bg-white rounded-lg border-2 border-dashed border-green-300 flex items-center justify-center">
                          <Upload className="w-6 h-6 text-green-400" />
                        </div>
                      )}
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <div>
                            <p className="text-sm font-semibold text-gray-900">Pelunasan & Nota</p>
                            <p className="text-lg font-bold text-green-600">{payment.amount}</p>
                            <p className="text-xs text-gray-500 mt-1">Total Keseluruhan</p>
                          </div>
                        </div>
                        <div className="flex gap-2 mt-3">
                          {!payment.receiptImageUrl ? (
                            <label className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-lg cursor-pointer transition-colors">
                              <Upload className="w-4 h-4" />
                              Upload Nota
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) handleUploadReceipt(payment.id, file);
                                }}
                                className="hidden"
                              />
                            </label>
                          ) : (
                            <>
                              <button
                                onClick={() => handleDownload(payment, 'receipt')}
                                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 border border-gray-300 rounded-lg transition-colors"
                              >
                                <Download className="w-4 h-4" />
                                Unduh
                              </button>
                              {payment.status === 'Menunggu Verifikasi Nota' && (
                                <button
                                  onClick={() => handleVerifyReceipt(payment.id)}
                                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-lg transition-colors"
                                >
                                  <Check className="w-4 h-4" />
                                  Verifikasi Nota
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
            ) : (
              // Regular Transfer Payment Layout
              <div className="flex gap-4">
                {/* Payment Proof Image */}
                <div className="w-40 h-32 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden">
                  <ImageWithFallback
                    src={payment.imageUrl}
                    alt={`Bukti pembayaran ${payment.id}`}
                    className="w-full h-full object-cover"
                  />
                </div>

              {/* Payment Details */}
              <div className="flex-1">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-gray-900">{payment.id}</span>
                      <span className="text-sm text-gray-500">({payment.orderId})</span>
                      <span className="px-2 py-0.5 bg-blue-100 text-blue-800 text-xs font-medium rounded">Transfer Bank</span>
                    </div>
                    <p className="text-sm text-gray-600">{payment.customerName}</p>
                  </div>
                  <span className={`inline-flex px-3 py-1 text-xs font-medium rounded-full ${getStatusStyle(payment.status)}`}>
                    {payment.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Jumlah Pembayaran</p>
                    <p className="font-semibold text-gray-900">{payment.amount}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Tanggal Upload</p>
                    <p className="text-sm text-gray-700">{payment.uploadDate}</p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleViewDetail(payment)}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                  >
                    <Eye className="w-4 h-4" />
                    Lihat Detail
                  </button>
                  <button
                    onClick={() => handleDownload(payment, 'transfer')}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    Unduh
                  </button>
                  {payment.status === 'Menunggu Verifikasi' && (
                    <>
                      <button
                        onClick={() => handleVerify(payment.id)}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#2D5F3F] hover:bg-[#234A32] rounded-lg transition-colors"
                      >
                        <Check className="w-4 h-4" />
                        Verifikasi
                      </button>
                      <button
                        onClick={() => handleReject(payment.id)}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
                      >
                        <X className="w-4 h-4" />
                        Tolak
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
            )}
          </div>
        ))}
      </div>

      {/* Payment Detail Modal */}
      {selectedPayment && (
        <PaymentDetailModal
          isOpen={detailModalOpen}
          onClose={() => setDetailModalOpen(false)}
          payment={selectedPayment}
          onVerify={() => handleVerify(selectedPayment.id)}
          onReject={() => handleReject(selectedPayment.id)}
        />
      )}
    </div>
  );
}
