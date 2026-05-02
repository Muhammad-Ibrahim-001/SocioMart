import { useState } from 'react';
import { Link } from 'react-router';
import { ArrowLeft, Star, Truck, Clock, MessageSquare } from 'lucide-react';
import { Badge } from '../../../components/ui/badge';
import { ShopReviewsModal } from './ShopReviewsModal';
import { getAssetUrl } from '../../../utils/apiClient';

interface ShopHeroProps {
  shop: any;
}

export function ShopHero({ shop }: ShopHeroProps) {
  const [isReviewsOpen, setIsReviewsOpen] = useState(false);

  // Use API-driven theme colors with fallbacks
  const primaryColor = shop.primary_color || '#0F172A';
  const secondaryColor = shop.secondary_color || '#111827';

  const avgRating = shop.avg_rating || 0;
  const totalReviews = shop.total_reviews || 0;

  return (
    <>
      <section className="relative min-h-[500px] flex items-center overflow-hidden">
        {/* Background Layer */}
        <div className="absolute inset-0 z-0">
          {shop.shop_image ? (
            <img src={getAssetUrl(shop.shop_image)} alt={shop.shop_name} className="w-full h-full object-cover animate-in fade-in duration-1000" />
          ) : (
            <div 
              className="w-full h-full animate-pulse duration-[5000ms]" 
              style={{ background: `linear-gradient(to bottom right, ${primaryColor}, ${secondaryColor})` }}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent" />
          <div className="absolute inset-0 bg-slate-900/10 backdrop-blur-[1px]" />
        </div>

        {/* Content Layer */}
        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12 py-24 w-full text-white">
          <Link to="/dashboard" className="inline-flex items-center text-white/70 hover:text-white mb-12 font-bold group transition-all bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/10">
            <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" /> Back to Shops
          </Link>
          
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-12">
            <div className="flex-1 space-y-6">
              <div className="flex flex-wrap items-center gap-3">
                <Badge className="bg-white/20 text-white border-none backdrop-blur-xl px-4 py-1.5 font-black text-[10px] uppercase tracking-[0.2em]">
                  {shop.shop_category}
                </Badge>
                
                {/* Rating Badge */}
                <button 
                  onClick={() => setIsReviewsOpen(true)}
                  className="flex items-center gap-2 px-3 py-1.5 bg-amber-400/90 hover:bg-amber-400 backdrop-blur-md rounded-full text-slate-900 shadow-lg transition-all active:scale-95"
                >
                  <Star className="w-3.5 h-3.5 fill-slate-900" />
                  <span className="font-black text-xs uppercase tracking-wider">
                    {avgRating > 0 ? `${avgRating.toFixed(1)} (${totalReviews} Reviews)` : 'No Reviews'}
                  </span>
                </button>

                <div className="flex items-center gap-2 px-3 py-1.5 bg-white/10 backdrop-blur-md rounded-full text-white border border-white/10">
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span className="font-black text-xs uppercase tracking-wider">Top Choice</span>
                </div>
              </div>
              
              <h1 className="text-6xl md:text-8xl font-heading font-black tracking-tighter drop-shadow-2xl leading-[0.9]">
                {shop.shop_name}
              </h1>
              
              <p className="text-xl text-white/80 font-medium max-w-2xl leading-relaxed drop-shadow-md">
                {shop.description || 'Premium shopping experience with hand-picked quality products delivered to your doorstep.'}
              </p>
            </div>

            <div className="lg:w-80 flex-shrink-0">
               <div className="p-8 bg-white/10 backdrop-blur-2xl rounded-[40px] border border-white/20 shadow-[0_20px_50px_rgba(0,0,0,0.3)] space-y-6">
                  <div className="flex items-center gap-5">
                    <div className="w-14 h-14 bg-white text-slate-900 rounded-2xl flex items-center justify-center shadow-inner">
                      <Truck className="w-7 h-7" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/50">Average Delivery</p>
                      <p className="text-lg font-black tracking-tight">{shop.avg_delivery_time || 20} Mins</p>
                    </div>
                  </div>
                  <div className="h-px bg-white/10 w-full" />
                  <div className="flex items-center gap-5">
                    <div className="w-14 h-14 bg-white/10 text-white rounded-2xl flex items-center justify-center border border-white/10">
                      <Clock className="w-7 h-7" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/50">Status</p>
                      <p className="text-lg font-black tracking-tight flex items-center gap-2">
                        {shop.isOpen ? 'Open Now' : 'Closed Now'} 
                        <div className={`w-2 h-2 rounded-full ${shop.isOpen ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`} />
                      </p>
                    </div>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </section>

      {isReviewsOpen && (
        <ShopReviewsModal 
          shopId={shop.vendor_id}
          shopName={shop.shop_name}
          avgRating={avgRating}
          totalReviews={totalReviews}
          onClose={() => setIsReviewsOpen(false)}
        />
      )}
    </>
  );
}
