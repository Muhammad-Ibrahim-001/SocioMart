// frontend/src/app/pages/shop/components/ProductGrid.tsx
import { Image as ImageIcon } from 'lucide-react';
import { ProductCard } from '../../../components/ProductCard';
import { Button } from '../../../components/ui/button';

interface ProductGridProps {
  products: any[];
  shopId: string;
  shopName: string;
  deliveryFee: number;
  pagination: any;
  currentPage: number;
  onPageChange: (page: number) => void;
  isLoading?: boolean;
}

export function ProductGrid({ 
  products, 
  shopId, 
  shopName, 
  deliveryFee,
  pagination, 
  currentPage, 
  onPageChange,
  isLoading 
}: ProductGridProps) {
  
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 opacity-50">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="aspect-square bg-slate-100 animate-pulse rounded-[40px]" />
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-32 bg-slate-50 rounded-[40px] border-2 border-dashed border-slate-200">
        <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-sm">
          <ImageIcon className="w-10 h-10 text-slate-100" />
        </div>
        <p className="text-slate-400 font-bold text-lg">No products found.</p>
      </div>
    );
  }

  return (
    <section className="space-y-16">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-10">
        {products.map((product) => (
          <ProductCard 
            key={product.product_id} 
            product={product} 
            shopId={shopId} 
            shopName={shopName} 
            deliveryFee={deliveryFee}
          />
        ))}
      </div>

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 pt-8">
          <Button 
            disabled={currentPage <= 1}
            onClick={() => onPageChange(currentPage - 1)}
            variant="outline"
            className="rounded-2xl h-12 px-6 font-black border-slate-200"
          >
            Previous
          </Button>
          <div className="flex gap-2">
            {[...Array(pagination.totalPages)].map((_, i) => (
              <button
                key={i}
                onClick={() => onPageChange(i + 1)}
                className={`w-12 h-12 rounded-xl font-black transition-all ${
                  currentPage === i + 1 
                  ? 'bg-slate-900 text-white shadow-lg' 
                  : 'bg-white text-slate-400 hover:bg-slate-50'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <Button 
            disabled={currentPage >= pagination.totalPages}
            onClick={() => onPageChange(currentPage + 1)}
            className="bg-slate-900 text-white rounded-2xl h-12 px-6 font-black shadow-lg"
          >
            Next
          </Button>
        </div>
      )}
    </section>
  );
}
