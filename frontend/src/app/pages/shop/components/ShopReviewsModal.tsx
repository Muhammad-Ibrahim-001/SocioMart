import { useState } from 'react';
import { X, Star, User, Calendar, MessageSquare, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { useShopReviews, useAddReview } from '../../../hooks/useShopReviews';
import { Button } from '../../../components/ui/button';
import { toast } from 'sonner';

interface ShopReviewsModalProps {
  shopId: string;
  shopName: string;
  avgRating: number;
  totalReviews: number;
  onClose: () => void;
}

export function ShopReviewsModal({ shopId, shopName, avgRating, totalReviews, onClose }: ShopReviewsModalProps) {
  const [page, setPage] = useState(1);
  const [isWriting, setIsWriting] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [hoverRating, setHoverRating] = useState(0);

  const { data, isLoading } = useShopReviews(shopId, page);
  const addReview = useAddReview(shopId);

  const handleSubmit = async () => {
    try {
      await addReview.mutateAsync({ rating, comment });
      toast.success('Review submitted successfully!');
      setIsWriting(false);
      setComment('');
      setRating(5);
    } catch (err: any) {
      toast.error(err.message || 'Failed to submit review');
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300" onClick={onClose} />
      
      {/* Modal Content */}
      <div className="relative bg-white w-full max-w-2xl rounded-[40px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-300">
        
        {/* Header */}
        <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">Customer Reviews</h2>
            <p className="text-slate-500 font-medium text-sm">{shopName}</p>
          </div>
          <button 
            onClick={onClose}
            className="w-12 h-12 bg-white border border-slate-100 rounded-2xl flex items-center justify-center text-slate-400 hover:text-slate-900 hover:border-slate-200 transition-all"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Reviews Body */}
        <div className="flex-1 overflow-y-auto p-8 space-y-8">
          {/* Summary Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 bg-slate-900 text-white p-8 rounded-[32px] shadow-xl">
             <div className="flex flex-col items-center justify-center border-r border-white/10 sm:pr-8">
                <span className="text-6xl font-heading font-black tracking-tighter italic">{avgRating ? avgRating.toFixed(1) : '0.0'}</span>
                <div className="flex items-center gap-1 my-2">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`w-4 h-4 ${i < Math.floor(avgRating) ? 'fill-amber-400 text-amber-400' : 'text-white/20'}`} />
                  ))}
                </div>
                <span className="text-xs font-black uppercase tracking-widest text-white/40">{totalReviews} Reviews</span>
             </div>
             <div className="flex flex-col justify-center gap-4">
                <div className="space-y-1">
                  <h3 className="text-lg font-black tracking-tight">Shop Reputation</h3>
                  <p className="text-[10px] text-white/40 font-black uppercase tracking-widest leading-relaxed">
                    Trusted by {totalReviews}+ neighbors.
                  </p>
                </div>
                <Button 
                  onClick={() => setIsWriting(!isWriting)}
                  className={`h-12 rounded-2xl font-black transition-all ${
                    isWriting 
                    ? 'bg-white/10 text-white border border-white/20' 
                    : 'bg-white text-slate-900 hover:bg-slate-100 shadow-lg shadow-white/5'
                  }`}
                >
                  {isWriting ? 'Cancel Review' : 'Write a Review'}
                </Button>
             </div>
          </div>

          {/* Writing Form */}
          {isWriting && (
            <div className="bg-slate-50 border border-slate-100 rounded-[32px] p-8 space-y-6 animate-in slide-in-from-top-4 duration-500">
               <div className="space-y-4">
                 <div className="flex flex-col items-center gap-2">
                   <p className="text-xs font-black uppercase tracking-widest text-slate-400">Rate your experience</p>
                   <div className="flex items-center gap-2">
                     {[1, 2, 3, 4, 5].map((num) => (
                       <button
                         key={num}
                         onMouseEnter={() => setHoverRating(num)}
                         onMouseLeave={() => setHoverRating(0)}
                         onClick={() => setRating(num)}
                         className="transition-transform active:scale-90"
                       >
                         <Star 
                           className={`w-10 h-10 transition-all ${
                             num <= (hoverRating || rating) 
                             ? 'fill-amber-400 text-amber-400' 
                             : 'text-slate-200'
                           }`} 
                         />
                       </button>
                     ))}
                   </div>
                 </div>

                 <div className="space-y-2">
                   <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Your thoughts</label>
                   <textarea 
                     value={comment}
                     onChange={(e) => setComment(e.target.value)}
                     placeholder="Tell others about your experience..."
                     className="w-full min-h-[120px] bg-white border border-slate-200 rounded-3xl p-6 text-sm font-medium focus:ring-4 focus:ring-slate-900/5 focus:border-slate-900 outline-none transition-all resize-none"
                   />
                 </div>

                 <Button 
                   onClick={handleSubmit}
                   disabled={addReview.isPending}
                   className="w-full h-16 bg-slate-900 text-white rounded-2xl font-black text-sm flex items-center justify-center gap-3 shadow-xl shadow-slate-200 disabled:opacity-50"
                 >
                   {addReview.isPending ? (
                     <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                   ) : (
                     <>Submit Review <Send className="w-4 h-4" /></>
                   )}
                 </Button>
               </div>
            </div>
          )}

          {/* Review List */}
          <div className="space-y-6">
            {isLoading ? (
              [...Array(3)].map((_, i) => (
                <div key={i} className="animate-pulse space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-slate-100 rounded-full" />
                    <div className="h-4 bg-slate-100 rounded w-24" />
                  </div>
                  <div className="h-20 bg-slate-50 rounded-3xl" />
                </div>
              ))
            ) : data?.reviews?.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-200">
                  <MessageSquare className="w-8 h-8" />
                </div>
                <p className="text-slate-400 font-bold uppercase text-xs tracking-widest">No reviews yet</p>
                <p className="text-slate-400 text-xs mt-2 italic">Be the first to share your experience!</p>
              </div>
            ) : (
              data?.reviews.map((review: any) => (
                <div key={review.id} className="group p-6 bg-slate-50 hover:bg-white border border-transparent hover:border-slate-100 rounded-[32px] transition-all duration-300">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-white border border-slate-100 rounded-full flex items-center justify-center text-slate-400">
                        <User className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm font-black text-slate-900 tracking-tight">{review.author}</p>
                        <div className="flex items-center gap-1 mt-0.5">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className={`w-2.5 h-2.5 ${i < review.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} />
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      <Calendar className="w-3 h-3" />
                      {new Date(review.date).toLocaleDateString()}
                    </div>
                  </div>
                  <p className="text-slate-600 text-sm font-medium leading-relaxed italic">
                    "{review.comment}"
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Footer / Pagination */}
        {data?.pagination && data.pagination.totalPages > 1 && !isWriting && (
          <div className="p-6 border-t border-slate-100 bg-slate-50/30 flex items-center justify-center gap-2">
            {[...Array(data.pagination.totalPages)].map((_, i) => (
              <button
                key={i}
                onClick={() => setPage(i + 1)}
                className={`w-10 h-10 rounded-xl font-black text-xs transition-all ${
                  page === i + 1 
                  ? 'bg-slate-900 text-white shadow-lg' 
                  : 'bg-white text-slate-400 hover:text-slate-900 border border-slate-100'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
