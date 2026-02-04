import { apiService } from './index';

export const reviewsApi = {
    getByProduct: (productId: string) => apiService.get(`/reviews/product/${productId}`),
    create: (data: { productId: string; rating: number; comment?: string }) => apiService.post('/reviews', data),
    delete: (id: string) => apiService.delete(`/reviews/${id}`),
};
