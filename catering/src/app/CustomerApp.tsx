import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router';
import { Package, ShoppingCart, MessageSquare, Send, Upload } from 'lucide-react';
import { DashboardHeader } from './components/layout/DashboardHeader';
import { TabNav } from './components/layout/TabNav';
import {
  API_URL,
  formatCurrency,
  resolveAssetUrl,
  toDisplayPackage,
  type PackageDisplay,
  type PackageRecord,
} from '../lib/api';
import {
  clearCustomerSession,
  customerFetch,
  customerUploadPayment,
  getCustomerUser,
  type CustomerUser,
} from '../lib/customerApi';
import { OrderPackageModal } from './components/OrderPackageModal';
import { OrderStatusTimeline } from './components/orders/OrderStatusTimeline';

type OrderItem = {
  id: string;
  orderId: string;
  eventDate: string;
  portions: number;
  address: string;
  paymentMethod: string;
  totalAmount: number;
  status: string;
  package: { title: string };
  payments?: Array<{
    id: string;
    paymentId: string;
    status: string;
    paymentMethod: string;
    imageUrl?: string | null;
    dpImageUrl?: string | null;
    receiptImageUrl?: string | null;
  }>;
};

type ChatMessage = {
  id: string;
  sender: string;
  message: string;
  createdAt: string;
};

