// app/pages/ShopPage.tsx
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router';
import { Star, ShoppingCart, ArrowLeft, Filter } from 'lucide-react';
import { Footer }  from '../components/Footer';
import { Button }  from '../components/ui/button';
import { Badge }   from '../components/ui/badge';
import { useCart } from '../context/CartContext';

async function apiFetch(path: string) {
  const token = localStorage.getItem('token');
  const res   = await fetch(`http://localhost:5000/api/resident${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
}

export function ShopPage() {
  const { shopId } = useParams();
  const { items, addItem, updateQty, totalItems } = useCart();

  const [shop,             setShop]             = useState<any>(null);
  const [products,         setProducts]         = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading,          setLoading]          = useState(true);
  const [error,            setError]            = useState('');

  useEffect(() => {
    apiFetch(`/shops/${shopId}`).then(data => {
      if (data.success) {
        setShop(data.shop);
        setProducts(data.products);
      } else {
        setError(data.message);
      }
      setLoading(false);
    });
  }, [shopId]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (error || !shop) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <p className="text-gray-600 mb-4">Shop not found.</p>
        <Link to="/dashboard"><Button>Back to Shops</Button></Link>
      </div>
    </div>
  );

  const categories      = ['All', ...new Set(products.map(p => p.category))];
  const filteredProducts = selectedCategory === 'All'
    ? products
    : products.filter(p => p.category === selectedCategory);

  function getQtyInCart(product_id: number) {
    return items.find(i => i.product_id === product_id)?.quantity || 0;
  }

  function handleAdd(product: any) {
    addItem({
      product_id: product.product_id,
      name:       product.name,
      price:      product.price,
      vendor_id:  parseInt(shopId!),
      shop_name:  shop.shop_name,
    });
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <span className="text-xl font-semibold text-gray-900">🏪 SocioMart</span>
            <Link to="/cart" className="relative">
              <Button variant="outline" size="sm" className="flex items-center gap-2">
                <ShoppingCart className="w-4 h-4" /> Cart
                {totalItems > 0 && (
                  <span className="absolute -top-2 -right-2 w-5 h-5 bg-teal-500 text-white text-xs rounded-full flex items-center justify-center">
                    {totalItems}
                  </span>
                )}
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Shop Banner */}
      <section className="bg-gradient-to-r from-teal-500 to-blue-500 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <Link to="/dashboard" className="inline-flex items-center text-white hover:text-teal-100 mb-6">
            <ArrowLeft className="w-5 h-5 mr-2" /> Back to Shops
          </Link>
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-4xl font-bold mb-3">{shop.shop_name}</h1>
              <p className="text-teal-50 text-lg mb-4">{shop.description || 'Local society shop'}</p>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-1">
                  <Star className="w-5 h-5 text-yellow-300 fill-yellow-300" />
                  <span className="font-medium">New</span>
                </div>
                <Badge className="bg-white text-teal-600">{shop.shop_category}</Badge>
              </div>
            </div>
            <div className="text-6xl">🏪</div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Category Sidebar */}
          <aside className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-md p-6 sticky top-24">
              <div className="flex items-center space-x-2 mb-4">
                <Filter className="w-5 h-5 text-gray-600" />
                <h2 className="text-lg font-semibold text-gray-900">Categories</h2>
              </div>
              <div className="space-y-2">
                {categories.map((cat) => (
                  <button key={cat} onClick={() => setSelectedCategory(cat)}
                    className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${
                      selectedCategory === cat ? 'bg-teal-500 text-white' : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                    }`}>
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Products Grid */}
          <main className="lg:col-span-3">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">{filteredProducts.length} Products</h2>

            {filteredProducts.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-xl shadow-md">
                <p className="text-gray-500">No products in this category.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((product) => {
                  const qtyInCart = getQtyInCart(product.product_id);
                  return (
                    <div key={product.product_id}
                      className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow overflow-hidden border border-gray-100">
                      <div className="h-48 bg-gradient-to-br from-green-100 to-teal-100 flex items-center justify-center relative">
                        <div className="text-6xl">🥬</div>
                        {!product.in_stock && (
                          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                            <Badge className="bg-red-500 text-white">Out of Stock</Badge>
                          </div>
                        )}
                      </div>
                      <div className="p-4">
                        <h3 className="font-semibold text-gray-900 mb-1">{product.name}</h3>
                        <p className="text-sm text-gray-500 mb-3">{product.category}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-2xl font-bold text-teal-600">₹{product.price}</span>
                          {qtyInCart > 0 ? (
                            <div className="flex items-center space-x-2">
                              <Button size="sm" variant="outline" className="w-8 h-8 p-0"
                                onClick={() => updateQty(product.product_id, qtyInCart - 1)}>
                                -
                              </Button>
                              <span className="font-medium w-8 text-center">{qtyInCart}</span>
                              <Button size="sm" className="w-8 h-8 p-0 bg-teal-500 hover:bg-teal-600"
                                onClick={() => handleAdd(product)}>
                                +
                              </Button>
                            </div>
                          ) : (
                            <Button size="sm" className="bg-teal-500 hover:bg-teal-600 text-white"
                              onClick={() => handleAdd(product)} disabled={!product.in_stock}>
                              <ShoppingCart className="w-4 h-4 mr-1" /> Add
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </main>
        </div>
      </div>

      <Footer />
    </div>
  );
}