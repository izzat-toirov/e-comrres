import apiService from './index';

export const cartApi = {
    getCart: async () => {
        return apiService.get<{ data: { items: any[] } }>('/cart/mine');
    },
    addToCart: async (productId: string, quantity: number = 1) => {
        return apiService.post('/cart-items', { productId, quantity });
    },
    removeFromCart: async (itemId: string) => {
        return apiService.delete(`/cart-items/${itemId}`);
    },
    updateQuantity: async (itemId: string, quantity: number) => {
        return apiService.patch(`/cart-items/${itemId}`, { quantity });
    }
};