export default function CustomerApp() {
  const navigate = useNavigate();
  const [user] = useState<CustomerUser | null>(() => getCustomerUser());
  const [activeTab, setActiveTab] = useState<'packages' | 'orders' | 'chat'>('packages');
  const [packages, setPackages] = useState<PackageDisplay[]>([]);
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [orderPkg, setOrderPkg] = useState<PackageRecord | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchPackages = useCallback(async () => {
    const res = await fetch(`${API_URL}/packages`);
    const data = await res.json();
    setPackages((data.data || []).map(toDisplayPackage));
  }, []);

  const fetchOrders = useCallback(async () => {
    const data = await customerFetch('/orders');
    setOrders(data.data || []);
  }, []);

  const fetchMessages = useCallback(async () => {
    const data = await customerFetch('/messages');
    setMessages(data.data || []);
  }, []);

  useEffect(() => {
    fetchPackages().catch(console.error);
  }, [fetchPackages]);

  useEffect(() => {
    if (activeTab === 'orders') fetchOrders().catch(console.error);
    if (activeTab === 'chat') fetchMessages().catch(console.error);
  }, [activeTab, fetchOrders, fetchMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleLogout = () => {
    clearCustomerSession();
    navigate('/pelanggan/login', { replace: true });
  };

  const handleUploadProof = async (
    paymentId: string,
    file: File,
    type: 'transfer' | 'dp' | 'receipt'
  ) => {
    try {
      await customerUploadPayment(paymentId, file, type);
      await fetchOrders();
      alert('Bukti pembayaran berhasil diupload');
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Gagal upload');
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    try {
      await customerFetch('/messages', {
        method: 'POST',
        body: JSON.stringify({ message: newMessage }),
      });
      setNewMessage('');
      await fetchMessages();
    } catch (err) {
      console.error(err);
    }
  };

  const customerTabs = [
    { id: 'packages', label: 'Paket', icon: Package },
    { id: 'orders', label: 'Pesanan', icon: ShoppingCart },
    { id: 'chat', label: 'Chat', icon: MessageSquare },
  ];

  return (
    <div className="min-h-screen bg-stone-100">
      <DashboardHeader
        portal="customer"
        userName={user?.name || 'Pelanggan'}
        onLogout={handleLogout}
        onNotificationNavigate={(tab) => setActiveTab(tab as typeof activeTab)}
      />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="mb-6 p-1 bg-stone-200/60 rounded-xl">
          <TabNav
            tabs={customerTabs}
            activeTab={activeTab}
            onChange={(id) => setActiveTab(id as typeof activeTab)}
            accent="customer"
          />
        </div>

        {activeTab === 'packages' && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {packages.length === 0 && (
              <p className="text-sm text-stone-600 col-span-full py-8 text-center bg-white rounded-xl border border-stone-200">
                Belum ada paket tersedia.
              </p>
            )}
            {packages.map((pkg) => (
              <div key={pkg.id} className="bg-white rounded-xl border border-stone-200 overflow-hidden">
                <img
                  src={resolveAssetUrl(pkg.image)}
                  alt={pkg.title}
                  className="w-full h-40 object-cover bg-stone-100"
                />
                <div className="p-5">
                  <h3 className="font-semibold text-stone-900 mb-1 line-clamp-1">{pkg.title}</h3>
                  <p className="text-sm text-stone-600 mb-3 line-clamp-2">{pkg.description}</p>
                  <p className="font-bold text-stone-900 mb-1">
                    {pkg.price}{' '}
                    <span className="text-sm font-normal text-stone-500">{pkg.perPerson}</span>
                  </p>
                  <p className="text-xs text-stone-500 mb-4">Stok: {pkg.stock}</p>
                  <button
                    type="button"
                    disabled={pkg.stock < 1}
                    onClick={() => setOrderPkg(pkg)}
                    className="w-full text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg disabled:opacity-50 transition-colors"
                  >
                    Pesan sekarang
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="space-y-4">
            <p className="text-sm text-stone-600 px-1">
              Lacak status pemesanan sesuai alur BPMN: konfirmasi admin, tim dapur, dan pengiriman.
            </p>
            {orders.length === 0 ? (
              <p className="text-sm text-stone-600 bg-white rounded-xl p-8 border border-stone-200 text-center">
                Belum ada pesanan.
              </p>
            ) : (
              orders.map((order) => (
                <div key={order.id} className="bg-white rounded-xl border border-stone-200 p-5 sm:p-6">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-semibold">{order.orderId}</p>
                      <p className="text-sm text-gray-600">{order.package?.title}</p>
                    </div>
                    <span className="text-xs font-medium px-2.5 py-1 bg-amber-50 text-amber-800 border border-amber-100 rounded-full shrink-0">
                      {order.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">
                    {order.portions} porsi · {new Date(order.eventDate).toLocaleDateString('id-ID')}
                  </p>
                  <p className="text-sm text-gray-600 truncate">{order.address}</p>
                  <p className="font-semibold mt-2">{formatCurrency(order.totalAmount)}</p>

                  <OrderStatusTimeline status={order.status} compact />

                  {order.payments?.map((pay) => (
                    <div key={pay.id} className="mt-4 pt-4 border-t border-gray-100">
                      <p className="text-sm font-medium text-gray-800 mb-2">
                        Pembayaran {pay.paymentId} — {pay.status}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {(pay.status === 'Menunggu Upload' ||
                          pay.status === 'Menunggu Verifikasi') && (
                          <label className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-lg cursor-pointer transition-colors">
                            <Upload className="w-4 h-4" />
                            Upload Bukti Transfer
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) handleUploadProof(pay.id, f, 'transfer');
                              }}
                            />
                          </label>
                        )}
                        {(pay.status === 'Menunggu Upload DP' ||
                          pay.status === 'Menunggu Verifikasi DP') && (
                          <label className="inline-flex items-center gap-2 px-3 py-2 text-sm bg-blue-600 text-white rounded-lg cursor-pointer">
                            <Upload className="w-4 h-4" />
                            Upload Bukti DP
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) handleUploadProof(pay.id, f, 'dp');
                              }}
                            />
                          </label>
                        )}
                        {(pay.status === 'DP Terverifikasi' ||
                          pay.status === 'Menunggu Verifikasi Nota') && (
                          <label className="inline-flex items-center gap-2 px-3 py-2 text-sm bg-green-600 text-white rounded-lg cursor-pointer">
                            <Upload className="w-4 h-4" />
                            Upload Nota
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) handleUploadProof(pay.id, f, 'receipt');
                              }}
                            />
                          </label>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'chat' && (
          <div className="bg-white rounded-xl border border-stone-200 flex flex-col h-[min(500px,70vh)]">
            <div className="px-4 py-3 border-b border-stone-100">
              <p className="text-sm font-medium text-stone-800">Chat dengan admin</p>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.length === 0 && (
                <p className="text-center text-stone-500 text-sm py-8">
                  Belum ada pesan. Mulai percakapan dengan admin.
                </p>
              )}
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.sender === 'customer' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] px-3.5 py-2 rounded-2xl text-sm leading-relaxed ${
                      msg.sender === 'customer'
                        ? 'bg-blue-600 text-white rounded-br-md'
                        : 'bg-stone-100 text-stone-900 rounded-bl-md'
                    }`}
                  >
                    {msg.message}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
            <form onSubmit={handleSendMessage} className="p-3 sm:p-4 border-t border-stone-100 flex gap-2">
              <input
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Tulis pesan..."
                className="flex-1 px-3 py-2.5 text-sm border border-stone-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:outline-none"
              />
              <button
                type="submit"
                className="px-3.5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                aria-label="Kirim pesan"
              >
                <Send className="w-5 h-5" />
              </button>
            </form>
          </div>
        )}
      </main>

      {orderPkg && (
        <OrderPackageModal
          isOpen={!!orderPkg}
          onClose={() => setOrderPkg(null)}
          pkg={orderPkg}
          onOrdered={() => {
            fetchPackages();
            if (activeTab === 'orders') fetchOrders();
          }}
        />
      )}
    </div>
  );
}
