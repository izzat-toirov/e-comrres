import apiService from './index';
import { Product } from '@/types';

export const productApi = {
    getAll: async (params?: Record<string, string | number | boolean>) => {
        return apiService.get<{ data: Product[] }>('/products', { params });
    },
    async getById(id: string) {
        return apiService.get<{ data: Product }>(`/products/${id}`);
    },
    async create(data: any) {
        return apiService.post<{ data: Product }>('/products', data);
    },
    async update(id: string, data: any) {
        return apiService.patch<{ data: Product }>(`/products/${id}`, data);
    },
    async delete(id: string) {
        return apiService.delete<any>(`/products/${id}`);
    },
};
