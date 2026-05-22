import { Calendar, User, Package, MapPin, CreditCard } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import { adminFetch } from '../../lib/adminApi';
import { formatCurrency } from '../../lib/api';
import { ORDER_STATUSES } from '../../lib/orderWorkflow';
import { AdminOrderWorkflow } from './orders/AdminOrderWorkflow';

interface OrderItem {
  id: string;
  orderId: string;
  package: { title: string };
  customer: { name: string };
  eventDate: string;
  portions: number;
  address: string;
  paymentMethod: string;
  dpAmount?: number | null;
  status: string;
  totalAmount: number;
}

export function OrdersSection() {
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminFetch('/orders');
      setOrders(data.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat pesanan');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleStatusChange = async (orderId: string, status: string) => {
    setUpdatingId(orderId);
    try {
      await adminFetch(`/orders/${orderId}`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status } : o))
      );
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Gagal update status');
    } finally {
      setUpdatingId(null);
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const pendingCount = orders.filter((o) => o.status === 'Menunggu Konfirmasi').length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <div>
          <h3 className="text-xl font-semibold text-gray-900">Daftar Pesanan</h3>
          <p className="text-sm text-stone-500 mt-0.5">
            Alur BPMN: Terima notif → Verifikasi → Konfirmasi → Dapur → Pengiriman
          </p>
        </div>
        <div className="flex items-center gap-3">
          {pendingCount > 0 && (
            <span className="text-xs font-medium px-2.5 py-1 bg-amber-100 text-amber-800 rounded-full">
              {pendingCount} menunggu verifikasi
            </span>
          )}
          <button
            type="button"
            onClick={fetchOrders}
            className="text-sm text-[#2D5F3F] hover:underline"
          >
            Refresh
          </button>
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-gray-500 py-10 text-center bg-white rounded-xl border">
          Memuat data pesanan...
        </p>
      ) : error ? (
        <p className="text-sm text-red-600 py-10 text-center bg-white rounded-xl border">{error}</p>
      ) : orders.length === 0 ? (
        <p className="text-sm text-gray-500 py-10 text-center bg-white rounded-xl border">
          Tidak ada pesanan saat ini.
        </p>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <div
              key={order.id}
              className={`bg-white rounded-xl border overflow-hidden ${
                order.status === 'Menunggu Konfirmasi'
                  ? 'border-amber-200 ring-1 ring-amber-100'
                  : 'border-gray-100'
              }`}
            >
              <div className="p-4 sm:p-5">
                <div className="flex flex-wrap justify-between gap-3 mb-3">
                  <div>
                    <p className="font-semibold text-gray-900">{order.orderId}</p>
                    <p className="text-sm text-gray-600 flex items-center gap-1 mt-0.5">
                      <User className="w-3.5 h-3.5" />
                      {order.customer?.name}
                      <span className="text-stone-300">·</span>
                      <Package className="w-3.5 h-3.5" />
                      {order.package?.title}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-medium px-2.5 py-1 rounded-full h-fit ${
                      order.status === 'Menunggu Konfirmasi'
                        ? 'bg-amber-50 text-amber-800 border border-amber-100'
                        : order.status === 'Selesai'
                          ? 'bg-emerald-50 text-emerald-800'
                          : order.status === 'Dibatalkan'
                            ? 'bg-red-50 text-red-800'
                            : 'bg-stone-100 text-stone-700'
                    }`}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2 text-sm text-gray-600">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-gray-400" />
                    {formatDate(order.eventDate)}
                  </span>
                  <span>{order.portions} porsi</span>
                  <span className="flex items-center gap-1">
                    <CreditCard className="w-3.5 h-3.5 text-gray-400" />
                    {order.paymentMethod}
                  </span>
                  <span className="font-semibold text-gray-900">
                    {formatCurrency(order.totalAmount)}
                  </span>
                </div>
                <p className="text-sm text-gray-500 mt-2 flex items-start gap-1 line-clamp-2">
                  <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  {order.address}
                </p>

                <AdminOrderWorkflow
                  orderId={order.id}
                  orderCode={order.orderId}
                  currentStatus={order.status}
                  onUpdated={(status) =>
                    setOrders((prev) =>
                      prev.map((o) => (o.id === order.id ? { ...o, status } : o))
                    )
                  }
                />

                <button
                  type="button"
                  onClick={() =>
                    setExpandedId(expandedId === order.id ? null : order.id)
                  }
                  className="mt-2 text-xs text-stone-500 hover:text-stone-800"
                >
                  {expandedId === order.id ? 'Sembunyikan' : 'Status manual / lanjutan'}
                </button>

                {expandedId === order.id && (
                  <div className="mt-2 flex items-center gap-2">
                    <label className="text-xs text-stone-500">Status manual:</label>
                    <select
                      value={order.status}
                      disabled={updatingId === order.id}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 bg-white"
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
