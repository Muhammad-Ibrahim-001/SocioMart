// app/pages/VendorDashboard.tsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import {
  LayoutDashboard, Package, ShoppingBag, User,
  Edit, Trash2, Check, X, Plus, LogOut, Save, Camera, Image as ImageIcon
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Badge }  from '../components/ui/badge';

type Tab = 'dashboard' | 'products' | 'orders' | 'profile';

const STATUS_COLORS: Record<string, string> = {
  pending:   'bg-yellow-100 text-yellow-700',
  accepted:  'bg-blue-100 text-blue-700',
  preparing: 'bg-purple-100 text-purple-700',
  delivered: 'bg-green-100 text-green-700',
  rejected:  'bg-red-100 text-red-700',
};

const CATEGORIES = [
  'Groceries', 'Bakery', 'Dairy', 'Pharmacy', 'General Store',
  'Stationery', 'Fruits & Vegetables', 'Meat & Poultry',
  'Beverages', 'Snacks', 'Other',
];

// ── API helper ────────────────────────────────────────────────
async function api(path: string, options: RequestInit = {}) {
  const token = localStorage.getItem('token');
  const res   = await fetch(`http://localhost:5000/api/vendor${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...((options.headers as object) || {}),
    },
  });
  return res.json();
}

// ── Empty product form ────────────────────────────────────────
const emptyProduct = { name: '', category: '', price: '', stock: '', description: '', product_image: '' };

export function VendorDashboard() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [stats,     setStats]     = useState<any>(null);
  const [profile,   setProfile]   = useState<any>(null);
  const [products,  setProducts]  = useState<any[]>([]);
  const [orders,    setOrders]    = useState<any[]>([]);
  const [loading,   setLoading]   = useState(false);
  const [message,   setMessage]   = useState('');

  // Product form state
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct,  setEditingProduct]  = useState<any>(null);
  const [productForm,     setProductForm]     = useState(emptyProduct);

  // Profile form state
  const [profileForm,    setProfileForm]    = useState({ shop_name: '', shop_category: '', description: '', shop_image: '' });
  const [savingProfile,  setSavingProfile]  = useState(false);

  useEffect(() => {
    if (activeTab === 'dashboard') { loadStats(); loadOrders(); }
    if (activeTab === 'products')  loadProducts();
    if (activeTab === 'orders')    loadOrders();
    if (activeTab === 'profile')   loadProfile();
  }, [activeTab]);

  async function loadStats() {
    const data = await api('/stats');
    if (data.success) setStats(data.stats);
  }

  async function loadProfile() {
    const data = await api('/profile');
    if (data.success) {
      setProfile(data.profile);
      setProfileForm({
        shop_name:     data.profile.shop_name,
        shop_category: data.profile.shop_category,
        description:   data.profile.description || '',
        shop_image:    data.profile.shop_image || '',
      });
    }
  }

  async function loadProducts() {
    setLoading(true);
    const data = await api('/products');
    if (data.success) setProducts(data.products);
    setLoading(false);
  }

  async function loadOrders() {
    setLoading(true);
    const data = await api('/orders');
    if (data.success) setOrders(data.orders);
    setLoading(false);
  }

  function showMsg(msg: string) {
    setMessage(msg);
    setTimeout(() => setMessage(''), 3000);
  }

  // ── Product form handlers ─────────────────────────────────
  function openAddProduct() {
    setEditingProduct(null);
    setProductForm(emptyProduct);
    setShowProductForm(true);
  }

  function openEditProduct(product: any) {
    setEditingProduct(product);
    setProductForm({
      name:        product.name,
      category:    product.category,
      price:       String(product.price),
      stock:       String(product.stock),
      description: product.description || '',
      product_image: product.product_image || '',
    });
    setShowProductForm(true);
  }

  async function handleSaveProduct() {
    const body = {
      name:        productForm.name,
      category:    productForm.category,
      price:       parseFloat(productForm.price),
      stock:       parseInt(productForm.stock),
      description: productForm.description,
      product_image: productForm.product_image,
    };

    const data = editingProduct
      ? await api(`/products/${editingProduct.product_id}`, { method: 'PUT',  body: JSON.stringify(body) })
      : await api('/products',                              { method: 'POST', body: JSON.stringify(body) });

    if (data.success) {
      showMsg(data.message);
      setShowProductForm(false);
      loadProducts();
    } else {
      showMsg(data.message);
    }
  }

  async function handleDeleteProduct(product_id: number) {
    if (!confirm('Delete this product?')) return;
    const data = await api(`/products/${product_id}`, { method: 'DELETE' });
    showMsg(data.message);
    loadProducts();
  }

  // ── Image Handlers ────────────────────────────────────────
  function handleShopImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { return showMsg('Image must be less than 2MB'); }
      const reader = new FileReader();
      reader.onloadend = () => setProfileForm({ ...profileForm, shop_image: reader.result as string });
      reader.readAsDataURL(file);
    }
  }

  function handleProductImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { return showMsg('Image must be less than 2MB'); }
      const reader = new FileReader();
      reader.onloadend = () => setProductForm({ ...productForm, product_image: reader.result as string });
      reader.readAsDataURL(file);
    }
  }

  // ── Order status handler ──────────────────────────────────
  async function handleOrderStatus(order_id: number, status: string) {
    const data = await api(`/orders/${order_id}/status`, {
      method: 'PATCH',
      body:   JSON.stringify({ status }),
    });
    showMsg(data.message);
    loadOrders();
    loadStats();
  }

  // ── Profile save ──────────────────────────────────────────
  async function handleSaveProfile() {
    setSavingProfile(true);
    const data = await api('/profile', {
      method: 'PUT',
      body:   JSON.stringify(profileForm),
    });
    showMsg(data.message);
    setSavingProfile(false);
  }



  const pendingOrdersCount = orders.filter(o => o.status === 'pending').length;

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 min-h-screen flex flex-col">
        <div className="p-6 flex-1">


          <nav className="space-y-1">
            {([
              { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
              { id: 'products',  label: 'Products',  icon: Package },
              { id: 'orders',    label: 'Orders',    icon: ShoppingBag },
              { id: 'profile',   label: 'Profile',   icon: User },
            ] as { id: Tab; label: string; icon: any }[]).map(({ id, label, icon: Icon }) => (
              <button key={id} onClick={() => setActiveTab(id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === id ? 'bg-teal-50 text-teal-600' : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{label}</span>
                {id === 'orders' && pendingOrdersCount > 0 && (
                  <Badge className="ml-auto bg-red-500 text-white text-xs">{pendingOrdersCount}</Badge>
                )}
              </button>
            ))}
          </nav>
        </div>


      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8">
        {message && (
          <div className="mb-4 p-3 bg-teal-50 border border-teal-200 text-teal-700 rounded-lg text-sm">
            {message}
          </div>
        )}

        {/* ── Dashboard Tab ── */}
        {activeTab === 'dashboard' && (
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Dashboard</h1>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <StatCard label="Total Products"  value={stats?.totalProducts ?? '—'} icon={<Package className="w-8 h-8 text-teal-500" />}    sub="Active in store" />
              <StatCard label="Pending Orders"  value={stats?.pendingOrders ?? '—'} icon={<ShoppingBag className="w-8 h-8 text-blue-500" />} sub="Need attention" />
              <StatCard label="Today's Revenue" value={`₹${stats?.todayRevenue ?? 0}`} icon={<span className="text-2xl">💰</span>}           sub="From today's orders" />
            </div>

            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Orders</h2>
              {orders.length === 0 ? (
                <p className="text-gray-400 text-center py-6">No orders yet.</p>
              ) : (
                <div className="space-y-4">
                  {orders.slice(0, 5).map((order) => (
                    <div key={order.order_id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-900">{order.customer_name}</p>
                        <p className="text-sm text-gray-500">{order.items?.length ?? 0} items</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gray-900">₹{order.total_price}</p>
                        <Badge className={STATUS_COLORS[order.status] || ''}>{order.status}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── Products Tab ── */}
        {activeTab === 'products' && (
          <div>
            <div className="flex items-center justify-between mb-8">
              <h1 className="text-3xl font-bold text-gray-900">Product Management</h1>
              <Button onClick={openAddProduct} className="bg-teal-500 hover:bg-teal-600 text-white">
                <Plus className="w-4 h-4 mr-2" /> Add Product
              </Button>
            </div>

            {/* Product Form Modal */}
            {showProductForm && (
              <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
                  <h2 className="text-xl font-bold text-gray-900 mb-6">
                    {editingProduct ? 'Edit Product' : 'Add New Product'}
                  </h2>
                  <div className="space-y-4">
                    <div className="flex justify-center mb-4">
                      <div className="relative group w-32 h-32 bg-gray-100 rounded-xl overflow-hidden border border-gray-200 flex flex-col items-center justify-center cursor-pointer">
                        {productForm.product_image ? (
                          <img src={productForm.product_image} alt="Product" className="w-full h-full object-cover" />
                        ) : (
                          <div className="text-center text-gray-400 p-4">
                            <ImageIcon className="w-8 h-8 mx-auto mb-1" />
                            <span className="text-xs">Add Image</span>
                          </div>
                        )}
                        <label className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
                          <Camera className="w-6 h-6 mb-1" />
                          <span className="text-xs">Upload</span>
                          <input type="file" accept="image/*" className="hidden" onChange={handleProductImageUpload} />
                        </label>
                      </div>
                    </div>
                    {[
                      { label: 'Product Name', key: 'name',        type: 'text',   placeholder: 'e.g. Fresh Tomatoes' },
                      { label: 'Price (₹)',    key: 'price',       type: 'number', placeholder: '0' },
                      { label: 'Stock (qty)',  key: 'stock',       type: 'number', placeholder: '0' },
                    ].map(({ label, key, type, placeholder }) => (
                      <div key={key}>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                        <input type={type} placeholder={placeholder}
                          value={(productForm as any)[key]}
                          onChange={(e) => setProductForm({ ...productForm, [key]: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                        />
                      </div>
                    ))}

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                      <select value={productForm.category}
                        onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500">
                        <option value="">Select category</option>
                        {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Description (optional)</label>
                      <textarea rows={2} placeholder="Short description..."
                        value={productForm.description}
                        onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none"
                      />
                    </div>
                  </div>

                  <div className="flex gap-3 mt-6">
                    <Button onClick={handleSaveProduct} className="flex-1 bg-teal-500 hover:bg-teal-600 text-white">
                      <Save className="w-4 h-4 mr-2" /> Save
                    </Button>
                    <Button variant="outline" onClick={() => setShowProductForm(false)} className="flex-1">
                      Cancel
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {loading ? (
              <div className="flex justify-center py-12">
                <div className="w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-md overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      {['Product Name', 'Category', 'Price', 'Stock', 'Status', 'Actions'].map(h => (
                        <th key={h} className="px-6 py-4 text-left text-sm font-semibold text-gray-900">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {products.map((p) => (
                      <tr key={p.product_id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 font-medium text-gray-900 flex items-center space-x-3">
                          {p.product_image ? (
                            <img src={p.product_image} alt={p.name} className="w-10 h-10 rounded-md object-cover border border-gray-200" />
                          ) : (
                            <div className="w-10 h-10 rounded-md bg-gray-100 flex items-center justify-center text-gray-400"><ImageIcon className="w-5 h-5" /></div>
                          )}
                          <span>{p.name}</span>
                        </td>
                        <td className="px-6 py-4"><Badge className="bg-gray-100 text-gray-700">{p.category}</Badge></td>
                        <td className="px-6 py-4 font-semibold text-teal-600">₹{p.price}</td>
                        <td className="px-6 py-4">
                          <span className={p.stock > 10 ? 'text-green-600' : 'text-red-600'}>{p.stock}</span>
                        </td>
                        <td className="px-6 py-4">
                          <Badge className={p.in_stock ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}>
                            {p.in_stock ? 'In Stock' : 'Out of Stock'}
                          </Badge>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center space-x-2">
                            <Button size="sm" variant="ghost" onClick={() => openEditProduct(p)}
                              className="text-blue-600 hover:bg-blue-50">
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => handleDeleteProduct(p.product_id)}
                              className="text-red-600 hover:bg-red-50">
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {products.length === 0 && (
                      <tr><td colSpan={6} className="px-6 py-8 text-center text-gray-400">No products yet. Add your first product!</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ── Orders Tab ── */}
        {activeTab === 'orders' && (
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Order Management</h1>

            {loading ? (
              <div className="flex justify-center py-12">
                <div className="w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-md overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      {['Order ID', 'Customer', 'Items', 'Total', 'Status', 'Actions'].map(h => (
                        <th key={h} className="px-6 py-4 text-left text-sm font-semibold text-gray-900">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {orders.map((order) => (
                      <tr key={order.order_id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 font-mono text-sm text-gray-600">#{order.order_id}</td>
                        <td className="px-6 py-4 font-medium text-gray-900">{order.customer_name}</td>
                        <td className="px-6 py-4 text-gray-600">{order.items?.length ?? 0} items</td>
                        <td className="px-6 py-4 font-semibold text-teal-600">₹{order.total_price}</td>
                        <td className="px-6 py-4">
                          <Badge className={STATUS_COLORS[order.status] || ''}>{order.status}</Badge>
                        </td>
                        <td className="px-6 py-4">
                          {order.status === 'pending' && (
                            <div className="flex items-center space-x-2">
                              <Button size="sm" onClick={() => handleOrderStatus(order.order_id, 'accepted')}
                                className="bg-green-500 hover:bg-green-600 text-white">
                                <Check className="w-4 h-4 mr-1" /> Accept
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => handleOrderStatus(order.order_id, 'rejected')}
                                className="text-red-600 hover:bg-red-50">
                                <X className="w-4 h-4 mr-1" /> Reject
                              </Button>
                            </div>
                          )}
                          {order.status === 'accepted' && (
                            <Button size="sm" onClick={() => handleOrderStatus(order.order_id, 'preparing')}
                              className="bg-purple-500 hover:bg-purple-600 text-white">
                              Mark Preparing
                            </Button>
                          )}
                          {order.status === 'preparing' && (
                            <Button size="sm" onClick={() => handleOrderStatus(order.order_id, 'delivered')}
                              className="bg-teal-500 hover:bg-teal-600 text-white">
                              Mark Delivered
                            </Button>
                          )}
                          {(order.status === 'delivered' || order.status === 'rejected') && (
                            <span className="text-sm text-gray-400">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                    {orders.length === 0 && (
                      <tr><td colSpan={6} className="px-6 py-8 text-center text-gray-400">No orders yet.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ── Profile Tab ── */}
        {activeTab === 'profile' && (
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Shop Profile</h1>

            <div className="max-w-2xl">
              <div className="bg-white rounded-xl shadow-md p-8">
                <div className="flex items-center space-x-6 mb-8">
                  <div className="relative group">
                    <div className="w-24 h-24 bg-gradient-to-br from-teal-100 to-blue-100 rounded-full flex items-center justify-center text-4xl overflow-hidden border-4 border-white shadow-sm">
                      {profileForm.shop_image ? (
                        <img src={profileForm.shop_image} alt="Shop Logo" className="w-full h-full object-cover" />
                      ) : (
                        <span>🏪</span>
                      )}
                    </div>
                    <label className="absolute inset-0 bg-black/40 flex items-center justify-center text-white rounded-full opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
                      <Camera className="w-6 h-6" />
                      <input type="file" accept="image/*" className="hidden" onChange={handleShopImageUpload} />
                    </label>
                  </div>
                  <div>
                    <h2 className="text-2xl font-semibold text-gray-900">{profile?.shop_name || '—'}</h2>
                    <p className="text-gray-600">{profile?.shop_category}</p>
                  </div>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Shop Name</label>
                    <input type="text" value={profileForm.shop_name}
                      onChange={(e) => setProfileForm({ ...profileForm, shop_name: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                    <select value={profileForm.shop_category}
                      onChange={(e) => setProfileForm({ ...profileForm, shop_category: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent">
                      {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                    <textarea rows={4} value={profileForm.description}
                      onChange={(e) => setProfileForm({ ...profileForm, description: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    />
                  </div>

                  <Button onClick={handleSaveProfile} disabled={savingProfile}
                    className="w-full bg-teal-500 hover:bg-teal-600 text-white">
                    {savingProfile ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

// ── Stat Card ─────────────────────────────────────────────────
function StatCard({ label, value, icon, sub }: { label: string; value: any; icon: React.ReactNode; sub: string }) {
  return (
    <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-gray-600">{label}</h3>
        {icon}
      </div>
      <p className="text-3xl font-bold text-gray-900">{value}</p>
      <p className="text-sm text-gray-500 mt-2">{sub}</p>
    </div>
  );
}