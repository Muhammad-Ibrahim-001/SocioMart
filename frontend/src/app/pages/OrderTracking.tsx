// app/pages/OrderTracking.tsx
import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ArrowLeft, Package, CheckCircle, Clock, Truck, Home, RefreshCw, X, ShoppingBag } from 'lucide-react';
import { Footer } from '../components/Footer';
import { Badge }  from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { useAuth } from '../hooks/useAuth';
import { apiClient } from '../utils/apiClient';

type OrderStatus = 'pending' | 'accepted' | 'preparing' | 'out_for_delivery' | 'delivered' | 'completed' | 'rejected' | 'cancelled';

const STATUS_STEPS: { status: OrderStatus; label: string; icon: React.ReactNode; description: string }[] = [
  { status: 'pending',          label: 'Pending',   icon: <Clock className="w-6 h-6" />,         description: 'Waiting for vendor' },
  { status: 'accepted',         label: 'Accepted',  icon: <CheckCircle className="w-6 h-6" />,   description: 'Vendor confirmed' },
  { status: 'preparing',        label: 'Preparing', icon: <Package className="w-6 h-6" />,       description: 'Packing your items' },
  { status: 'out_for_delivery', label: 'In Transit',icon: <Truck className="w-6 h-6" />,         description: 'Order is on the way' },
  { status: 'delivered',        label: 'Delivered', icon: <Home className="w-6 h-6" />,          description: 'Package arrived' },
];

const STATUS_ORDER: OrderStatus[] = ['pending', 'accepted', 'preparing', 'out_for_delivery', 'delivered', 'completed'];

