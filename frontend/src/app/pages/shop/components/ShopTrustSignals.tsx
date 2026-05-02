// frontend/src/app/pages/shop/components/ShopTrustSignals.tsx
import { ShieldCheck, Truck, CreditCard, Star } from 'lucide-react';

export function ShopTrustSignals() {
  const signals = [
    { icon: ShieldCheck, label: 'Secure Payments', sub: 'Verified Gateway' },
    { icon: Truck, label: 'Fast Delivery', sub: 'Within Society' },
    { icon: CreditCard, label: 'Cash on Delivery', sub: 'Available' },
    { icon: Star, label: 'Quality Assured', sub: 'Handpicked Items' },
  ];

  return (
    <div className="bg-slate-50 border-y border-slate-100">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {signals.map((item, i) => (
            <div key={i} className="flex items-center gap-4 group">
              <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 group-hover:text-slate-900 group-hover:border-slate-900 transition-all duration-300">
                <item.icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-black uppercase tracking-widest text-slate-900">{item.label}</p>
                <p className="text-[10px] font-bold text-slate-400">{item.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
