import { Search, ChevronDown, LogOut, User, Package, ShoppingCart, MessageSquare, Receipt, Plus } from 'lucide-react';
import { useState } from 'react';
import { OrdersSection } from './components/OrdersSection';
import { CustomerChat } from './components/CustomerChat';
import { PaymentProof } from './components/PaymentProof';
import { EditPackageModal } from './components/EditPackageModal';
import { AddPackageModal } from './components/AddPackageModal';
import { LoginPage } from './components/LoginPage';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState('');
  const [activeTab, setActiveTab] = useState('packages');
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<any>(null);
  const [selectedPackageIndex, setSelectedPackageIndex] = useState<number>(0);

  const [packages, setPackages] = useState([
    {
      title: 'Paket Premium',
      description: 'Menu lengkap untuk acara formal dengan hidangan premium pilihan',
      price: 'Rp 250.000',
      perPerson: 'per orang',
      stock: 75,
      image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&h=600&fit=crop'
    },
    {
      title: 'Paket Reguler',
      description: 'Menu standar dengan variasi hidangan yang menarik dan lezat',
      price: 'Rp 150.000',
      perPerson: 'per orang',
      stock: 42,
      image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&h=600&fit=crop'
    },
    {
      title: 'Paket Ekonomis',
      description: 'Menu hemat dengan kualitas terjaga untuk berbagai acara',
      price: 'Rp 85.000',
      perPerson: 'per orang',
      stock: 15,
      image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=800&h=600&fit=crop'
    }
  ]);

  const handleLogin = (email: string, password: string) => {
    setIsLoggedIn(true);
    setCurrentUser('John Doe');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentUser('');
    setActiveTab('packages');
  };

  const handleEditPackage = (pkg: any, index: number) => {
    setSelectedPackage(pkg);
    setSelectedPackageIndex(index);
    setEditModalOpen(true);
  };

  const handleSavePackage = (index: number, updatedData: any) => {
    const newPackages = [...packages];
    newPackages[index] = updatedData;
    setPackages(newPackages);
  };

  const handleAddPackage = (packageData: any) => {
    setPackages([...packages, packageData]);
  };

  // Show login page if not logged in
  if (!isLoggedIn) {
    return <LoginPage onLogin={handleLogin} />;
  }
  return (
    <div className="min-h-screen bg-[#F5F3F0]">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-8 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-semibold text-gray-900">CaterCase</h1>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-gray-50 rounded-lg">
              <User className="w-5 h-5 text-gray-600" />
              <span className="text-sm font-medium text-gray-700">{currentUser}</span>
              <ChevronDown className="w-4 h-4 text-gray-500" />
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Keluar
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-8 py-8">
        {/* Navigation Tabs */}
        <div className="flex gap-2 mb-8 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('packages')}
            className={`flex items-center gap-2 px-6 py-3 font-medium border-b-2 transition-colors ${
              activeTab === 'packages'
                ? 'border-[#2D5F3F] text-[#2D5F3F]'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            <Package className="w-5 h-5" />
            Paket Catering
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`flex items-center gap-2 px-6 py-3 font-medium border-b-2 transition-colors ${
              activeTab === 'orders'
                ? 'border-[#2D5F3F] text-[#2D5F3F]'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            <ShoppingCart className="w-5 h-5" />
            Pesanan
          </button>
          <button
            onClick={() => setActiveTab('chat')}
            className={`flex items-center gap-2 px-6 py-3 font-medium border-b-2 transition-colors ${
              activeTab === 'chat'
                ? 'border-[#2D5F3F] text-[#2D5F3F]'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            <MessageSquare className="w-5 h-5" />
            Chat Pelanggan
          </button>
          <button
            onClick={() => setActiveTab('payment')}
            className={`flex items-center gap-2 px-6 py-3 font-medium border-b-2 transition-colors ${
              activeTab === 'payment'
                ? 'border-[#2D5F3F] text-[#2D5F3F]'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            <Receipt className="w-5 h-5" />
            Bukti Pembayaran
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'packages' && (
          <>
            {/* Search and Filter Bar */}
            <div className="flex gap-4 mb-8">
              <button
                onClick={() => setAddModalOpen(true)}
                className="flex items-center gap-2 px-6 py-3 bg-[#2D5F3F] hover:bg-[#234A32] text-white font-medium rounded-lg transition-colors"
              >
                <Plus className="w-5 h-5" />
                Tambah Paket Baru
              </button>
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Cari paket catering..."
                  className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2D5F3F] focus:border-transparent"
                />
              </div>
              <button className="flex items-center gap-2 px-6 py-3 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                <span className="text-sm font-medium text-gray-700">Filter</span>
                <ChevronDown className="w-4 h-4 text-gray-500" />
              </button>
            </div>

            {/* Package Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {packages.map((pkg, index) => (
                <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
                  {/* Package Image */}
                  <div className="w-full h-48 bg-gray-100 overflow-hidden">
                    <img
                      src={pkg.image}
                      alt={pkg.title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Package Content */}
                  <div className="p-6">

                    {/* Content */}
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      {pkg.title}
                    </h3>
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                      {pkg.description}
                    </p>

                    {/* Price */}
                    <div className="mb-3 pb-3 border-b border-gray-100">
                      <span className="text-2xl font-bold text-gray-900">{pkg.price}</span>
                      <span className="text-sm text-gray-500 ml-2">{pkg.perPerson}</span>
                    </div>

                    {/* Stock Information */}
                    <div className="mb-4 flex items-center justify-between">
                      <span className="text-sm text-gray-600">Stok Tersedia:</span>
                      <span className={`text-sm font-semibold ${
                        pkg.stock > 50 ? 'text-green-600' :
                        pkg.stock > 20 ? 'text-yellow-600' :
                        'text-red-600'
                      }`}>
                        {pkg.stock} paket
                      </span>
                    </div>

                    {/* Action Button */}
                    <button
                      onClick={() => handleEditPackage(pkg, index)}
                      className="w-full bg-[#2D5F3F] hover:bg-[#234A32] text-white font-medium py-3 px-4 rounded-lg transition-colors"
                    >
                      Edit Paket
                    </button>
                  </div>
                </div>
              ))}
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