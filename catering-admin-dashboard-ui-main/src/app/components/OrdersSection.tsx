import { Calendar, User, Package, MapPin, CreditCard } from 'lucide-react';

export function OrdersSection() {
  const orders = [
    {
      id: 'ORD-001',
      customerName: 'Budi Santoso',
      package: 'Paket Premium',
      date: '25 Mei 2026',
      portions: 150,
      address: 'Jl. Sudirman No. 123, Jakarta Selatan',
      paymentMethod: 'Transfer Bank',
      status: 'Dikonfirmasi',
      total: 'Rp 37.500.000'
    },
    {
      id: 'ORD-002',
      customerName: 'Siti Rahayu',
      package: 'Paket Reguler',
      date: '28 Mei 2026',
      portions: 100,
      address: 'Jl. Thamrin No. 45, Jakarta Pusat',
      paymentMethod: 'COD',
      dpAmount: 'Rp 5.000.000',
      status: 'Menunggu DP',
      total: 'Rp 15.000.000'
    },
    {
      id: 'ORD-003',
      customerName: 'Ahmad Hidayat',
      package: 'Paket Ekonomis',
      date: '30 Mei 2026',
      portions: 75,
      address: 'Jl. Gatot Subroto No. 67, Jakarta Selatan',
      paymentMethod: 'COD',
      dpAmount: 'Rp 2.000.000',
      status: 'DP Terbayar',
      total: 'Rp 6.375.000'
    }
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100">
        <h3 className="text-xl font-semibold text-gray-900">Daftar Pesanan</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                ID Pesanan
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Pelanggan
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Paket
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Tanggal Acara
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Jumlah Porsi
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Alamat
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Metode Pembayaran
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Total
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {orders.map((order) => (
              <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="font-medium text-gray-900">{order.id}</span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-900">{order.customerName}</span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <Package className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-700">{order.package}</span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-700">{order.date}</span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="text-sm font-semibold text-gray-900">{order.portions} porsi</span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-start gap-2 max-w-xs">
                    <MapPin className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-700 line-clamp-2">{order.address}</span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-start gap-2">
                    <CreditCard className="w-4 h-4 text-gray-400 mt-0.5" />
                    <div>
                      <span className="text-sm font-medium text-gray-900">{order.paymentMethod}</span>
                      {order.paymentMethod === 'COD' && order.dpAmount && (
                        <p className="text-xs text-gray-500 mt-0.5">DP: {order.dpAmount}</p>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex px-3 py-1 text-xs font-medium rounded-full ${
                    order.status === 'Dikonfirmasi'
                      ? 'bg-green-100 text-green-800'
                      : order.status === 'DP Terbayar'
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {order.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="font-semibold text-gray-900">{order.total}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
