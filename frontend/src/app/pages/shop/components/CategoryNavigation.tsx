// frontend/src/app/pages/shop/components/CategoryNavigation.tsx
interface CategoryNavigationProps {
  categories: string[];
  selectedCategory: string;
  onSelect: (category: string) => void;
  totalItems: number;
}

export function CategoryNavigation({ categories, selectedCategory, onSelect, totalItems }: CategoryNavigationProps) {
  return (
    <div className="flex overflow-x-auto gap-3 pb-4 no-scrollbar -mx-2 px-2">
        {categories.map((cat) => (
          <button 
            key={cat} 
            onClick={() => onSelect(cat)}
            className={`flex-shrink-0 px-8 py-4 rounded-2xl transition-all duration-500 font-black text-sm tracking-tight border ${
              selectedCategory === cat 
              ? 'bg-slate-900 text-white border-slate-900 shadow-[0_15px_30px_rgba(15,23,42,0.2)] scale-105' 
              : 'bg-white text-slate-500 border-slate-100 hover:border-slate-300 hover:text-slate-900'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>
  );
}
