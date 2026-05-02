// app/pages/OrderTracking.tsx
import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ArrowLeft, Package, CheckCircle, Clock, Truck, Home, RefreshCw, X } from 'lucide-react';
import { Footer } from '../components/Footer';
import { Badge }  from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { useAuth } from '../hooks/useAuth';
import { apiClient } from '../utils/apiClient';

type OrderStatus = 'pending' | 'accepted' | 'preparing' | 'delivered' | 'rejected';

const STATUS_STEPS: { status: OrderStatus; label: string; icon: React.ReactNode; description: string }[] = [
  { status: 'pending',   label: 'Pending',   icon: <Clock className="w-6 h-6" />,         description: 'Order placed, waiting for vendor confirmation' },
  { status: 'accepted',  label: 'Accepted',  icon: <CheckCircle className="w-6 h-6" />,   description: 'Vendor accepted your order' },
  { status: 'preparing', label: 'Preparing', icon: <Package className="w-6 h-6" />,       description: 'Your order is being prepared' },
  { status: 'delivered', label: 'Delivered', icon: <Truck className="w-6 h-6" />,         description: 'Order delivered successfully' },
];

const STATUS_ORDER: OrderStatus[] = ['pending', 'accepted', 'preparing', 'delivered'];

export function OrderTracking() {
  const { user } = useAuth();
  const [searchParams]  = useSearchParams();
  const order_id        = searchParams.get('order_id');

  const [orders,         setOrders]         = useState<any[]>([]);
  const [selectedOrder,  setSelectedOrder]  = useState<any>(null);
  const [loading,        setLoading]        = useState(true);
  const [refreshing,     setRefreshing]     = useState(false);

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
    const data = await apiClient<{ orders: any[] }>('/resident/orders');
    if (data.success) {
      setOrders(data.orders);
    }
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
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        <Link to="/dashboard" className="inline-flex items-center text-teal-600 hover:text-teal-700 mb-8 font-bold group transition-all">
          <ArrowLeft className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" /> Back to Dashboard
        </Link>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div>
            <h1 className="text-4xl font-black text-gray-900 tracking-tight">Order Tracking</h1>
            <p className="text-gray-500 font-medium">Monitor your society deliveries in real-time</p>
          </div>
          <Button variant="outline" onClick={handleRefresh} disabled={refreshing}
            className="flex items-center gap-2 rounded-2xl h-12 px-6 border-2 font-bold hover:bg-teal-50 hover:border-teal-200 transition-all">
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh Status
          </Button>
        </div>

        {orders.length === 0 ? (
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-16 text-center max-w-2xl mx-auto">
            <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-300">
              <Package className="w-12 h-12" />
            </div>
            <h2 className="text-2xl font-black text-gray-900 mb-2">No orders found</h2>
            <p className="text-gray-500 font-medium mb-8">Start shopping from your society's marketplace to see your orders here.</p>
            <Link to="/dashboard">
              <Button className="bg-teal-500 hover:bg-teal-600 text-white rounded-2xl h-14 px-10 font-black shadow-xl shadow-teal-100">
                Browse Shops
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            {/* Order List */}
            <div className="lg:col-span-1 space-y-4">
              <h2 className="text-xs font-black uppercase tracking-widest text-gray-400 ml-2 mb-4">Your Recent Orders</h2>
              {orders.map((order) => (
                <div key={order.order_id}
                  onClick={() => setSelectedOrder(order)}
                  className={`bg-white rounded-3xl p-6 cursor-pointer border-2 transition-all duration-300 relative overflow-hidden group ${
                    selectedOrder?.order_id === order.order_id
                      ? 'border-teal-500 shadow-xl shadow-teal-100 scale-[1.02]'
                      : 'border-transparent shadow-sm hover:border-gray-200 hover:shadow-md'
                  }`}>
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-mono text-[10px] font-bold text-gray-400 bg-gray-50 px-2 py-0.5 rounded-full group-hover:bg-teal-50 group-hover:text-teal-600 transition-colors">
                      #{order.order_id}
                    </span>
                    <Badge className={`border-none px-3 py-1 font-bold ${
                      order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                      order.status === 'rejected'  ? 'bg-red-100 text-red-700' :
                      'bg-blue-100 text-blue-700'
                    }`}>
                      {order.status}
                    </Badge>
                  </div>
                  <h3 className="font-black text-gray-900 mb-1">{order.shop_name}</h3>
                  <p className="text-teal-600 font-black text-lg">₹{order.total_price}</p>
                </div>
              ))}
            </div>

            {/* Order Detail */}
            {selectedOrder && (
              <div className="lg:col-span-2 space-y-8">
                {selectedOrder.status !== 'rejected' ? (
                  <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 md:p-12 overflow-hidden">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <h2 className="text-2xl font-black text-gray-900">Order Details</h2>
                          <span className="text-gray-300 font-mono">#{selectedOrder.order_id}</span>
                        </div>
                        <p className="text-gray-500 font-bold">{selectedOrder.shop_name}</p>
                      </div>
                      <Badge className="bg-teal-500 text-white border-none px-6 py-2.5 rounded-full font-black text-xs uppercase tracking-widest shadow-lg shadow-teal-100">
                        {selectedOrder.status}
                      </Badge>
                    </div>

                    {/* Progress Bar */}
                    <div className="relative mb-20 px-4">
                      <div className="absolute top-10 left-8 right-8 h-1.5 bg-gray-100 rounded-full">
                        <div className="h-full bg-teal-500 transition-all duration-1000 ease-out rounded-full shadow-[0_0_10px_rgba(20,184,166,0.5)]"
                          style={{ width: `${(getStepIndex(selectedOrder.status) / (STATUS_STEPS.length - 1)) * 100}%` }} />
                      </div>

                      <div className="flex items-start justify-between relative z-10">
                        {STATUS_STEPS.map((step) => {
                          const completed = getStepIndex(step.status) <= getStepIndex(selectedOrder.status);
                          const active    = step.status === selectedOrder.status;
                          return (
                            <div key={step.status} className="flex flex-col items-center group" style={{ width: '25%' }}>
                              <div className={`w-20 h-20 rounded-3xl flex items-center justify-center mb-5 transition-all duration-500 ${
                                completed ? 'bg-teal-500 text-white shadow-xl shadow-teal-100 scale-110' : 'bg-gray-100 text-gray-400'
                              } ${active ? 'ring-4 ring-teal-50 ring-offset-4' : ''}`}>
                                {step.icon}
                              </div>
                              <h3 className={`font-black mb-1 text-sm tracking-tight ${completed ? 'text-gray-900' : 'text-gray-400'}`}>
                                {step.label}
                              </h3>
                              <p className="text-[10px] text-gray-400 text-center max-w-[100px] leading-tight font-medium uppercase tracking-tighter">{step.description}</p>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Items Table */}
                    <div className="space-y-4 pt-8 border-t border-gray-50">
                      <h3 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-4">Summary</h3>
                      <div className="space-y-4">
                        {selectedOrder.items?.map((item: any, i: number) => (
                          <div key={i} className="flex items-center justify-between py-4 group">
                            <div className="flex items-center gap-4">
                              <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center text-2xl group-hover:bg-teal-50 transition-colors">
                                🛍️
                              </div>
                              <div>
                                <p className="font-black text-gray-900 tracking-tight">{item.product_name}</p>
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Qty: {item.quantity}</p>
                              </div>
                            </div>
                            <span className="font-black text-gray-900">₹{item.unit_price * item.quantity}</span>
                          </div>
                        ))}
                      </div>

                      <div className="mt-8 pt-8 border-t border-gray-100 space-y-4">
                        <div className="flex justify-between text-gray-500 font-bold">
                          <span>Subtotal</span>
                          <span>₹{selectedOrder.total_price}</span>
                        </div>
                        <div className="flex justify-between text-gray-500 font-bold">
                          <span>Delivery Fee</span>
                          <span>₹20</span>
                        </div>
                        <div className="flex justify-between text-2xl font-black text-gray-900 pt-4">
                          <span>Total Amount</span>
                          <span className="text-teal-500">₹{Number(selectedOrder.total_price) + 20}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white rounded-3xl shadow-sm border border-red-100 p-16 text-center animate-in shake duration-500">
                    <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6 text-red-500">
                      <X className="w-12 h-12" />
                    </div>
                    <h2 className="text-3xl font-black text-gray-900 mb-2 tracking-tight">Order Rejected</h2>
                    <p className="text-gray-500 font-medium max-w-sm mx-auto mb-8">The vendor was unable to fulfill this order. Your refund (if applicable) will be processed shortly.</p>
                    <Button onClick={handleRefresh} className="bg-gray-900 hover:bg-gray-800 text-white rounded-2xl h-14 px-8 font-black transition-all">
                      Check Again
                    </Button>
                  </div>
                )}

                {/* Delivery Info */}
                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 flex items-center justify-between">
                   <div className="flex items-center gap-6">
                      <div className="w-16 h-16 bg-teal-50 rounded-2xl flex items-center justify-center text-teal-500">
                        <Home className="w-8 h-8" />
                      </div>
                      <div>
                        <h3 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-1">Delivery Address</h3>
                        <p className="font-black text-gray-900 text-lg">{user?.flat_number || 'Society Gate'}</p>
                        <p className="text-gray-500 font-medium text-sm">Priority Handover Requested</p>
                      </div>
                   </div>
                   <div className="hidden md:block">
                     <div className="px-4 py-2 bg-gray-50 rounded-xl text-xs font-black text-gray-400 uppercase tracking-tighter">
                       Contactless Enabled
                     </div>
                   </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}