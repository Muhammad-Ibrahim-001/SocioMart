// app/pages/VendorDashboard.tsx
import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard, Package, ShoppingBag, User,
  Edit, Trash2, Check, X, Plus, Save, Camera, Image as ImageIcon, AlertCircle, Store
} from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Badge }  from '../../components/ui/badge';
import { Input } from '../../components/ui/input';
import { apiClient } from '../../utils/apiClient';
import { useAuth } from '../../hooks/useAuth';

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

const emptyProduct = { name: '', category: '', price: '', stock: '', description: '', product_image: '' };

export function VendorDashboard() {
  const { updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [stats,     setStats]     = useState<any>(null);
  const [profile,   setProfile]   = useState<any>(null);
  const [products,  setProducts]  = useState<any[]>([]);
  const [orders,    setOrders]    = useState<any[]>([]);
  const [loading,   setLoading]   = useState(false);
  const [message,   setMessage]   = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct,  setEditingProduct]  = useState<any>(null);
  const [productForm,     setProductForm]     = useState(emptyProduct);
  const [selectedProductFile, setSelectedProductFile] = useState<File | null>(null);

  const [profileForm,    setProfileForm]    = useState({ shop_name: '', shop_category: '', description: '', shop_image: '' });
  const [selectedShopFile, setSelectedShopFile] = useState<File | null>(null);
  const [savingProfile,  setSavingProfile]  = useState(false);

  useEffect(() => {
    if (activeTab === 'dashboard') { loadStats(); loadOrders(); }
    if (activeTab === 'products')  loadProducts();
    if (activeTab === 'orders')    loadOrders();
    if (activeTab === 'profile')   loadProfile();
  }, [activeTab]);

  async function loadStats() {
    const data = await apiClient<{ stats: any }>('/vendor/stats');
    if (data.success) setStats(data.stats);
  }

  async function loadProfile() {
    const data = await apiClient<{ profile: any }>('/vendor/profile');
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
    const data = await apiClient<{ products: any[] }>('/vendor/products');
    if (data.success) setProducts(data.products);
    setLoading(false);
  }

  async function loadOrders() {
    setLoading(true);
    const data = await apiClient<{ orders: any[] }>('/vendor/orders');
    if (data.success) setOrders(data.orders);
    setLoading(false);
  }

  function showMsg(text: string, type: 'success' | 'error' = 'success') {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  }

  async function handleSaveProduct() {
    const formData = new FormData();
    formData.append('name', productForm.name);
    formData.append('category', productForm.category);
    formData.append('price', productForm.price);
    formData.append('stock', productForm.stock);
    formData.append('description', productForm.description);
    if (selectedProductFile) {
      formData.append('product_image', selectedProductFile);
    }

    const path = editingProduct ? `/vendor/products/${editingProduct.product_id}` : '/vendor/products';
    const method = editingProduct ? 'PUT' : 'POST';

    const data = await apiClient(path, { method, body: formData });

    if (data.success) {
      showMsg(data.message || 'Product saved');
      setShowProductForm(false);
      setSelectedProductFile(null);
      loadProducts();
    } else {
      showMsg(data.message || 'Error saving product', 'error');
    }
  }

  async function handleSaveProfile() {
    setSavingProfile(true);
    const formData = new FormData();
    formData.append('shop_name', profileForm.shop_name);
    formData.append('shop_category', profileForm.shop_category);
    formData.append('description', profileForm.description);
    if (selectedShopFile) {
      formData.append('shop_image', selectedShopFile);
    }

    const data = await apiClient<{ profile: any }>('/vendor/profile', {
      method: 'PUT',
      body:   formData,
    });

    if (data.success) {
      showMsg(data.message || 'Profile updated');
      setProfile(data.profile);
      updateUser({ full_name: profileForm.shop_name }); // Keep layout in sync
      setSelectedShopFile(null);
    } else {
      showMsg(data.message || 'Error updating profile', 'error');
    }
    setSavingProfile(false);
  }

  async function handleOrderStatus(order_id: number, status: string) {
    const data = await apiClient(`/vendor/orders/${order_id}/status`, {
      method: 'PATCH',
      body:   JSON.stringify({ status }),
    });
    showMsg(data.message || 'Status updated');
    loadOrders();
    loadStats();
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-72 bg-white border-r border-gray-100 min-h-screen flex flex-col sticky top-16 h-[calc(100vh-64px)]">
        <div className="p-8 flex-1">
          <nav className="space-y-2">
            {[
              { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
              { id: 'products',  label: 'My Products', icon: Package },
              { id: 'orders',    label: 'Orders',    icon: ShoppingBag },
              { id: 'profile',   label: 'Shop Settings', icon: User },
            ].map(({ id, label, icon: Icon }) => (
              <button key={id} onClick={() => setActiveTab(id as Tab)}
                className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all font-bold ${
                  activeTab === id ? 'bg-teal-500 text-white shadow-xl shadow-teal-100' : 'text-gray-500 hover:bg-gray-50'
                }`}
              >
                <Icon className={`w-5 h-5 ${activeTab === id ? 'text-white' : 'text-gray-400'}`} />
                {label}
              </button>
            ))}
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-10 max-w-7xl">
        {message && (
          <div className={`mb-8 p-4 rounded-2xl border flex items-center gap-3 animate-in fade-in slide-in-from-top-2 ${
            message.type === 'success' ? 'bg-teal-50 text-teal-700 border-teal-100' : 'bg-red-50 text-red-700 border-red-100'
          }`}>
            {message.type === 'success' ? <Check className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            <span className="font-bold text-sm">{message.text}</span>
          </div>
        )}

        {activeTab === 'dashboard' && stats && (
          <div>
            <h1 className="text-4xl font-black text-gray-900 mb-10 tracking-tight">Business Overview</h1>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
               <StatCard label="Live Products" value={stats.totalProducts} icon={<Package className="text-teal-500" />} />
               <StatCard label="Pending Orders" value={stats.pendingOrders} icon={<ShoppingBag className="text-blue-500" />} />
               <StatCard label="Today's Sales" value={`₹${stats.todayRevenue}`} icon={<ImageIcon className="text-purple-500" />} />
            </div>
          </div>
        )}

        {/* ── Products Tab ── */}
        {activeTab === 'products' && (
          <div>
            <div className="flex items-center justify-between mb-10">
              <h1 className="text-4xl font-black text-gray-900 tracking-tight">My Products</h1>
              <Button onClick={() => { setEditingProduct(null); setProductForm(emptyProduct); setShowProductForm(true); }}
                className="bg-teal-500 hover:bg-teal-600 text-white rounded-2xl h-14 px-8 font-black shadow-xl shadow-teal-100 flex items-center gap-2">
                <Plus className="w-5 h-5" /> Add New Product
              </Button>
            </div>

            {showProductForm && (
              <div className="mb-12 bg-white rounded-3xl shadow-xl border border-gray-100 p-8 animate-in zoom-in-95 duration-300">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-2xl font-black text-gray-900">{editingProduct ? 'Edit' : 'Add'} Product</h2>
                  <Button variant="ghost" onClick={() => setShowProductForm(false)} className="rounded-xl"><X className="w-5 h-5" /></Button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div className="space-y-1.5">
                      <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Product Name</label>
                      <Input value={productForm.name} onChange={(e) => setProductForm({...productForm, name: e.target.value})} placeholder="e.g. Fresh Milk" className="h-14 rounded-2xl bg-gray-50 border-gray-100" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Price (₹)</label>
                        <Input type="number" value={productForm.price} onChange={(e) => setProductForm({...productForm, price: e.target.value})} className="h-14 rounded-2xl bg-gray-50 border-gray-100" />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Stock Qty</label>
                        <Input type="number" value={productForm.stock} onChange={(e) => setProductForm({...productForm, stock: e.target.value})} className="h-14 rounded-2xl bg-gray-50 border-gray-100" />
                      </div>
                    </div>
                  </div>
                  <div className="space-y-6">
                    <div className="space-y-1.5">
                      <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Category</label>
                      <select value={productForm.category} onChange={(e) => setProductForm({...productForm, category: e.target.value})}
                        className="w-full h-14 rounded-2xl bg-gray-50 border-gray-100 px-4 outline-none focus:ring-2 focus:ring-teal-500/20">
                        <option value="">Select Category</option>
                        {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <div className="space-y-1.5">
                       <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Product Image</label>
                       <div className="flex items-center gap-4">
                         <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center overflow-hidden border-2 border-dashed border-gray-200">
                           {productForm.product_image ? <img src={productForm.product_image} className="w-full h-full object-cover" /> : <Camera className="w-5 h-5 text-gray-300" />}
                         </div>
                         <label className="flex-1">
                           <div className="h-14 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-2xl flex items-center justify-center cursor-pointer transition-all text-sm font-bold text-gray-600">
                             Upload Image
                           </div>
                           <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                             const file = e.target.files?.[0];
                             if (file) {
                               setSelectedProductFile(file);
                               const reader = new FileReader();
                               reader.onload = () => setProductForm({...productForm, product_image: reader.result as string});
                               reader.readAsDataURL(file);
                             }
                           }} />
                         </label>
                       </div>
                    </div>
                  </div>
                </div>
                <div className="mt-8 flex justify-end gap-4">
                  <Button onClick={handleSaveProduct} className="bg-teal-500 hover:bg-teal-600 text-white rounded-2xl h-14 px-10 font-black shadow-xl shadow-teal-100">
                    <Save className="w-5 h-5 mr-2" /> {editingProduct ? 'Update' : 'Add'} Product
                  </Button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {products.map((p) => (
                <div key={p.product_id} className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-all group">
                  <div className="h-48 bg-gray-50 relative">
                    {p.product_image ? <img src={p.product_image} className="w-full h-full object-cover" /> : <div className="flex items-center justify-center h-full text-teal-100"><ImageIcon className="w-12 h-12" /></div>}
                  </div>
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-xl font-black text-gray-900 line-clamp-1">{p.name}</h3>
                      <p className="text-lg font-black text-teal-600 tracking-tighter">₹{p.price}</p>
                    </div>
                    <p className="text-sm text-gray-400 font-bold uppercase tracking-widest mb-6">{p.category}</p>
                    <div className="flex items-center justify-between pt-4 border-t border-gray-50">
                      <span className={`text-xs font-black uppercase tracking-widest ${p.stock > 10 ? 'text-green-500' : 'text-red-500'}`}>Stock: {p.stock}</span>
                      <div className="flex gap-2">
                        <Button size="sm" variant="ghost" onClick={() => { setEditingProduct(p); setProductForm(p); setShowProductForm(true); }} className="rounded-xl hover:bg-teal-50 text-teal-600"><Edit className="w-4 h-4" /></Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Orders Tab ── */}
        {activeTab === 'orders' && (
          <div>
            <h1 className="text-4xl font-black text-gray-900 mb-10 tracking-tight">Active Orders</h1>
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-widest text-gray-400">Order ID</th>
                    <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-widest text-gray-400">Customer</th>
                    <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-widest text-gray-400">Items</th>
                    <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-widest text-gray-400">Status</th>
                    <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-widest text-gray-400">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {orders.map((o) => (
                    <tr key={o.order_id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4 font-black text-gray-900">#{o.order_id}</td>
                      <td className="px-6 py-4 font-bold text-gray-700">{o.customer_name}</td>
                      <td className="px-6 py-4 text-sm text-gray-500">{o.items_count} items</td>
                      <td className="px-6 py-4">
                        <Badge className={`border-none ${STATUS_COLORS[o.status]}`}>{o.status.toUpperCase()}</Badge>
                      </td>
                      <td className="px-6 py-4">
                         <div className="flex gap-2">
                           {o.status === 'pending' && <Button size="sm" onClick={() => handleOrderStatus(o.order_id, 'accepted')} className="bg-blue-500 hover:bg-blue-600 text-white rounded-xl">Accept</Button>}
                           {o.status === 'accepted' && <Button size="sm" onClick={() => handleOrderStatus(o.order_id, 'preparing')} className="bg-purple-500 hover:bg-purple-600 text-white rounded-xl">Prepare</Button>}
                           {o.status === 'preparing' && <Button size="sm" onClick={() => handleOrderStatus(o.order_id, 'delivered')} className="bg-green-500 hover:bg-green-600 text-white rounded-xl">Deliver</Button>}
                         </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Profile Tab ── */}
        {activeTab === 'profile' && profile && (
          <div className="max-w-2xl">
            <h1 className="text-4xl font-black text-gray-900 mb-10 tracking-tight">Shop Settings</h1>
            <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-10 space-y-8">
               <div className="flex items-center gap-8">
                 <div className="relative group">
                    <div className="w-24 h-24 bg-gray-100 rounded-3xl overflow-hidden shadow-inner border-2 border-white shadow-xl">
                      {profileForm.shop_image ? <img src={profileForm.shop_image} className="w-full h-full object-cover" /> : <Store className="w-10 h-10 text-gray-200 m-7" />}
                    </div>
                    <label className="absolute inset-0 bg-black/40 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 rounded-3xl cursor-pointer transition-all">
                      <Camera className="w-6 h-6" />
                      <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                         const file = e.target.files?.[0];
                         if (file) {
                           setSelectedShopFile(file);
                           const reader = new FileReader();
                           reader.onload = () => setProfileForm({...profileForm, shop_image: reader.result as string});
                           reader.readAsDataURL(file);
                         }
                      }} />
                    </label>
                 </div>
                 <div>
                    <h2 className="text-2xl font-black text-gray-900">{profile.shop_name}</h2>
                    <p className="text-gray-500 font-medium">{profile.shop_category} · Member since 2024</p>
                 </div>
               </div>

               <div className="space-y-6 pt-8 border-t border-gray-50">
                 <div className="space-y-1.5">
                   <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Shop Display Name</label>
                   <Input value={profileForm.shop_name} onChange={(e) => setProfileForm({...profileForm, shop_name: e.target.value})} className="h-14 rounded-2xl bg-gray-50 border-gray-100" />
                 </div>
                 <div className="space-y-1.5">
                   <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Business Category</label>
                   <select value={profileForm.shop_category} onChange={(e) => setProfileForm({...profileForm, shop_category: e.target.value})}
                     className="w-full h-14 rounded-2xl bg-gray-50 border-gray-100 px-4">
                     {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                   </select>
                 </div>
                 <div className="space-y-1.5">
                   <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Shop Description</label>
                   <textarea value={profileForm.description} onChange={(e) => setProfileForm({...profileForm, description: e.target.value})}
                     className="w-full p-4 rounded-2xl bg-gray-50 border-gray-100 min-h-[120px] outline-none focus:ring-2 focus:ring-teal-500/20" />
                 </div>
                 <Button onClick={handleSaveProfile} disabled={savingProfile}
                   className="w-full h-16 bg-teal-500 hover:bg-teal-600 text-white rounded-2xl shadow-xl shadow-teal-100 font-black text-lg">
                   {savingProfile ? 'Saving...' : 'Update Shop Profile'}
                 </Button>
               </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string; value: any; icon: React.ReactNode }) {
  return (
    <div className="bg-white rounded-3xl shadow-sm p-8 border border-gray-100 hover:shadow-lg transition-all">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xs font-black uppercase tracking-widest text-gray-400">{label}</h3>
        <div className="p-3 bg-gray-50 rounded-2xl">{icon}</div>
      </div>
      <p className="text-4xl font-black text-gray-900 tracking-tight">{value}</p>
    </div>
  );
}