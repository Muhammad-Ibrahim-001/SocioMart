// app/pages/ResidentDashboard.tsx
import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { Search, Star, ArrowRight, LogOut, ShoppingCart } from 'lucide-react';
import { Footer } from '../components/Footer';
import { Input }  from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Badge }  from '../components/ui/badge';
import { useCart } from '../context/CartContext';

const CATEGORIES = ['All', 'Groceries', 'Bakery', 'Pharmacy', 'Dairy', 'General Store', 'Stationery', 'Fruits & Vegetables', 'Other'];

async function apiFetch(path: string) {
  const token = localStorage.getItem('token');
  const res   = await fetch(`http://localhost:5000/api/resident${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
}

export function ResidentDashboard() {
  const { totalItems } = useCart();
  const [shops,            setShops]            = useState<any[]>([]);
  const [searchQuery,      setSearchQuery]      = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading,          setLoading]          = useState(true);

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    apiFetch('/shops').then(data => {
      if (data.success) setShops(data.shops);
      setLoading(false);
    });
  }, []);

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('cart');
    window.location.href = '/login';
  }

  const filteredShops = shops.filter(shop => {
    const matchesSearch   = shop.shop_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            shop.shop_category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || shop.shop_category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <span className="text-xl font-semibold text-gray-900">🏪 SocioMart</span>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600 hidden md:block">Hi, {user.full_name || 'Resident'}</span>
              <Link to="/order-tracking" className="text-sm text-teal-600 hover:text-teal-700">My Orders</Link>
              <Link to="/cart" className="relative">
                <Button variant="outline" size="sm" className="flex items-center gap-2">
                  <ShoppingCart className="w-4 h-4" />
                  Cart
                  {totalItems > 0 && (
                    <span className="absolute -top-2 -right-2 w-5 h-5 bg-teal-500 text-white text-xs rounded-full flex items-center justify-center">
                      {totalItems}
                    </span>
                  )}
                </Button>
              </Link>
              <button onClick={handleLogout} className="text-gray-500 hover:text-red-500">
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Search Section */}
      <section className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Discover Local Shops</h1>

          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              type="text"
              placeholder="Search for shops or categories..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 py-6 text-lg"
            />
          </div>

          <div className="flex items-center space-x-2 mt-6 overflow-x-auto pb-2">
            {CATEGORIES.map((cat) => (
              <button key={cat} onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
                  selectedCategory === cat ? 'bg-teal-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}>
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Shops Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-semibold text-gray-900">
                {filteredShops.length} {filteredShops.length === 1 ? 'Shop' : 'Shops'} Available
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredShops.map((shop) => (
                <div key={shop.vendor_id}
                  className="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow overflow-hidden border border-gray-100">
                  <div className="h-48 bg-gradient-to-br from-teal-100 to-blue-100 flex items-center justify-center">
                    <div className="text-6xl">🏪</div>
                  </div>
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="text-xl font-semibold text-gray-900">{shop.shop_name}</h3>
                      <Badge className="bg-teal-100 text-teal-700 hover:bg-teal-100">{shop.shop_category}</Badge>
                    </div>
                    <p className="text-gray-600 text-sm mb-4">{shop.description || 'Local shop in your society'}</p>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-1">
                        <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                        <span className="font-medium text-gray-900">New</span>
                      </div>
                      <span className="text-sm text-gray-500">{shop.product_count} products</span>
                    </div>
                    <Link to={`/shop/${shop.vendor_id}`}>
                      <Button className="w-full bg-teal-500 hover:bg-teal-600 text-white">
                        View Shop <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            {filteredShops.length === 0 && !loading && (
              <div className="text-center py-12">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-100 rounded-full mb-4">
                  <Search className="w-10 h-10 text-gray-400" />
                </div>
                <h3 className="text-xl font-medium text-gray-900 mb-2">No shops found</h3>
                <p className="text-gray-600">Try adjusting your search or filter criteria</p>
              </div>
            )}
          </>
        )}
      </section>

      <Footer />
    </div>
  );
}