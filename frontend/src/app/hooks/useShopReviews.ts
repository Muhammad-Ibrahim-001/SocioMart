// frontend/src/app/hooks/useShopReviews.ts
import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { apiClient } from '../utils/apiClient';

interface ReviewsResponse {
  success: boolean;
  reviews: any[];
  pagination: {
    page: number;
    limit: number;
    totalReviews: number;
    totalPages: number;
  };
}

export function useShopReviews(shopId: string, page: number = 1) {
  return useQuery({
    queryKey: ['shop-reviews', shopId, page],
    queryFn: async ({ signal }) => {
      const response = await apiClient<ReviewsResponse>(`/resident/shops/${shopId}/reviews`, {
        signal,
        params: { page: page.toString(), limit: '5' }
      });

      if (!response.success) {
        throw new Error('Failed to fetch reviews');
      }

      return response;
    },
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 10, // Reviews don't change often
  });
}

export function useAddReview(shopId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ rating, comment }: { rating: number; comment: string }) => {
      const response = await apiClient<{ success: boolean; message: string }>(`/resident/shops/${shopId}/reviews`, {
        method: 'POST',
        body: JSON.stringify({ rating, comment }),
      });

      if (!response.success) {
        throw new Error(response.message || 'Failed to submit review');
      }

      return response;
    },
    onSuccess: () => {
      // Invalidate both the reviews list and the shop details (to update avg rating)
      queryClient.invalidateQueries({ queryKey: ['shop-reviews', shopId] });
      queryClient.invalidateQueries({ queryKey: ['shop', shopId] });
    },
  });
}
