export type Role = 'USER' | 'ADMIN' | 'SUPER_ADMIN';

export interface User {
    id: string;
    email: string;
    name: string;
    phoneNumber?: string | null;
    role: Role;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface Address {
    id: string;
    street: string;
    city: string;
    state?: string;
    zipCode: string;
    country: string;
    isDefault: boolean;
}

export interface ProductImage {
    id: string;
    productId: string;
    imageUrl: string;
    isPrimary: boolean;
    order: number;
}

export interface Product {
    id: string;
    title: string;
    description?: string | null;
    price: number;
    size: string;
    color: string;
    stock: number;
    images: ProductImage[];
    categoryId: string;
    createdAt: string;
    updatedAt: string;
    category?: Category;
}

export interface Category {
    id: string;
    name: string;
    createdAt: string;
    updatedAt: string;
}

export interface LoginResponse {
    success: boolean;
    message: string;
    data: {
        token: string;
        user: User;
    };
}

export interface RegisterDto {
    name: string;
    email: string;
    password: string;
    phoneNumber?: string;
}

export interface LoginDto {
    email: string;
    password: string;
}
