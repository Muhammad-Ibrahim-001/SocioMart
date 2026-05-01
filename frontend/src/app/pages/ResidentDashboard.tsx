// app/pages/ResidentDashboard.tsx
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Search, Star, ArrowRight, Store, RefreshCw, ChevronLeft, ChevronRight, AlertCircle } from 'lucide-react';
import { Footer } from '../components/Footer';
import { Button } from '../components/ui/button';
import { Badge }  from '../components/ui/badge';
import { useDebounce } from '../hooks/useDebounce';

const CATEGORY_MAP = [
  { name: 'All', icon: '🏪' },
  { name: 'Groceries', icon: '🛒' },
  { name: 'Bakery', icon: '🥖' },
  { name: 'Pharmacy', icon: '💊' },
  { name: 'Dairy', icon: '🥛' },
  { name: 'General Store', icon: '🏬' },
  { name: 'Stationery', icon: '✏️' },
  { name: 'Fruits & Vegetables', icon: '🍎' },
  { name: 'Other', icon: '📦' }
];

// 1. Memoized Shop Card to prevent re-renders on every keystroke
const ShopCard = React.memo(({ shop }: { shop: any }) => (
  <div className="bg-white rounded-3xl shadow-sm hover:shadow-2xl hover:-translate-y-1 transition-all duration-500 overflow-hidden border border-gray-100 group will-change-transform">
    <div className="h-52 bg-gray-100 relative overflow-hidden">
      {shop.shop_image ? (
        <img 
          src={shop.shop_image} 
          alt={shop.shop_name} 
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 will-change-transform" 
          loading="lazy"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-teal-50 to-blue-50 flex items-center justify-center">
          <Store className="w-16 h-16 text-teal-200" />
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-60" />
      <div className="absolute top-4 left-4 flex gap-2">
        {shop.is_open !== undefined && (
          <Badge className={`${shop.is_open ? 'bg-green-500' : 'bg-red-500'} text-white border-none shadow-lg px-3 py-1 flex items-center gap-1.5`}>
            <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            {shop.is_open ? 'Open' : 'Closed'}
          </Badge>
        )}
      </div>
      <div className="absolute top-4 right-4">
        <Badge className="bg-white/95 text-teal-700 backdrop-blur-md border-none shadow-xl font-bold">
          {shop.shop_category}
        </Badge>
      </div>
    </div>
    <div className="p-6">
      <h3 className="text-xl font-black text-gray-900 mb-2 group-hover:text-teal-600 transition-colors tracking-tight">
        {shop.shop_name}
      </h3>
      <p className="text-gray-500 text-sm mb-6 line-clamp-2 h-10 leading-relaxed">
        {shop.description || 'Local society shop providing quality products and services to residents.'}
      </p>
      <div className="flex items-center justify-between mb-8 pt-4 border-t border-gray-50">
        <div className="flex items-center space-x-1">
          <Star className={`w-5 h-5 ${shop.avg_rating > 0 ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
          <span className="font-black text-gray-900">
            {shop.avg_rating > 0 ? shop.avg_rating.toFixed(1) : 'New'}
          </span>
        </div>
        <div className="text-xs font-bold uppercase tracking-widest text-gray-400">
          <span className="text-teal-500">{shop.product_count}</span> Items
        </div>
      </div>
      <Link to={`/shop/${shop.vendor_id}`}>
        <Button className="w-full bg-teal-500 hover:bg-teal-600 text-white rounded-2xl py-7 shadow-xl shadow-teal-100 hover:shadow-teal-200 transition-all font-bold text-lg">
          Visit Shop <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
        </Button>
      </Link>
    </div>
  </div>
));

// 2. Skeleton Component
const SkeletonCard = () => (
  <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden animate-pulse">
    <div className="h-52 bg-gray-200" />
    <div className="p-6 space-y-4">
      <div className="h-7 bg-gray-200 rounded-lg w-3/4" />
      <div className="space-y-2">
        <div className="h-4 bg-gray-200 rounded-md w-full" />
        <div className="h-4 bg-gray-200 rounded-md w-5/6" />
      </div>
      <div className="flex justify-between items-center pt-4">
        <div className="h-5 bg-gray-200 rounded-md w-1/4" />
        <div className="h-5 bg-gray-200 rounded-md w-1/4" />
      </div>
      <div className="h-14 bg-gray-200 rounded-2xl w-full" />
    </div>
  </div>
);

export function ResidentDashboard() {
  const [searchParams] = useSearchParams();
  
  // State initialization optimized
  const [shops,            setShops]            = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading,          setLoading]          = useState(true);
  const [error,            setError]            = useState<string | null>(null);
  const [pagination,       setPagination]       = useState({ page: 1, limit: 12, total: 0, pages: 1 });

  // Sync with Navbar search
  const urlSearch = searchParams.get('search') || '';
  const debouncedSearch = useDebounce(urlSearch, 400);
  
  // Memoized user data to avoid redundant parsing
  const user = useMemo(() => JSON.parse(localStorage.getItem('user') || '{}'), []);

  // Memoized greeting
  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'morning';
    if (hour < 18) return 'afternoon';
    return 'evening';
  }, []);

  const fetchShops = useCallback(async (pageToFetch: number) => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem('token');
      
      const params = new URLSearchParams({
        search: debouncedSearch,
        category: selectedCategory,
        page: pageToFetch.toString(),
        limit: '12' // Hardcoded to avoid dependency on pagination state
      });

      console.log('[FETCH]', params.toString());
      const res = await fetch(`http://localhost:5000/api/resident/shops?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      const data = await res.json();
      if (data.success) {
        setShops(data.shops);
        setPagination(data.pagination);
      } else {
        throw new Error(data.message || 'Failed to fetch shops');
      }
    } catch (err: any) {
      setError(err.message || 'Could not connect to the server.');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, selectedCategory]);

  useEffect(() => {
    fetchShops(1);
  }, [fetchShops]);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= pagination.pages) {
      fetchShops(newPage);
    }
  };

  const pageRange = useMemo(() => {
    const { page, pages } = pagination;
    const range: (number | string)[] = [];
    if (pages <= 5) {
      for (let i = 1; i <= pages; i++) range.push(i);
    } else {
      range.push(1);
      if (page > 3) range.push('...');
      const start = Math.max(2, page - 1);
      const end = Math.min(pages - 1, page + 1);
      for (let i = start; i <= end; i++) range.push(i);
      if (page < pages - 2) range.push('...');
      range.push(pages);
    }
    return [...new Set(range)];
  }, [pagination.page, pagination.pages]);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <section className="bg-gradient-to-b from-teal-50 to-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
          <p className="text-teal-600 font-bold tracking-tight mb-2">
            Good {greeting}, {user.full_name || 'Resident'} 👋
          </p>
          <h1 className="text-4xl md:text-5xl font-black text-gray-900 mb-8 tracking-tight">
            Discover Local Shops
          </h1>

          <div className="flex items-center gap-3 overflow-x-auto pb-4 scrollbar-hide">
            {CATEGORY_MAP.map((cat) => (
              <button 
                key={cat.name} 
                onClick={() => setSelectedCategory(cat.name)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full whitespace-nowrap transition-all duration-300 font-medium text-sm border ${
                  selectedCategory === cat.name 
                  ? 'bg-teal-500 text-white border-teal-500 shadow-lg shadow-teal-100 scale-105' 
                  : 'bg-white text-gray-600 border-gray-200 hover:border-teal-200 hover:bg-teal-50/30'
                }`}
              >
                <span>{cat.icon}</span>
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-1 w-full">
        {error ? (
          <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-red-100 max-w-2xl mx-auto">
            <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">Oops! Something went wrong</h3>
            <Button onClick={() => fetchShops(1)} className="bg-teal-500 hover:bg-teal-600 px-8 py-6 rounded-2xl">
              <RefreshCw className="w-4 h-4 mr-2" /> Retry
            </Button>
          </div>
        ) : (
          <>
            <div className="mb-8">
              <h2 className="text-2xl font-black text-gray-900 mb-2">
                {loading ? 'Finding' : pagination.total} {selectedCategory === 'All' ? 'All Shops' : `shops in ${selectedCategory}`}
              </h2>
              <div className="h-1 w-20 bg-teal-500 rounded-full" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {loading ? (
                [...Array(6)].map((_, i) => <SkeletonCard key={i} />)
              ) : shops.length > 0 ? (
                shops.map((shop) => <ShopCard key={shop.vendor_id} shop={shop} />)
              ) : (
                <div className="col-span-full text-center py-20 bg-white rounded-3xl border-2 border-dashed border-gray-200">
                  <div className="inline-flex items-center justify-center w-24 h-24 bg-gray-50 rounded-full mb-6">
                    <Search className="w-12 h-12 text-gray-300" />
                  </div>
                  <h3 className="text-2xl font-black text-gray-900 mb-2">No shops found</h3>
                  <p className="text-gray-500 max-w-sm mx-auto px-4">Try adjusting your filters to find what you're looking for.</p>
                </div>
              )}
            </div>

            {pagination.pages > 1 && (
              <div className="mt-20 flex items-center justify-center gap-2">
                <Button 
                  variant="ghost" 
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page === 1}
                  className="rounded-xl hover:bg-teal-50 text-gray-400 hover:text-teal-600 h-12 w-12"
                >
                  <ChevronLeft className="w-6 h-6" />
                </Button>
                
                <div className="flex items-center gap-1.5">
                  {pageRange.map((p, idx) => (
                    p === '...' ? (
                      <span key={`dots-${idx}`} className="px-2 text-gray-400 font-black">...</span>
                    ) : (
                      <button
                        key={p}
                        onClick={() => handlePageChange(Number(p))}
                        className={`w-12 h-12 rounded-2xl font-black transition-all duration-300 ${
                          pagination.page === p
                          ? 'bg-teal-500 text-white shadow-xl shadow-teal-100 scale-110'
                          : 'bg-white text-gray-500 hover:bg-teal-50 hover:text-teal-600 border border-gray-100'
                        }`}
                      >
                        {p}
                      </button>
                    )
                  ))}
                </div>

                <Button 
                  variant="ghost" 
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page === pagination.pages}
                  className="rounded-xl hover:bg-teal-50 text-gray-400 hover:text-teal-600 h-12 w-12"
                >
                  <ChevronRight className="w-6 h-6" />
                </Button>
              </div>
            )}
          </>
        )}
      </section>

      <Footer />
    </div>
  );
}