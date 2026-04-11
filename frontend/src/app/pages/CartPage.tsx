// app/pages/CartPage.tsx
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { ShoppingCart, Trash2, ArrowLeft, Check } from 'lucide-react';
import { Footer }  from '../components/Footer';
import { Button }  from '../components/ui/button';
import { useCart } from '../context/CartContext';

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
      const token = localStorage.getItem('token');
      const res   = await fetch('http://localhost:5000/api/resident/orders', {
        method:  'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization:  `Bearer ${token}`,
        },
        body: JSON.stringify({
          vendor_id,
          items: items.map(i => ({ product_id: i.product_id, quantity: i.quantity })),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || 'Failed to place order.');
        return;
      }

      clearCart();
      navigate(`/order-tracking?order_id=${data.order_id}`);

    } catch {
      setError('Could not connect to server.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <span className="text-xl font-semibold text-gray-900">🏪 SocioMart</span>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link to="/dashboard" className="inline-flex items-center text-teal-600 hover:text-teal-700 mb-6">
          <ArrowLeft className="w-5 h-5 mr-2" /> Continue Shopping
        </Link>

        <h1 className="text-3xl font-bold text-gray-900 mb-2">Shopping Cart</h1>
        {shop_name && <p className="text-gray-500 mb-8">From: <span className="font-medium text-gray-700">{shop_name}</span></p>}

        {error && (
          <div className="mb-6 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">{error}</div>
        )}

        {items.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-100 rounded-full mb-4">
              <ShoppingCart className="w-10 h-10 text-gray-400" />
            </div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">Your cart is empty</h2>
            <p className="text-gray-600 mb-6">Add some products to get started</p>
            <Link to="/dashboard">
              <Button className="bg-teal-500 hover:bg-teal-600 text-white">Browse Shops</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {items.map((item) => (
                <div key={item.product_id} className="bg-white rounded-xl shadow-md p-6 flex items-center space-x-6">
                  <div className="w-24 h-24 bg-gradient-to-br from-green-100 to-teal-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <div className="text-4xl">🥬</div>
                  </div>
                  <div className="flex-grow">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">{item.name}</h3>
                    <p className="text-xl font-bold text-teal-600">₹{item.price}</p>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Button size="sm" variant="outline" className="w-10 h-10 p-0"
                      onClick={() => updateQty(item.product_id, item.quantity - 1)}>
                      -
                    </Button>
                    <span className="font-medium w-12 text-center text-lg">{item.quantity}</span>
                    <Button size="sm" className="w-10 h-10 p-0 bg-teal-500 hover:bg-teal-600"
                      onClick={() => updateQty(item.product_id, item.quantity + 1)}>
                      +
                    </Button>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500 mb-1">Total</p>
                    <p className="text-xl font-bold text-gray-900">₹{item.price * item.quantity}</p>
                  </div>
                  <Button size="sm" variant="ghost" className="text-red-500 hover:text-red-600 hover:bg-red-50"
                    onClick={() => removeItem(item.product_id)}>
                    <Trash2 className="w-5 h-5" />
                  </Button>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-md p-6 sticky top-24">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Order Summary</h2>
                <div className="space-y-4 mb-6">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="font-medium text-gray-900">₹{totalPrice}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Delivery Fee</span>
                    <span className="font-medium text-gray-900">₹{deliveryFee}</span>
                  </div>
                  <div className="border-t border-gray-200 pt-4">
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-semibold text-gray-900">Total</span>
                      <span className="text-2xl font-bold text-teal-600">₹{total}</span>
                    </div>
                  </div>
                </div>

                <Button onClick={handlePlaceOrder} disabled={loading}
                  className="w-full bg-teal-500 hover:bg-teal-600 text-white py-6 text-lg">
                  <Check className="w-5 h-5 mr-2" />
                  {loading ? 'Placing Order...' : 'Place Order'}
                </Button>

                <div className="mt-4 p-4 bg-teal-50 rounded-lg">
                  <p className="text-sm text-teal-800 text-center">✓ Fast delivery within your society</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}