// app/components/ProductCard.tsx
import { useState } from 'react';
import { ShoppingCart, Check, Image as ImageIcon } from 'lucide-react';
import { getAssetUrl } from '../utils/apiClient';
import { Badge } from './ui/badge';
import { useCart } from '../context/CartContext';

interface ProductCardProps {
  product: any;
  shopId: string;
  shopName: string;
  deliveryFee: number;
}

export function ProductCard({ product, shopId, shopName, deliveryFee }: ProductCardProps) {
  const { addItem } = useCart();
  const [localQty, setLocalQty] = useState(1);
  const [isAdded,  setIsAdded]  = useState(false);

  const handleIncrement = () => setLocalQty(prev => prev + 1);
  const handleDecrement = () => setLocalQty(prev => Math.max(1, prev - 1));

  const handleAddAction = () => {
    addItem({
      product_id:   product.product_id,
      name:         product.name,
      price:        product.price,
      vendor_id:    parseInt(shopId),
      shop_name:    shopName,
      delivery_fee: deliveryFee,
    });
    // If they added more than 1, we should probably handle it in CartContext.
    // But the current addItem only adds 1 at a time. I'll fix CartContext too if needed.
    // Actually, let's fix addItem to accept quantity or just call it multiple times.
    for (let i = 1; i < localQty; i++) {
      addItem({
        product_id:   product.product_id,
        name:         product.name,
        price:        product.price,
        vendor_id:    parseInt(shopId),
        shop_name:    shopName,
        delivery_fee: deliveryFee,
      });
    }

    // Visual feedback & Reset
    setIsAdded(true);
    setLocalQty(1); 
    setTimeout(() => setIsAdded(false), 1200);
  };

  return (
    <div className="group bg-white rounded-[40px] overflow-hidden transition-all duration-500 flex flex-col h-full border border-slate-100 hover:border-slate-200 hover:shadow-[0_40px_80px_rgba(0,0,0,0.06)]">
      
      {/* Image Container */}
      <div className="aspect-square bg-slate-50 relative overflow-hidden">
        {product.product_image ? (
          <img src={getAssetUrl(product.product_image)} alt={product.name} className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
            <ImageIcon className="w-16 h-16 text-slate-200 group-hover:scale-110 transition-transform duration-1000" />
          </div>
        )}
        
        <div className="absolute top-5 left-5 right-5 flex justify-between items-start pointer-events-none">
           <Badge className="bg-white/90 backdrop-blur-md text-slate-900 border-none shadow-xl px-3 py-1 font-black text-[9px] uppercase tracking-widest">
             {product.category}
           </Badge>
           {!product.in_stock && (
              <div className="bg-slate-900/90 backdrop-blur-md text-white px-4 py-2 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-2xl">
                Sold Out
              </div>
           )}
        </div>
      </div>

      <div className="p-8 flex-1 flex flex-col space-y-6">
        <div className="space-y-2">
          <h3 className="text-2xl font-heading font-black text-slate-900 tracking-tight leading-tight line-clamp-1 group-hover:text-teal-600 transition-colors">
            {product.name}
          </h3>
          <p className="text-sm text-slate-400 font-medium line-clamp-2 leading-relaxed min-h-[40px]">
            {product.description || 'Premium quality product sourced specially for you.'}
          </p>
        </div>

        <div className="mt-auto space-y-5 w-full">
          {/* Price Line */}
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Price</span>
              <span className="text-2xl font-heading font-black text-slate-900 tracking-tighter italic">Rs. {product.price}</span>
            </div>
            
            <div className={`text-[10px] font-black uppercase tracking-[0.2em] ${product.in_stock ? 'text-teal-500' : 'text-slate-300'}`}>
               {product.in_stock ? '● Available' : 'Out of Stock'}
            </div>
          </div>

          {/* Dual-Control Area: Both Always Visible */}
          <div className="space-y-3">
            {/* 1. Permanent Quantity Selector */}
            <div className="flex items-center justify-between bg-slate-50 rounded-2xl p-1 border border-slate-100 h-12">
              <button 
                onClick={handleDecrement}
                aria-label="Decrease quantity"
                disabled={localQty <= 1}
                className="w-10 h-full flex items-center justify-center rounded-xl hover:bg-white transition-all text-slate-400 hover:text-slate-900 disabled:opacity-30 disabled:cursor-not-allowed font-black text-xl"
              >
                −
              </button>
              <div className="flex flex-col items-center select-none">
                <span className="text-[8px] font-black text-slate-400 uppercase tracking-tighter">Set Quantity</span>
                <span className="font-black text-slate-900 text-lg leading-none">{localQty}</span>
              </div>
              <button 
                onClick={handleIncrement}
                aria-label="Increase quantity"
                className="w-10 h-full flex items-center justify-center rounded-xl hover:bg-white transition-all text-slate-400 hover:text-slate-900 font-black text-xl"
              >
                +
              </button>
            </div>

            {/* 2. Permanent Add to Cart Button */}
            <button 
              onClick={handleAddAction} 
              disabled={!product.in_stock}
              aria-label={isAdded ? "Item added" : "Add to cart"}
              className={`w-full h-14 rounded-2xl font-black text-sm tracking-tight transition-all duration-300 flex items-center justify-center gap-3 shadow-xl ${
                isAdded 
                ? 'bg-teal-500 text-white scale-[0.98] shadow-teal-200' 
                : 'bg-slate-900 text-white shadow-slate-200 hover:bg-slate-800 hover:-translate-y-0.5 active:scale-95'
              } disabled:bg-slate-100 disabled:text-slate-300 disabled:shadow-none disabled:translate-y-0`}
            >
              {isAdded ? (
                <>
                  <Check className="w-5 h-5 animate-in zoom-in duration-300" />
                  Added ✓
                </>
              ) : (
                <>
                  <ShoppingCart className="w-5 h-5" />
                  Add to Cart
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
