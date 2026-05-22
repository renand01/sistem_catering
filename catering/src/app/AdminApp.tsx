import { Search, Package, ShoppingCart, MessageSquare, Receipt, Plus, Trash2 } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import { OrdersSection } from './components/OrdersSection';
import { CustomerChat } from './components/CustomerChat';
import { PaymentProof } from './components/PaymentProof';
import { EditPackageModal } from './components/EditPackageModal';
import { AddPackageModal } from './components/AddPackageModal';
import { useNavigate } from 'react-router';
import { DashboardHeader } from './components/layout/DashboardHeader';
import { TabNav } from './components/layout/TabNav';
import { API_URL, resolveAssetUrl, toDisplayPackage, type PackageDisplay } from '../lib/api';
import {
  adminFetch,
  clearAdminSession,
  getAdminUser,
  type AdminUser,
} from '../lib/adminApi';

export default function AdminApp() {
  const navigate = useNavigate();
  const [currentUser] = useState<AdminUser | null>(() => getAdminUser());
  const [activeTab, setActiveTab] = useState('packages');
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<any>(null);
  const [selectedPackageIndex, setSelectedPackageIndex] = useState<number>(0);

  const [packages, setPackages] = useState<PackageDisplay[]>([]);
  const [packagesLoading, setPackagesLoading] = useState(false);
  const [packagesError, setPackagesError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchPackages = useCallback(async () => {
    try {
      setPackagesLoading(true);
      setPackagesError(null);
      const response = await fetch(`${API_URL}/packages`);
      if (!response.ok) {
        throw new Error('Gagal memuat paket catering');
      }
      const result = await response.json();
      setPackages((result.data || []).map(toDisplayPackage));
    } catch (error) {
      console.error('Error fetching packages:', error);
      setPackagesError(
        error instanceof Error ? error.message : 'Gagal memuat paket catering'
      );
    } finally {
      setPackagesLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPackages();
  }, [fetchPackages]);

  const handleLogout = () => {
    clearAdminSession();
    setPackages([]);
    setActiveTab('packages');
    navigate('/admin/login', { replace: true });
  };

  const handleEditPackage = (pkg: any, index: number) => {
    setSelectedPackage(pkg);
    setSelectedPackageIndex(index);
    setEditModalOpen(true);
  };

  const handleSavePackage = (index: number, updatedData: PackageDisplay) => {
    const newPackages = [...packages];
    newPackages[index] = updatedData;
    setPackages(newPackages);
  };

  const handleAddPackage = (packageData: PackageDisplay) => {
    setPackages((prev) => [...prev, packageData]);
  };

  const handleDeletePackage = async (pkg: PackageDisplay) => {
    if (!window.confirm(`Hapus paket "${pkg.title}"?`)) return;
    try {
      await adminFetch(`/packages/${pkg.id}`, { method: 'DELETE' });
      setPackages((prev) => prev.filter((p) => p.id !== pkg.id));
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Gagal menghapus paket');
    }
  };

  const filteredPackages = packages.filter(
    (pkg) =>
      pkg.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pkg.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const adminTabs = [
    { id: 'packages', label: 'Paket', icon: Package },
    { id: 'orders', label: 'Pesanan', icon: ShoppingCart },
    { id: 'chat', label: 'Chat', icon: MessageSquare },
    { id: 'payment', label: 'Pembayaran', icon: Receipt },
  ];

  return (
    <div className="min-h-screen bg-stone-100">
      <DashboardHeader
        portal="admin"
        userName={currentUser?.name || currentUser?.email || 'Admin'}
        onLogout={handleLogout}
        onNotificationNavigate={setActiveTab}
      />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="mb-6 p-1 bg-stone-200/60 rounded-xl">
          <TabNav
            tabs={adminTabs}
            activeTab={activeTab}
            onChange={setActiveTab}
            accent="admin"
          />
        </div>

        {/* Tab Content */}
        {activeTab === 'packages' && (
          <>
            {/* Search and Filter Bar */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <button
                type="button"
                onClick={() => setAddModalOpen(true)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium rounded-lg transition-colors shrink-0"
              >
                <Plus className="w-4 h-4" />
                Tambah paket
              </button>
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari paket..."
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>
            </div>

            {packagesLoading && (
              <p className="text-sm text-stone-600 mb-6">Memuat paket...</p>
            )}
            {packagesError && (
              <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl text-red-700 text-sm">
                {packagesError}
                <button
                  type="button"
                  onClick={fetchPackages}
                  className="ml-3 underline font-medium"
                >
                  Coba lagi
                </button>
              </div>
            )}

            {/* Package Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {!packagesLoading && filteredPackages.length === 0 && !packagesError && (
                <p className="text-sm text-stone-600 col-span-full py-8 text-center bg-white rounded-xl border border-stone-200">
                  Tidak ada paket yang cocok.
                </p>
              )}
              {!packagesLoading && filteredPackages.map((pkg) => {
                const index = packages.findIndex((p) => p.id === pkg.id);
                return (
                <div key={pkg.id} className="bg-white rounded-xl border border-stone-200 overflow-hidden hover:shadow-sm transition-shadow">
                  {/* Package Image */}
                  <div className="w-full h-44 bg-stone-100 overflow-hidden">
                    <img
                      src={resolveAssetUrl(pkg.image)}
                      alt={pkg.title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Package Content */}
                  <div className="p-5">
                    <h3 className="text-lg font-semibold text-stone-900 mb-1.5 line-clamp-1">
                      {pkg.title}
                    </h3>
                    <p className="text-sm text-stone-600 mb-3 line-clamp-2">
                      {pkg.description}
                    </p>

                    <div className="mb-3 pb-3 border-b border-stone-100">
                      <span className="text-xl font-bold text-stone-900">{pkg.price}</span>
                      <span className="text-sm text-stone-500 ml-1">{pkg.perPerson}</span>
                    </div>

                    <div className="mb-4 flex items-center justify-between text-sm">
                      <span className="text-stone-600">Stok</span>
                      <span className={`text-sm font-semibold ${
                        pkg.stock > 50 ? 'text-green-600' :
                        pkg.stock > 20 ? 'text-yellow-600' :
                        'text-red-600'
                      }`}>
                        {pkg.stock} paket
                      </span>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleEditPackage(pkg, index)}
                        className="flex-1 text-sm font-medium bg-emerald-700 hover:bg-emerald-800 text-white py-2.5 px-3 rounded-lg transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePackage(pkg)}
                        className="px-3 py-2.5 border border-red-200 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Hapus paket"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
              })}
            </div>
          </>
        )}

        {activeTab === 'orders' && <OrdersSection />}
        {activeTab === 'chat' && <CustomerChat />}
        {activeTab === 'payment' && <PaymentProof />}
      </main>

      {/* Edit Package Modal */}
      {selectedPackage && (
        <EditPackageModal
          isOpen={editModalOpen}
          onClose={() => setEditModalOpen(false)}
          packageData={selectedPackage}
          packageIndex={selectedPackageIndex}
          onSave={handleSavePackage}
        />
      )}

      {/* Add Package Modal */}
      <AddPackageModal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onAdd={handleAddPackage}
      />
    </div>
  );
}
