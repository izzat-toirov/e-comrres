import apiService from './index';

export const categoryApi = {
    getAll: async () => {
        return apiService.get<any>('/categories');
    },
    getById: async (id: string) => {
        return apiService.get<any>(`/categories/${id}`);
    },
    create: async (data: any) => {
        return apiService.post<any>('/categories', data);
    },
    update: async (id: string, data: any) => {
        return apiService.patch<any>(`/categories/${id}`, data);
    },
    delete: async (id: string) => {
        return apiService.delete<any>(`/categories/${id}`);
    },
};
