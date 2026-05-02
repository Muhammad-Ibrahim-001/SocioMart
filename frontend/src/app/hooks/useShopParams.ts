// frontend/src/app/hooks/useShopParams.ts
import { useSearchParams } from 'react-router';

export function useShopParams() {
  const [searchParams, setSearchParams] = useSearchParams();

  const page = parseInt(searchParams.get('page') || '1');
  const category = searchParams.get('category') || 'All';
  const search = searchParams.get('search') || '';

  const updateParams = (newParams: { page?: number; category?: string; search?: string }) => {
    const nextParams = new URLSearchParams(searchParams);

    // If changing category or search, reset page to 1 automatically (Atomic Update)
    if (newParams.category !== undefined && newParams.category !== category) {
      nextParams.set('category', newParams.category);
      nextParams.set('page', '1');
    } else if (newParams.category !== undefined) {
      nextParams.set('category', newParams.category);
    }

    if (newParams.search !== undefined && newParams.search !== search) {
      nextParams.set('search', newParams.search);
      nextParams.set('page', '1');
    } else if (newParams.search !== undefined) {
      nextParams.set('search', newParams.search);
    }

    if (newParams.page !== undefined) {
      nextParams.set('page', newParams.page.toString());
    }

    setSearchParams(nextParams, { replace: false });
  };

  return { page, category, search, updateParams };
}
