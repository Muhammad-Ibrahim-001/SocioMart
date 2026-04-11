// app/pages/OrderTracking.tsx
import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ArrowLeft, Package, CheckCircle, Clock, Truck, Home, RefreshCw } from 'lucide-react';
import { Footer } from '../components/Footer';
import { Badge }  from '../components/ui/badge';
import { Button } from '../components/ui/button';

type OrderStatus = 'pending' | 'accepted' | 'preparing' | 'delivered' | 'rejected';

const STATUS_STEPS: { status: OrderStatus; label: string; icon: React.ReactNode; description: string }[] = [
  { status: 'pending',   label: 'Pending',   icon: <Clock className="w-6 h-6" />,         description: 'Order placed, waiting for vendor confirmation' },
  { status: 'accepted',  label: 'Accepted',  icon: <CheckCircle className="w-6 h-6" />,   description: 'Vendor accepted your order' },
  { status: 'preparing', label: 'Preparing', icon: <Package className="w-6 h-6" />,       description: 'Your order is being prepared' },
  { status: 'delivered', label: 'Delivered', icon: <Truck className="w-6 h-6" />,         description: 'Order delivered successfully' },
];

const STATUS_ORDER: OrderStatus[] = ['pending', 'accepted', 'preparing', 'delivered'];

