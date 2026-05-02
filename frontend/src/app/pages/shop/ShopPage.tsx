// frontend/src/app/pages/shop/ShopPage.tsx
import { useEffect } from 'react';
import { useParams, Link } from 'react-router';
import { Store, ChevronRight, ShoppingCart, Info } from 'lucide-react';
import { Footer } from '../../components/Footer';
import { Button } from '../../components/ui/button';
import { useCart } from '../../context/CartContext';
import { useShop } from '../../hooks/useShop';
import { useShopParams } from '../../hooks/useShopParams';

// Atomic Components
import { ShopHero } from './components/ShopHero';
import { CategoryNavigation } from './components/CategoryNavigation';
import { ProductGrid } from './components/ProductGrid';
import { ShopTrustSignals } from './components/ShopTrustSignals';
import { ShopSearchBar } from './components/ShopSearchBar';

export function ShopPage() {
  const { shopId } = useParams();
  const { items, totalPrice, totalItems: cartTotal } = useCart();

  // ── Production-Grade State (URL is Source of Truth) ──
  const { page, category, search, updateParams } = useShopParams();

  // ── Data Layer (React Query with Signal support) ──
  const { 
    data, 
    isLoading, 
    isError, 
    error 
  } = useShop({
    shopId:   shopId!,
    page,
    category,
    search,
  });

  // ── UX Consistency: Scroll to top on navigation ──
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [page, category]);

  // ── Loading & Error States ──
  if (isLoading && !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-12 h-12 border-4 border-slate-900 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (isError || !data?.shop) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="text-center bg-white p-12 rounded-[40px] shadow-2xl border border-gray-100 max-w-md mx-auto">
          <Store className="w-12 h-12 text-gray-300 mx-auto mb-6" />
          <h2 className="text-3xl font-black text-slate-900 mb-2">Shop not found</h2>
          <p className="text-gray-500 mb-8 font-medium">{(error as Error)?.message || 'This store might have moved.'}</p>
          <Link to="/dashboard">
            <Button className="bg-slate-900 text-white rounded-2xl h-14 px-8 font-black w-full shadow-xl shadow-slate-200">
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const { shop, products, pagination } = data;
  const categories = ['All', 'Groceries', 'Bakery', 'Pharmacy', 'Dairy', 'Stationery', 'Fruits & Vegetables'];

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans selection:bg-teal-100">
      <ShopHero shop={shop} />
      
      <ShopTrustSignals />

      <main className="max-w-7xl mx-auto px-6 lg:px-12 py-16 flex-1 w-full space-y-16">
        <section className="space-y-8 bg-slate-50/50 p-8 rounded-[40px] border border-slate-100">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-200/60 pb-8">
            <div className="space-y-1">
              <h2 className="text-xs font-black uppercase tracking-[0.3em] text-slate-400">Shop Collection</h2>
              <p className="text-2xl font-heading font-black text-slate-900 tracking-tight italic">
                {category === 'All' ? 'All Products' : (
                  <>
                    {category} <span className="text-slate-300 font-medium">({pagination.totalProducts})</span>
                  </>
                )}
              </p>
            </div>
            <ShopSearchBar 
              initialValue={search} 
              onSearch={(val) => updateParams({ search: val })} 
              totalProducts={pagination.totalProducts} 
            />
          </div>
          
          <CategoryNavigation 
            categories={categories}
            selectedCategory={category}
            onSelect={(cat) => updateParams({ category: cat })}
            totalItems={pagination.totalProducts}
          />
        </section>

        <ProductGrid 
          products={products}
          shopId={shopId!}
          shopName={shop.shop_name}
          deliveryFee={shop.delivery_fee}
          pagination={pagination}
          currentPage={page}
          onPageChange={(p) => updateParams({ page: p })}
          isLoading={isLoading}
        />

        {/* ── Brand Story Section ── */}
        <section className="bg-slate-900 rounded-[60px] p-12 md:p-24 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-3 px-4 py-2 bg-white/10 rounded-full text-white/70 text-xs font-black uppercase tracking-widest border border-white/10">
                <Info className="w-4 h-4" /> About the Shop
              </div>
              <h2 className="text-5xl md:text-6xl font-heading font-black tracking-tight leading-tight">
                Quality & Trust <br/> in Every Order.
              </h2>
              <p className="text-xl text-white/60 leading-relaxed font-medium">
                {shop.description || "We take pride in serving our neighborhood with the best products."}
              </p>
            </div>
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[40px] p-10 space-y-8">
              <h3 className="text-2xl font-black tracking-tight">Need help with an order?</h3>
              <div className="space-y-4">
                 <button className="w-full h-16 bg-white text-slate-900 rounded-2xl font-black flex items-center justify-center gap-3 hover:bg-slate-100 transition-colors">
                   Chat with Shop <ChevronRight className="w-5 h-5" />
                 </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      {/* ── Floating Cart Bar ── */}
      {cartTotal > 0 && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 w-full max-w-2xl px-6 animate-in slide-in-from-bottom-10 duration-500">
          <div className="bg-slate-900 text-white rounded-[32px] p-4 shadow-[0_20px_50px_rgba(0,0,0,0.3)] border border-white/10 flex items-center justify-between backdrop-blur-xl">
            <div className="flex items-center gap-6 px-4">
              <div className="relative">
                <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">
                  <ShoppingCart className="w-6 h-6 text-white" />
                </div>
                <div className="absolute -top-2 -right-2 w-6 h-6 bg-teal-500 text-white rounded-full flex items-center justify-center text-[10px] font-black border-2 border-slate-900">
                  {cartTotal}
                </div>
              </div>
              <div className="flex flex-col">
                <p className="text-[10px] font-black uppercase tracking-widest text-white/40">Total Amount</p>
                <p className="text-xl font-heading font-black italic tracking-tight">Rs. {totalPrice}</p>
              </div>
            </div>
            <Link to="/cart">
              <Button className="bg-white text-slate-900 hover:bg-slate-100 rounded-2xl h-14 px-8 font-black text-sm flex items-center gap-3 transition-all active:scale-95 shadow-xl shadow-white/5">
                View Cart & Checkout <ChevronRight className="w-5 h-5" />
              </Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
