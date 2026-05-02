import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  DollarSign, 
  ShoppingBag, 
  AlertTriangle, 
  ArrowUpRight,
  PieChart as PieChartIcon,
  Package
} from 'lucide-react';
import { apiClient } from '../../utils/apiClient';

interface ProductStat {
  name: string;
  totalQty: number;
  revenue: number;
}

interface LowStock {
  name: string;
  stock: number;
}

interface InsightData {
  grossRevenue: number;
  avgOrderValue: number;
  totalOrders: number;
  commissionRate: number;
  netRevenue: number;
  topProducts: ProductStat[];
  lowStock: LowStock[];
}

const InsightsPage: React.FC = () => {
  const [data, setData] = useState<InsightData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInsights();
  }, []);

  const fetchInsights = async () => {
    try {
      const res = await apiClient('/vendor/insights');
      if (res.success) {
        setData(res.insights);
      }
    } catch (err) {
      console.error('Failed to fetch insights', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-8 text-center">Loading Business Intelligence...</div>;
  if (!data) return <div className="p-8 text-center text-red-500">Failed to load analytics.</div>;

  return (
    <div className="p-4 md:p-8 space-y-8 animate-in fade-in duration-500">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Business Insights</h1>
          <p className="text-gray-500">Track your store's performance and financial health.</p>
        </div>
        <button 
          onClick={fetchInsights}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          title="Refresh Data"
        >
          <TrendingUp className="w-5 h-5 text-indigo-600" />
        </button>
      </header>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Gross Revenue" 
          value={`Rs. ${data.grossRevenue.toLocaleString()}`} 
          icon={<DollarSign className="w-6 h-6 text-emerald-600" />}
          color="emerald"
          subtitle="Total before commission"
        />
        <StatCard 
          title="Net Earnings" 
          value={`Rs. ${data.netRevenue.toLocaleString()}`} 
          icon={<ArrowUpRight className="w-6 h-6 text-blue-600" />}
          color="blue"
          subtitle={`After ${data.commissionRate}% platform fee`}
        />
        <StatCard 
          title="Avg. Order Value" 
          value={`Rs. ${data.avgOrderValue.toFixed(0)}`} 
          icon={<PieChartIcon className="w-6 h-6 text-purple-600" />}
          color="purple"
          subtitle="Revenue per customer"
        />
        <StatCard 
          title="Total Sales" 
          value={data.totalOrders.toString()} 
          icon={<ShoppingBag className="w-6 h-6 text-orange-600" />}
          color="orange"
          subtitle="Completed orders"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Top Products */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 mb-6">
            <TrendingUp className="w-5 h-5 text-indigo-600" />
            <h2 className="text-xl font-semibold">Best Sellers</h2>
          </div>
          <div className="space-y-4">
            {data.topProducts.map((product, idx) => (
              <div key={idx} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                <div className="flex items-center gap-4">
                  <span className="w-8 h-8 flex items-center justify-center bg-indigo-100 text-indigo-700 rounded-lg font-bold text-sm">
                    {idx + 1}
                  </span>
                  <div>
                    <p className="font-medium text-gray-900">{product.name}</p>
                    <p className="text-xs text-gray-500">{product.totalQty} units sold</p>
                  </div>
                </div>
                <p className="font-semibold text-gray-900">Rs. {product.revenue.toLocaleString()}</p>
              </div>
            ))}
            {data.topProducts.length === 0 && (
              <p className="text-center text-gray-400 py-8 italic">No sales data yet.</p>
            )}
          </div>
        </div>

        {/* Operational Alerts */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 mb-6">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            <h2 className="text-xl font-semibold">Inventory Health</h2>
          </div>
          <div className="space-y-3">
            {data.lowStock.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between p-4 border border-amber-100 bg-amber-50 rounded-xl">
                <div className="flex items-center gap-3">
                  <Package className="w-5 h-5 text-amber-600" />
                  <p className="font-medium text-amber-900">{item.name}</p>
                </div>
                <div className="px-3 py-1 bg-white text-amber-700 rounded-full text-xs font-bold shadow-sm">
                  Only {item.stock} left
                </div>
              </div>
            ))}
            {data.lowStock.length === 0 && (
              <div className="text-center py-12">
                <div className="inline-block p-4 bg-emerald-50 rounded-full mb-4">
                  <ShoppingBag className="w-8 h-8 text-emerald-500" />
                </div>
                <p className="text-emerald-800 font-medium">All products are well stocked!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ 
  title: string; 
  value: string; 
  icon: React.ReactNode; 
  color: string;
  subtitle: string;
}> = ({ title, value, icon, color, subtitle }) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
    <div className={`w-12 h-12 bg-${color}-50 rounded-xl flex items-center justify-center mb-4`}>
      {icon}
    </div>
    <h3 className="text-gray-500 text-sm font-medium">{title}</h3>
    <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
    <p className="text-xs text-gray-400 mt-2">{subtitle}</p>
  </div>
);

export default InsightsPage;
