// frontend/src/app/hooks/useShop.ts
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { apiClient } from '../utils/apiClient';

interface ShopParams {
  shopId:   string;
  page:     number;
  limit?:   number;
  category: string;
  search:   string;
}

export function useShop({ shopId, page, limit = 12, category, search }: ShopParams) {
  return useQuery({
    queryKey: ['shop', shopId, page, limit, category, search],
    queryFn: async ({ signal }) => {
      const response = await apiClient(`/resident/shops/${shopId}/v2`, {
        signal, // React Query's AbortSignal
        params: {
          page:     page.toString(),
          limit:    limit.toString(),
          category: category,
          search:   search
        }
      });

      if (!response.success) {
        throw new Error(response.message || 'Failed to fetch shop details');
      }

      return response;
    },
    placeholderData: keepPreviousData,
    staleTime: 30000, // 30 seconds for product inventory accuracy
  });
}