export function OrderTracking() {
  const { user } = useAuth();
  const [searchParams]  = useSearchParams();
  const order_id        = searchParams.get('order_id');

  const [orders,         setOrders]         = useState<any[]>([]);
  const [selectedOrder,  setSelectedOrder]  = useState<any>(null);
  const [loading,        setLoading]        = useState(true);
  const [refreshing,     setRefreshing]     = useState(false);
  const [actionLoading,  setActionLoading]  = useState(false);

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

  async function handleCancelOrder(id: number) {
    if (!confirm('Are you sure you want to cancel this order?')) return;
    setActionLoading(true);
    try {
      const res = await apiClient(`/resident/orders/${id}/cancel`, { method: 'POST' });
      if (res.success) {
        alert('Order cancelled successfully.');
        loadOrders();
      } else {
        alert(res.message || 'Could not cancel order.');
      }
    } finally {
      setActionLoading(false);
    }
  }

  async function handleConfirmReceipt(id: number) {
    setActionLoading(true);
    try {
      const res = await apiClient(`/resident/orders/${id}/confirm`, { method: 'POST' });
      if (res.success) {
        alert('Order confirmed! Thank you.');
        loadOrders();
      } else {
        alert(res.message || 'Failed to confirm receipt.');
      }
    } finally {
      setActionLoading(false);
    }
  }

  function getStepIndex(status: OrderStatus) {
    const idx = STATUS_ORDER.indexOf(status);
    return idx === -1 ? 0 : idx;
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
            <h1 className="text-4xl font-black text-gray-900 tracking-tight">Order Center</h1>
            <p className="text-gray-500 font-medium">Track and manage your society deliveries.</p>
          </div>
          <Button variant="outline" onClick={handleRefresh} disabled={refreshing}
            className="flex items-center gap-2 rounded-2xl h-12 px-6 border-2 font-bold hover:bg-teal-50 hover:border-teal-200 transition-all">
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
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
              <h2 className="text-xs font-black uppercase tracking-widest text-gray-400 ml-2 mb-4">Active Deliveries</h2>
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
                      ['delivered', 'completed'].includes(order.status) ? 'bg-green-100 text-green-700' :
                      ['rejected', 'cancelled'].includes(order.status)  ? 'bg-red-100 text-red-700' :
                      'bg-blue-100 text-blue-700'
                    }`}>
                      {order.status.replace(/_/g, ' ')}
                    </Badge>
                  </div>
                  <h3 className="font-black text-gray-900 mb-1">{order.shop_name}</h3>
                  <p className="text-teal-600 font-black text-lg">Rs. {order.total_price}</p>
                </div>
              ))}
            </div>

            {/* Order Detail */}
            {selectedOrder && (
              <div className="lg:col-span-2 space-y-8">
                {!['rejected', 'cancelled'].includes(selectedOrder.status) ? (
                  <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 md:p-12 overflow-hidden">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <h2 className="text-2xl font-black text-gray-900">Order Progress</h2>
                          <span className="text-gray-300 font-mono">#{selectedOrder.order_id}</span>
                        </div>
                        <p className="text-gray-500 font-bold">{selectedOrder.shop_name}</p>
                      </div>
                      
                      <div className="flex gap-3">
                        {selectedOrder.status === 'pending' && (
                          <Button onClick={() => handleCancelOrder(selectedOrder.order_id)} disabled={actionLoading}
                            className="bg-red-50 text-red-600 hover:bg-red-100 border-none rounded-2xl h-12 px-6 font-black shadow-sm">
                            Cancel Order
                          </Button>
                        )}
                        {['out_for_delivery', 'delivered'].includes(selectedOrder.status) && (
                          <Button onClick={() => handleConfirmReceipt(selectedOrder.order_id)} disabled={actionLoading}
                            className="bg-teal-500 hover:bg-teal-600 text-white border-none rounded-2xl h-12 px-8 font-black shadow-xl shadow-teal-100 animate-pulse">
                            Confirm Receipt
                          </Button>
                        )}
                        {selectedOrder.status === 'completed' && (
                           <Badge className="bg-green-500 text-white border-none px-6 py-2.5 rounded-full font-black text-xs uppercase tracking-widest shadow-lg shadow-green-100">
                             COMPLETED
                           </Badge>
                        )}
                      </div>
                    </div>

                    {/* Progress Stepper */}
                    <div className="relative mb-20 px-4">
                      <div className="absolute top-10 left-8 right-8 h-1.5 bg-gray-100 rounded-full">
                        <div className="h-full bg-teal-500 transition-all duration-1000 ease-out rounded-full shadow-[0_0_10px_rgba(20,184,166,0.5)]"
                          style={{ width: `${(Math.min(getStepIndex(selectedOrder.status), 4) / 4) * 100}%` }} />
                      </div>

                      <div className="flex items-start justify-between relative z-10">
                        {STATUS_STEPS.map((step) => {
                          const completed = getStepIndex(step.status) <= getStepIndex(selectedOrder.status);
                          const active    = step.status === selectedOrder.status;
                          return (
                            <div key={step.status} className="flex flex-col items-center group" style={{ width: '20%' }}>
                              <div className={`w-16 h-16 md:w-20 md:h-20 rounded-3xl flex items-center justify-center mb-5 transition-all duration-500 ${
                                completed ? 'bg-teal-500 text-white shadow-xl shadow-teal-100 scale-110' : 'bg-gray-100 text-gray-400'
                              } ${active ? 'ring-4 ring-teal-50 ring-offset-4' : ''}`}>
                                {step.icon}
                              </div>
                              <h3 className={`font-black mb-1 text-[10px] md:text-sm tracking-tight ${completed ? 'text-gray-900' : 'text-gray-400'}`}>
                                {step.label}
                              </h3>
                              <p className="hidden md:block text-[8px] text-gray-400 text-center max-w-[80px] leading-tight font-medium uppercase tracking-tighter">{step.description}</p>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Order Summary */}
                    <div className="space-y-4 pt-8 border-t border-gray-50">
                      <div className="flex items-center justify-between mb-6">
                        <h3 className="text-xs font-black uppercase tracking-widest text-gray-400">Items Ordered</h3>
                        <Badge variant="outline" className="rounded-full px-3">{selectedOrder.items?.length || 0} Items</Badge>
                      </div>
                      <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                        {selectedOrder.items?.map((item: any, i: number) => (
                          <div key={i} className="flex items-center justify-between py-4 group hover:bg-gray-50 px-4 rounded-2xl transition-colors">
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center text-xl">🛍️</div>
                              <div>
                                <p className="font-black text-gray-900 tracking-tight">{item.product_name}</p>
                                <p className="text-xs font-bold text-gray-400">Rs. {item.unit_price} × {item.quantity}</p>
                              </div>
                            </div>
                            <span className="font-black text-gray-900">Rs. {item.unit_price * item.quantity}</span>
                          </div>
                        ))}
                      </div>

                      <div className="mt-8 pt-8 border-t border-gray-100 space-y-4">
                        <div className="flex justify-between text-gray-500 font-bold px-4 text-sm">
                          <span>Subtotal</span>
                          <span>Rs. {Number(selectedOrder.total_price) - Number(selectedOrder.delivery_fee || 0)}</span>
                        </div>
                        <div className="flex justify-between text-gray-500 font-bold px-4 text-sm">
                          <span>Delivery Fee</span>
                          <span>Rs. {selectedOrder.delivery_fee || 0}</span>
                        </div>
                        <div className="flex justify-between text-2xl font-black text-gray-900 pt-4 px-4 border-t border-gray-50">
                          <span>Total Paid</span>
                          <span className="text-teal-500">Rs. {selectedOrder.total_price}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className={`bg-white rounded-3xl shadow-sm border p-16 text-center animate-in zoom-in duration-500 ${selectedOrder.status === 'rejected' ? 'border-red-100' : 'border-gray-200'}`}>
                    <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 ${selectedOrder.status === 'rejected' ? 'bg-red-50 text-red-500' : 'bg-gray-50 text-gray-500'}`}>
                      {selectedOrder.status === 'rejected' ? <X className="w-12 h-12" /> : <ShoppingBag className="w-12 h-12" />}
                    </div>
                    <h2 className="text-3xl font-black text-gray-900 mb-2 tracking-tight">Order {selectedOrder.status.charAt(0).toUpperCase() + selectedOrder.status.slice(1)}</h2>
                    <p className="text-gray-500 font-medium max-w-sm mx-auto mb-8">
                      {selectedOrder.status === 'rejected' 
                        ? 'The vendor was unable to fulfill this order. Any payment will be refunded.'
                        : 'This order has been cancelled by you. We hope to serve you again!'}
                    </p>
                    <Button onClick={handleRefresh} className="bg-gray-900 hover:bg-gray-800 text-white rounded-2xl h-14 px-8 font-black transition-all">
                      Check for Updates
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}