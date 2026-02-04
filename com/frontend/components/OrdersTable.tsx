'use client';
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { apiService } from '@/services/api';

interface OrderItem {
    id: string;
    product: {
        title: string;
    };
    quantity: number;
    price: number;
}

interface Order {
    id: string;
    totalAmount: number;
    status: string;
    createdAt: string;
    user: {
        name: string;
        email: string;
    } | null;
    orderItems: OrderItem[];
}

interface OrdersTableProps {
    orders: Order[];
    isAdmin?: boolean;
    onStatusUpdate?: (orderId: string, status: string) => void;
}

export default function OrdersTable({ orders, isAdmin = false, onStatusUpdate }: OrdersTableProps) {
    const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

    const getStatusColor = (status: string) => {
        switch (status.toUpperCase()) {
            case 'PENDING': return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400';
            case 'PROCESSING': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
            case 'SHIPPED': return 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400';
            case 'DELIVERED': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
            case 'CANCELLED': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
            default: return 'bg-gray-100 text-gray-700 dark:bg-zinc-800 dark:text-gray-400';
        }
    };

    if (orders.length === 0) {
        return (
            <div className="text-center py-12 bg-gray-50 dark:bg-zinc-900/50 rounded-2xl border border-dashed border-gray-200 dark:border-zinc-800">
                <p className="text-gray-500 dark:text-gray-400">Hech qanday buyurtma topilmadi.</p>
            </div>
        );
    }

    return (
        <div className="bg-white dark:bg-zinc-900 overflow-hidden shadow-sm border border-gray-100 dark:border-zinc-800 rounded-2xl">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-zinc-800">
                    <thead className="bg-gray-50 dark:bg-zinc-800/50">
                        <tr>
                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Buyurtma</th>
                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Sana</th>
                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Summa</th>
                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Holat</th>
                            <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Harakat</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-zinc-800">
                        {orders.map((order) => (
                            <React.Fragment key={order.id}>
                                <tr className="hover:bg-gray-50 dark:hover:bg-zinc-800/30 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-bold text-gray-900 dark:text-white">#{order.id.slice(0, 8)}</div>
                                        {isAdmin && order.user && (
                                            <div className="text-xs text-gray-500">{order.user.name}</div>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {new Date(order.createdAt).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900 dark:text-white">
                                        ${order.totalAmount.toFixed(2)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {isAdmin && onStatusUpdate ? (
                                            <select
                                                value={order.status}
                                                onChange={(e) => onStatusUpdate(order.id, e.target.value)}
                                                className={`text-[10px] font-bold rounded-full px-3 py-1 outline-none cursor-pointer border-none ${getStatusColor(order.status)}`}
                                            >
                                                <option value="PENDING">PENDING</option>
                                                <option value="PROCESSING">PROCESSING</option>
                                                <option value="SHIPPED">SHIPPED</option>
                                                <option value="DELIVERED">DELIVERED</option>
                                                <option value="CANCELLED">CANCELLED</option>
                                            </select>
                                        ) : (
                                            <span className={`px-3 py-1 text-[10px] font-bold rounded-full uppercase ${getStatusColor(order.status)}`}>
                                                {order.status}
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => setExpandedOrder(expandedOrder === order.id ? null : order.id)}
                                            className="text-purple-600 hover:text-purple-700 font-bold"
                                        >
                                            {expandedOrder === order.id ? 'Yopish' : 'Tafsilotlar'}
                                        </Button>
                                    </td>
                                </tr>
                                {expandedOrder === order.id && (
                                    <tr className="bg-gray-50 dark:bg-zinc-800/20">
                                        <td colSpan={5} className="px-6 py-4">
                                            <div className="space-y-4 animate-in slide-in-from-top-2 duration-200">
                                                <h4 className="text-xs font-bold uppercase text-gray-500">Mahsulotlar</h4>
                                                <div className="space-y-2">
                                                    {order.orderItems.map((item) => (
                                                        <div key={item.id} className="flex justify-between items-center text-sm py-2 border-b border-gray-100 dark:border-zinc-800 last:border-0">
                                                            <div className="flex items-center gap-2">
                                                                <span className="font-medium text-gray-900 dark:text-white">{item.product.title}</span>
                                                                <span className="text-gray-500">x{item.quantity}</span>
                                                            </div>
                                                            <span className="font-bold">${(item.price * item.quantity).toFixed(2)}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </React.Fragment>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

