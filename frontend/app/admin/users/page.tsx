'use client';

import { useEffect, useState } from 'react';
import apiService from '@/services/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface User {
    id: string;
    email: string;
    name: string;
    role: string;
    isActive: boolean;
    createdAt: string;
}

export default function AdminUsers() {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentUser, setCurrentUser] = useState<any>(null);
    const [isAddingUser, setIsAddingUser] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'USER', isActive: false });

    useEffect(() => {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            setCurrentUser(JSON.parse(userStr));
        }
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const res = await apiService.get<any>('/users');
            setUsers(res.data.data || []);
        } catch (error) {
            console.error('Failed to fetch users:', error);
        } finally {
            setLoading(false);
        }
    };

    const toggleStatus = async (userId: string, currentStatus: boolean) => {
        try {
            await apiService.patch(`/users/${userId}`, { isActive: !currentStatus });
            fetchUsers();
        } catch (error) {
            console.error('Failed to update status:', error);
        }
    };

    const deleteUser = async (userId: string) => {
        if (!confirm("Haqiqatdan ham bu foydalanuvchini o'chirmoqchimisiz?")) return;
        try {
            await apiService.delete(`/users/${userId}`);
            fetchUsers();
        } catch (error: any) {
            alert(error.response?.data?.message || "O'chirishda xatolik yuz berdi");
        }
    };

    const handleAddUser = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await apiService.post('/users', newUser);
            setIsAddingUser(false);
            setNewUser({ name: '', email: '', password: '', role: 'USER', isActive: false });
            fetchUsers();
        } catch (error: any) {
            alert(error.response?.data?.message || "Qo'shishda xatolik yuz berdi");
        }
    };

    const handleUpdateUser = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingUser) return;
        try {
            const updateData: any = { ...editingUser };
            if (!updateData.password) delete updateData.password;

            await apiService.patch(`/users/${editingUser.id}`, updateData);
            setEditingUser(null);
            fetchUsers();
        } catch (error: any) {
            alert(error.response?.data?.message || "Tahrirlashda xatolik yuz berdi");
        }
    };

    const canModify = (targetUser: User) => {
        if (!currentUser) return false;

        // 1. SUPER_ADMIN hamma narsani qila oladi (o'zidan tashqari o'chirish)
        if (currentUser.role === 'SUPER_ADMIN') return true;

        // 2. ADMIN faqat USERni o'zgartira oladi
        if (currentUser.role === 'ADMIN') {
            return targetUser.role === 'USER' || targetUser.id === currentUser.userId;
        }

        return targetUser.id === currentUser.userId;
    };

    const canDelete = (targetUser: User) => {
        if (!currentUser) return false;
        if (targetUser.role === 'SUPER_ADMIN') return false;
        if (currentUser.role === 'SUPER_ADMIN') return targetUser.id !== currentUser.userId;
        if (currentUser.role === 'ADMIN') return targetUser.role === 'USER';
        return false;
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
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Users Management</h1>
                    <p className="text-gray-600 dark:text-gray-400">Manage user accounts and permissions.</p>
                </div>
                <Button onClick={() => { setIsAddingUser(!isAddingUser); setEditingUser(null); }}>
                    {isAddingUser ? 'Bekor qilish' : "Foydalanuvchi qo'shish"}
                </Button>
            </div>

            {(isAddingUser || editingUser) && (
                <div className="mb-8 p-6 bg-white dark:bg-zinc-900 rounded-2xl border border-gray-100 dark:border-zinc-800 shadow-sm">
                    <h2 className="text-xl font-bold mb-4">{editingUser ? 'Foydalanuvchini tahrirlash' : 'Yangi foydalanuvchi'}</h2>
                    <form onSubmit={editingUser ? handleUpdateUser : handleAddUser} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                        <div>
                            <label className="text-sm font-medium mb-1 block">Ism</label>
                            <Input
                                value={editingUser ? editingUser.name : newUser.name}
                                onChange={e => editingUser ? setEditingUser({ ...editingUser, name: e.target.value }) : setNewUser({ ...newUser, name: e.target.value })}
                                placeholder="Ism familiya"
                                required
                            />
                        </div>
                        <div>
                            <label className="text-sm font-medium mb-1 block">Email</label>
                            <Input
                                type="email"
                                value={editingUser ? editingUser.email : newUser.email}
                                onChange={e => editingUser ? setEditingUser({ ...editingUser, email: e.target.value }) : setNewUser({ ...newUser, email: e.target.value })}
                                placeholder="Email"
                                required
                            />
                        </div>
                        {!editingUser && (
                            <div>
                                <label className="text-sm font-medium mb-1 block">Parol</label>
                                <Input
                                    type="password"
                                    value={newUser.password}
                                    onChange={e => setNewUser({ ...newUser, password: e.target.value })}
                                    placeholder="******"
                                    required
                                />
                            </div>
                        )}
                        <div>
                            <label className="text-sm font-medium mb-1 block">Role</label>
                            <select
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                value={editingUser ? editingUser.role : newUser.role}
                                onChange={e => editingUser ? setEditingUser({ ...editingUser, role: e.target.value }) : setNewUser({ ...newUser, role: e.target.value })}
                            >
                                <option value="USER">USER</option>
                                <option value="ADMIN">ADMIN</option>
                                {currentUser?.role === 'SUPER_ADMIN' && <option value="SUPER_ADMIN">SUPER_ADMIN</option>}
                            </select>
                        </div>
                        <div className="flex items-center gap-2 h-10">
                            <input
                                type="checkbox"
                                id="isActive"
                                checked={editingUser ? editingUser.isActive : newUser.isActive}
                                onChange={e => editingUser ? setEditingUser({ ...editingUser, isActive: e.target.checked }) : setNewUser({ ...newUser, isActive: e.target.checked })}
                            />
                            <label htmlFor="isActive" className="text-sm font-medium">Active</label>
                        </div>
                        <div className="lg:col-span-4 flex gap-2">
                            <Button type="submit">Saqlash</Button>
                            {editingUser && <Button variant="outline" type="button" onClick={() => setEditingUser(null)}>Bekor qilish</Button>}
                        </div>
                    </form>
                </div>
            )}

            <div className="bg-white dark:bg-zinc-900 overflow-hidden shadow-sm border border-gray-100 dark:border-zinc-800 rounded-2xl">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-zinc-800">
                    <thead className="bg-gray-50 dark:bg-zinc-800/50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Joined</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-zinc-800">
                        {users.map((user) => (
                            <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-zinc-800/30 transition-colors">
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm font-medium text-gray-900 dark:text-white">{user.name}</div>
                                    <div className="text-xs text-gray-500">{user.email}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user.role === 'SUPER_ADMIN' ? 'bg-purple-100 text-purple-800' :
                                        user.role === 'ADMIN' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
                                        }`}>
                                        {user.role}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                        }`}>
                                        {user.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {new Date(user.createdAt).toLocaleDateString()}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium flex justify-end gap-2">
                                    {canModify(user) && (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => { setEditingUser(user); setIsAddingUser(false); }}
                                        >
                                            Tahrirlash
                                        </Button>
                                    )}
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => toggleStatus(user.id, user.isActive)}
                                    >
                                        {user.isActive ? 'Deactivate' : 'Activate'}
                                    </Button>
                                    {canDelete(user) && (
                                        <Button
                                            variant="destructive"
                                            size="sm"
                                            onClick={() => deleteUser(user.id)}
                                        >
                                            O'chirish
                                        </Button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
