import apiService from './index';

export const uploadApi = {
    uploadProductImage: async (file: File, productId?: string, isPrimary: boolean = false) => {
        const formData = new FormData();
        formData.append('image', file);
        if (productId) formData.append('productId', productId);
        formData.append('isPrimary', isPrimary.toString());

        return apiService.post<any>('/upload/product-image', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
    },
    uploadProductImages: async (files: File[], productId: string) => {
        const formData = new FormData();
        files.forEach((file) => {
            formData.append('images', file);
        });
        formData.append('productId', productId);

        return apiService.post<any>('/upload/product-images', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
    },
};