async function apiFetch(path: string) {
  const token = localStorage.getItem('token');
  const res   = await fetch(`http://localhost:5000/api/resident${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
}

export function OrderTracking() {
  const [searchParams]  = useSearchParams();
  const order_id        = searchParams.get('order_id');

  const [orders,         setOrders]         = useState<any[]>([]);
  const [selectedOrder,  setSelectedOrder]  = useState<any>(null);
  const [loading,        setLoading]        = useState(true);
  const [refreshing,     setRefreshing]     = useState(false);

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    loadOrders();
  }, []);

  useEffect(() => {
    if (order_id && orders.length > 0) {
      const found = orders.find(o => o.order_id === parseInt(order_id));
      if (found) setSelectedOrder(found);
    } else if (orders.length > 0 && !selectedOrder) {
      setSelectedOrder(orders[0]);
    }
  }, [orders, order_id]);

  async function loadOrders() {
    const data = await apiFetch('/orders');
    if (data.success) setOrders(data.orders);
    setLoading(false);
    setRefreshing(false);
  }

  async function handleRefresh() {
    setRefreshing(true);
    await loadOrders();
  }

  function getStepIndex(status: OrderStatus) {
    return STATUS_ORDER.indexOf(status);
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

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

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link to="/dashboard" className="inline-flex items-center text-teal-600 hover:text-teal-700 mb-6">
          <ArrowLeft className="w-5 h-5 mr-2" /> Back to Dashboard
        </Link>

        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Orders</h1>
          <Button variant="outline" size="sm" onClick={handleRefresh} disabled={refreshing}
            className="flex items-center gap-2">
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        {orders.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">No orders yet</h2>
            <p className="text-gray-600 mb-6">Start shopping to see your orders here</p>
            <Link to="/dashboard">
              <Button className="bg-teal-500 hover:bg-teal-600 text-white">Browse Shops</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Order List */}
            <div className="lg:col-span-1 space-y-3">
              <h2 className="font-semibold text-gray-700 mb-3">All Orders</h2>
              {orders.map((order) => (
                <div key={order.order_id}
                  onClick={() => setSelectedOrder(order)}
                  className={`bg-white rounded-xl p-4 cursor-pointer border-2 transition-all ${
                    selectedOrder?.order_id === order.order_id
                      ? 'border-teal-500 shadow-md'
                      : 'border-transparent shadow-sm hover:shadow-md'
                  }`}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono text-sm text-gray-600">#{order.order_id}</span>
                    <Badge className={
                      order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                      order.status === 'rejected'  ? 'bg-red-100 text-red-700' :
                      'bg-blue-100 text-blue-700'
                    }>
                      {order.status}
                    </Badge>
                  </div>
                  <p className="font-medium text-gray-900 text-sm">{order.shop_name}</p>
                  <p className="text-teal-600 font-semibold">₹{order.total_price}</p>
                </div>
              ))}
            </div>

            {/* Order Detail */}
            {selectedOrder && (
              <div className="lg:col-span-2 space-y-6">
                {/* Tracking */}
                {selectedOrder.status !== 'rejected' ? (
                  <div className="bg-white rounded-xl shadow-md p-8">
                    <div className="flex items-center justify-between mb-8">
                      <div>
                        <h2 className="text-xl font-bold text-gray-900">Order #{selectedOrder.order_id}</h2>
                        <p className="text-gray-500 text-sm">{selectedOrder.shop_name}</p>
                      </div>
                      <Badge className="bg-blue-100 text-blue-700 px-4 py-2">{selectedOrder.status}</Badge>
                    </div>

                    {/* Progress */}
                    <div className="relative mb-12">
                      <div className="absolute top-8 left-0 right-0 h-1 bg-gray-200">
                        <div className="h-full bg-teal-500 transition-all duration-500"
                          style={{ width: `${(getStepIndex(selectedOrder.status) / (STATUS_STEPS.length - 1)) * 100}%` }} />
                      </div>

                      <div className="flex items-start justify-between">
                        {STATUS_STEPS.map((step) => {
                          const completed = getStepIndex(step.status) <= getStepIndex(selectedOrder.status);
                          const active    = step.status === selectedOrder.status;
                          return (
                            <div key={step.status} className="flex flex-col items-center" style={{ width: '25%' }}>
                              <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 transition-all ${
                                completed ? 'bg-teal-500 text-white' : 'bg-gray-200 text-gray-400'
                              } ${active ? 'ring-4 ring-teal-100' : ''}`}>
                                {step.icon}
                              </div>
                              <h3 className={`font-semibold mb-1 text-sm ${completed ? 'text-gray-900' : 'text-gray-400'}`}>
                                {step.label}
                              </h3>
                              <p className="text-xs text-gray-500 text-center">{step.description}</p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white rounded-xl shadow-md p-8 text-center">
                    <div className="text-5xl mb-4">❌</div>
                    <h2 className="text-xl font-bold text-red-600 mb-2">Order Rejected</h2>
                    <p className="text-gray-500">The vendor rejected this order. Please try ordering again.</p>
                  </div>
                )}

                {/* Order Items */}
                <div className="bg-white rounded-xl shadow-md p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Details</h2>
                  <div className="space-y-3">
                    {selectedOrder.items?.map((item: any, i: number) => (
                      <div key={i} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                        <div className="flex items-center space-x-3">
                          <div className="w-12 h-12 bg-gradient-to-br from-green-100 to-teal-100 rounded-lg flex items-center justify-center text-xl">
                            🥬
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{item.product_name}</p>
                            <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                          </div>
                        </div>
                        <span className="font-medium text-gray-900">₹{item.unit_price * item.quantity}</span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 pt-4 border-t border-gray-200 space-y-2">
                    <div className="flex justify-between text-gray-600">
                      <span>Subtotal</span>
                      <span>₹{selectedOrder.total_price}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>Delivery Fee</span>
                      <span>₹20</span>
                    </div>
                    <div className="flex justify-between text-lg font-semibold text-gray-900 pt-2">
                      <span>Total</span>
                      <span className="text-teal-600">₹{Number(selectedOrder.total_price) + 20}</span>
                    </div>
                  </div>
                </div>

                {/* Delivery Info */}
                <div className="bg-white rounded-xl shadow-md p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Delivery Information</h2>
                  <div className="flex items-start space-x-3">
                    <Home className="w-5 h-5 text-teal-500 mt-1" />
                    <div>
                      <p className="font-medium text-gray-900">Delivery to your flat</p>
                      <p className="text-gray-600 text-sm">
                        {JSON.parse(localStorage.getItem('user') || '{}').flat_number || 'Your registered address'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}