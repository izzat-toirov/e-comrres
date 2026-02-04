import apiService from './index';
import { LoginDto, RegisterDto, LoginResponse, User } from '@/types';

export const authApi = {
    register: async (data: RegisterDto) => {
        return apiService.post('/auth/register', data);
    },
    login: async (data: LoginDto) => {
        return apiService.post<LoginResponse>('/auth/login', data);
    },
    getProfile: async () => {
        return apiService.get<{ data: User }>('/auth/profile');
    },
    updateProfile: async (data: any) => {
        return apiService.patch<{ data: User }>('/auth/profile', data);
    },
};
