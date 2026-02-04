import { apiService } from './index';

export const addressesApi = {
    getMyAddresses: () => apiService.get('/addresses'),
    create: (data: { street: string; city: string; state?: string; zipCode: string; country: string; isDefault?: boolean }) => apiService.post('/addresses', data),
    update: (id: string, data: any) => apiService.patch(`/addresses/${id}`, data),
    delete: (id: string) => apiService.delete(`/addresses/${id}`),
};
