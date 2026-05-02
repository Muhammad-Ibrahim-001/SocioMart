// frontend/src/app/pages/shop/components/ShopSearchBar.tsx
import { useState, useEffect } from 'react';
import { useDebounce } from '../../../hooks/useDebounce';

interface ShopSearchBarProps {
  initialValue: string;
  onSearch: (value: string) => void;
  totalProducts: number;
}

export function ShopSearchBar({ initialValue, onSearch, totalProducts }: ShopSearchBarProps) {
  const [localValue, setLocalValue] = useState(initialValue);
  const debouncedValue = useDebounce(localValue, 500);

  // Sync with debounced emission
  useEffect(() => {
    onSearch(debouncedValue);
  }, [debouncedValue]);

  // Sync with external initialValue changes (e.g. back button)
  useEffect(() => {
    setLocalValue(initialValue);
  }, [initialValue]);

  return (
    <div className="flex items-center gap-4">
      <div className="relative group">
        <input 
          type="text" 
          placeholder="Search in shop..." 
          value={localValue}
          onChange={(e) => setLocalValue(e.target.value)}
          className="bg-slate-50 border border-slate-100 rounded-2xl h-12 pl-12 pr-6 text-sm font-bold focus:ring-2 focus:ring-slate-900/5 focus:border-slate-900 transition-all outline-none w-64"
        />
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>
      <span className="text-sm font-bold text-slate-900">{totalProducts} Items</span>
    </div>
  );
}
