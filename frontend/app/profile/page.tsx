'use client';

import { useEffect, useState } from 'react';
import { authApi } from '@/services/api/auth';
import { User } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import OrdersTable from '@/components/OrdersTable';
import AddressList from '@/components/AddressList';
import { apiService } from '@/services/api';

export default function ProfilePage() {
    const [user, setUser] = useState<User | null>(null);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [name, setName] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [message, setMessage] = useState({ type: '', text: '' });

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const response = await authApi.getProfile();
            const userData = response.data.data;
            setUser(userData);
            setName(userData.name);
            setPhoneNumber(userData.phoneNumber || '');

            // Fetch orders
            const ordersRes = await apiService.get<any>(`/orders/user/${userData.id}`);
            setOrders(ordersRes.data.data || []);
        } catch (error) {
            console.error('Failed to fetch profile:', error);
            setMessage({ type: 'error', text: 'Profil ma\'lumotlarini yuklab bo\'lmadi.' });
        } finally {
            setLoading(false);
        }
    };

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage({ type: '', text: '' });
        try {
            await authApi.updateProfile({ name, phoneNumber });
            setMessage({ type: 'success', text: 'Profil muvaffaqiyatli yangilandi!' });
            setIsEditing(false);
            fetchProfile();
        } catch (error) {
            console.error('Update failed:', error);
            setMessage({ type: 'error', text: 'Yangilashda xatolik yuz berdi.' });
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-black"></div>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="max-w-md mx-auto mt-20 p-6 bg-white dark:bg-zinc-900 rounded-2xl border border-gray-100 dark:border-zinc-800 text-center">
                <p>Iltimos, avval tizimga kiring.</p>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto px-4 py-12">
            <h1 className="text-3xl font-bold mb-8 text-gray-900 dark:text-white">Mening Profilim</h1>

            <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-gray-100 dark:border-zinc-800 p-8 shadow-sm">
                {message.text && (
                    <div className={`mb-6 p-4 rounded-lg ${message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                        {message.text}
                    </div>
                )}

                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Email</label>
                            <p className="text-lg font-semibold text-gray-900 dark:text-white">{user.email}</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Rol</label>
                            <span className="px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 text-xs font-bold rounded-full">
                                {user.role}
                            </span>
                        </div>
                    </div>

                    <form onSubmit={handleUpdate} className="space-y-6 pt-6 border-t border-gray-100 dark:border-zinc-800">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">To'liq ism</label>
                                {isEditing ? (
                                    <Input value={name} onChange={(e) => setName(e.target.value)} required />
                                ) : (
                                    <p className="text-lg text-gray-900 dark:text-white">{user.name}</p>
                                )}
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Telefon raqam</label>
                                {isEditing ? (
                                    <Input value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} />
                                ) : (
                                    <p className="text-lg text-gray-900 dark:text-white">{user.phoneNumber || 'Kiritilmagan'}</p>
                                )}
                            </div>
                        </div>

                        <div className="flex gap-4 pt-4">
                            {isEditing ? (
                                <>
                                    <Button type="submit">Saqlash</Button>
                                    <Button variant="ghost" onClick={() => setIsEditing(false)}>Bekor qilish</Button>
                                </>
                            ) : (
                                <Button type="button" onClick={() => setIsEditing(true)}>Tahrirlash</Button>
                            )}
                        </div>
                    </form>
                </div>
            </div>

            <div className="mt-12">
                <AddressList />
            </div>

            <div className="mt-12">
                <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">Buyurtmalar Tarixi</h2>
                <OrdersTable orders={orders} />
            </div>
        </div>
    );
}
