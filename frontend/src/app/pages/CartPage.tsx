// app/pages/CartPage.tsx
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { ShoppingCart, Trash2, ArrowLeft, Check, AlertCircle } from 'lucide-react';
import { Footer }  from '../components/Footer';
import { Button }  from '../components/ui/button';
import { Badge }   from '../components/ui/badge';
import { useCart } from '../context/CartContext';
import { apiClient } from '../utils/apiClient';

export function CartPage() {
  const navigate = useNavigate();
  const { items, vendor_id, shop_name, removeItem, updateQty, clearCart, totalPrice } = useCart();

  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');

  const deliveryFee = 20;
  const total       = totalPrice + deliveryFee;

  async function handlePlaceOrder() {
    if (items.length === 0) return;

    setLoading(true);
    setError('');

    try {
      const response = await apiClient<{ order_id: number }>('/resident/orders', {
        method:  'POST',
        body: JSON.stringify({
          vendor_id,
          items: items.map(i => ({ product_id: i.product_id, quantity: i.quantity })),
        }),
      });

      if (!response.success) {
        setError(response.message || 'Failed to place order.');
        return;
      }

      clearCart();
      navigate(`/order-tracking?order_id=${response.order_id}`);

    } catch (err) {
      setError('Could not connect to server.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        <Link to="/dashboard" className="inline-flex items-center text-teal-600 hover:text-teal-700 mb-8 font-bold group transition-all">
          <ArrowLeft className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" /> Continue Shopping
        </Link>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <h1 className="text-4xl font-black text-gray-900 tracking-tight mb-2">Review Your Cart</h1>
            {shop_name && (
              <p className="text-gray-500 font-medium">
                Products from <span className="text-teal-600 font-bold">{shop_name}</span>
              </p>
            )}
          </div>
          <div className="h-1 w-24 bg-teal-500 rounded-full" />
        </div>

        {error && (
          <div className="mb-8 p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl text-sm font-bold flex items-center gap-3 animate-in shake duration-500">
            <AlertCircle className="w-5 h-5" />
            {error}
          </div>
        )}

        {items.length === 0 ? (
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-16 text-center max-w-2xl mx-auto">
            <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-300">
              <ShoppingCart className="w-12 h-12" />
            </div>
            <h2 className="text-2xl font-black text-gray-900 mb-2">Your cart is empty</h2>
            <p className="text-gray-500 font-medium mb-8">Ready to discover something amazing for your home?</p>
            <Link to="/dashboard">
              <Button className="bg-teal-500 hover:bg-teal-600 text-white rounded-2xl h-14 px-10 font-black shadow-xl shadow-teal-100">
                Start Shopping
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            {/* Cart Items List */}
            <div className="lg:col-span-2 space-y-4">
              {items.map((item) => (
                <div key={item.product_id} className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 flex flex-col md:flex-row items-center gap-6 group hover:shadow-md transition-shadow">
                  <div className="w-24 h-24 bg-teal-50 rounded-2xl flex items-center justify-center flex-shrink-0 text-3xl group-hover:scale-105 transition-transform">
                    🛒
                  </div>
                  <div className="flex-grow text-center md:text-left">
                    <h3 className="text-xl font-black text-gray-900 mb-1 tracking-tight">{item.name}</h3>
                    <p className="text-2xl font-black text-teal-500 tracking-tighter">₹{item.price}</p>
                  </div>
                  
                  <div className="flex items-center bg-gray-50 p-1 rounded-2xl">
                    <Button size="sm" variant="ghost" className="w-10 h-10 p-0 rounded-xl hover:bg-white hover:text-teal-600 text-gray-400"
                      onClick={() => updateQty(item.product_id, item.quantity - 1)}>
                      -
                    </Button>
                    <span className="font-black w-10 text-center text-gray-700">{item.quantity}</span>
                    <Button size="sm" variant="ghost" className="w-10 h-10 p-0 rounded-xl hover:bg-white hover:text-teal-600 text-gray-400"
                      onClick={() => updateQty(item.product_id, item.quantity + 1)}>
                      +
                    </Button>
                  </div>

                  <div className="text-right hidden md:block min-w-[100px]">
                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Subtotal</p>
                    <p className="text-xl font-black text-gray-900 tracking-tighter">₹{item.price * item.quantity}</p>
                  </div>

                  <Button size="sm" variant="ghost" className="text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-xl p-3"
                    onClick={() => removeItem(item.product_id)}>
                    <Trash2 className="w-5 h-5" />
                  </Button>
                </div>
              ))}
            </div>

            {/* Premium Summary Card */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8 sticky top-24 overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-2 bg-teal-500" />
                <h2 className="text-2xl font-black text-gray-900 mb-8 tracking-tight">Order Summary</h2>
                
                <div className="space-y-4 mb-8 pb-8 border-b border-gray-100">
                  <div className="flex justify-between text-gray-500 font-bold text-sm uppercase tracking-widest">
                    <span>Items Subtotal</span>
                    <span className="text-gray-900">₹{totalPrice}</span>
                  </div>
                  <div className="flex justify-between text-gray-500 font-bold text-sm uppercase tracking-widest">
                    <span>Society Delivery</span>
                    <span className="text-gray-900">₹{deliveryFee}</span>
                  </div>
                </div>

                <div className="flex justify-between items-end mb-10">
                   <div>
                      <p className="text-xs font-black uppercase tracking-widest text-gray-400 mb-1">Total Payable</p>
                      <p className="text-4xl font-black text-teal-500 tracking-tighter">₹{total}</p>
                   </div>
                   <Badge className="bg-teal-50 text-teal-700 border-none font-black text-[10px] py-1">INC. TAXES</Badge>
                </div>

                <Button onClick={handlePlaceOrder} disabled={loading}
                  className="w-full h-16 bg-teal-500 hover:bg-teal-600 text-white rounded-2xl shadow-xl shadow-teal-100 hover:shadow-teal-200 transition-all font-black text-lg flex items-center justify-center gap-3">
                  {loading ? (
                    <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Check className="w-6 h-6" />
                      Place Order Now
                    </>
                  )}
                </Button>

                <p className="mt-6 text-[10px] text-center font-bold text-gray-400 uppercase tracking-widest">
                  Secure society payment · Instant confirmation
                </p>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}