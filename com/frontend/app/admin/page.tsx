'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Role } from '@/types';

export default function AdminDashboard() {
    const router = useRouter();
    const [isAdmin, setIsAdmin] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const userStr = localStorage.getItem('user');
        if (!userStr) {
            router.push('/auth/login');
            return;
        }

        const user = JSON.parse(userStr);
        if (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') {
            setIsAdmin(true);
        } else {
            router.push('/');
        }
        setLoading(false);
    }, [router]);

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-black"></div>
            </div>
        );
    }

    if (!isAdmin) return null;

    const stats = [
        { name: 'Total Products', value: '120', icon: '📦', href: '/admin/products' },
        { name: 'Categories', value: 'Manage', icon: '📑', href: '/admin/categories' },
        { name: 'Total Orders', value: '450', icon: '🛒', href: '/admin/orders' },
        { name: 'Active Users', value: '1.2k', icon: '👥', href: '/admin/users' },
        { name: 'Revenue', value: '$12,450', icon: '💰', href: '#' },
    ];

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h1>
                <p className="text-gray-600 dark:text-gray-400">Welcome back to your shop management panel.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                {stats.map((stat) => (
                    <Link key={stat.name} href={stat.href}>
                        <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-gray-100 dark:border-zinc-800 shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex items-center justify-between mb-4">
                                <span className="text-2xl">{stat.icon}</span>
                                <span className="text-xs font-bold text-green-500 bg-green-50 px-2 py-1 rounded-full">+12%</span>
                            </div>
                            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">{stat.name}</h3>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{stat.value}</p>
                        </div>
                    </Link>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Quick Actions */}
                <div className="bg-white dark:bg-zinc-900 p-8 rounded-2xl border border-gray-100 dark:border-zinc-800 shadow-sm">
                    <h2 className="text-xl font-bold mb-6">Quick Actions</h2>
                    <div className="grid grid-cols-2 gap-4">
                        <Link href="/admin/products/new">
                            <Button className="w-full justify-start py-6 text-left" variant="outline">
                                <span className="mr-2">➕</span> Add Product
                            </Button>
                        </Link>
                        <Link href="/admin/orders">
                            <Button className="w-full justify-start py-6 text-left" variant="outline">
                                <span className="mr-2">📝</span> Manage Orders
                            </Button>
                        </Link>
                        <Link href="/admin/users">
                            <Button className="w-full justify-start py-6 text-left" variant="outline">
                                <span className="mr-2">🛡️</span> Manage Users
                            </Button>
                        </Link>
                        <Link href="/admin/categories">
                            <Button className="w-full justify-start py-6 text-left" variant="outline">
                                <span className="mr-2">📑</span> Manage Categories
                            </Button>
                        </Link>
                        <Link href="/profile">
                            <Button className="w-full justify-start py-6 text-left" variant="outline">
                                <span className="mr-2">⚙️</span> Settings
                            </Button>
                        </Link>
                    </div>
                </div>

                {/* Recent Activity Placeholder */}
                <div className="bg-white dark:bg-zinc-900 p-8 rounded-2xl border border-gray-100 dark:border-zinc-800 shadow-sm">
                    <h2 className="text-xl font-bold mb-6">Recent Activity</h2>
                    <div className="space-y-4">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="flex items-center gap-4 py-3 border-b border-gray-50 last:border-0 dark:border-zinc-800">
                                <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-zinc-800 flex items-center justify-center">
                                    🛒
                                </div>
                                <div>
                                    <p className="text-sm font-medium">New order #1234{i}</p>
                                    <p className="text-xs text-gray-500">2 minutes ago</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
