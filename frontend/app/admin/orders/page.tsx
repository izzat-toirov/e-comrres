'use client';

import { useEffect, useState } from 'react';
import apiService from '@/services/api';
import { Button } from '@/components/ui/button';
import OrdersTable from '@/components/OrdersTable';

interface Order {
    id: string;
    totalAmount: number;
    status: string;
    createdAt: string;
    user: {
        name: string;
        email: string;
    } | null;
    orderItems: any[];
}

export default function AdminOrders() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const res = await apiService.get<any>('/orders');
            setOrders(res.data.data);
        } catch (error) {
            console.error('Failed to fetch orders:', error);
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (orderId: string, status: string) => {
        try {
            await apiService.patch(`/orders/${orderId}`, { status });
            fetchOrders();
        } catch (error) {
            console.error('Failed to update status:', error);
            alert('Holatni yangilashda xatolik yuz berdi');
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-black"></div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Orders Management</h1>
                <p className="text-gray-600 dark:text-gray-400">Review and update customer orders.</p>
            </div>

            <OrdersTable
                orders={orders}
                isAdmin={true}
                onStatusUpdate={updateStatus}
            />
        </div>
    );
}
