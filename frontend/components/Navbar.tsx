'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { cartApi } from '@/services/api/cart';

export default function Navbar() {
    const router = useRouter();
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [isAdmin, setIsAdmin] = useState(false);
    const [cartCount, setCartCount] = useState(0);

    useEffect(() => {
        const handleAuthChange = () => {
            const token = localStorage.getItem('token');
            const userStr = localStorage.getItem('user');
            const hasToken = !!token;
            setIsLoggedIn(hasToken);

            if (hasToken && userStr) {
                const user = JSON.parse(userStr);
                setIsAdmin(user.role === 'ADMIN' || user.role === 'SUPER_ADMIN');
            } else {
                setIsAdmin(false);
            }

            if (hasToken) {
                fetchCartCount();
            } else {
                setCartCount(0);
            }
        };

        const handleCartChange = () => {
            fetchCartCount();
        };

        // Initial check
        handleAuthChange();

        // Listen for events
        window.addEventListener('auth-change', handleAuthChange);
        window.addEventListener('cart-change', handleCartChange);

        return () => {
            window.removeEventListener('auth-change', handleAuthChange);
            window.removeEventListener('cart-change', handleCartChange);
        };
    }, []);

    const fetchCartCount = async () => {
        try {
            const res = await cartApi.getCart();
            const items = res.data.data?.items || [];
            setCartCount(items.length);
        } catch (error) {
            console.error('Failed to fetch cart count:', error);
            setCartCount(0);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setIsLoggedIn(false);
        setIsAdmin(false);
        setCartCount(0);
        router.push('/auth/login');
    };

    return (
        <nav className="sticky top-0 z-50 border-b border-gray-100 dark:border-zinc-800 bg-white/80 dark:bg-black/80 backdrop-blur-md">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16 items-center">
                    <div className="flex items-center gap-8">
                        <Link href="/" className="flex-shrink-0 flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-black dark:bg-white flex items-center justify-center">
                                <span className="text-white dark:text-black font-bold text-lg">E</span>
                            </div>
                            <span className="font-bold text-xl tracking-tight">E-COM</span>
                        </Link>
                        <div className="hidden sm:flex sm:space-x-8">
                            <Link
                                href="/products"
                                className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-500 hover:text-black dark:text-gray-400 dark:hover:text-white transition-colors"
                            >
                                Products
                            </Link>
                            {isLoggedIn && (
                                <Link
                                    href="/profile"
                                    className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-500 hover:text-black dark:text-gray-400 dark:hover:text-white transition-colors"
                                >
                                    My Orders
                                </Link>
                            )}
                            {isAdmin && (
                                <Link
                                    href="/admin"
                                    className="inline-flex items-center px-1 pt-1 text-sm font-medium text-purple-600 hover:text-purple-800 dark:text-purple-400 dark:hover:text-purple-300 transition-colors font-bold"
                                >
                                    Admin Panel
                                </Link>
                            )}
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        {isLoggedIn ? (
                            <div className="flex items-center gap-4">
                                <Link href="/cart">
                                    <Button variant="ghost" size="icon" className="relative">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-shopping-cart"><circle cx="8" cy="21" r="1" /><circle cx="19" cy="21" r="1" /><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" /></svg>
                                        {cartCount > 0 && (
                                            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center border-2 border-white dark:border-black shadow-sm flex items-center justify-center">
                                                {cartCount}
                                            </span>
                                        )}
                                    </Button>
                                </Link>
                                <Link href="/profile">
                                    <Button variant="ghost" size="icon">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-user"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
                                    </Button>
                                </Link>
                                <Button variant="outline" size="sm" onClick={handleLogout}>
                                    Logout
                                </Button>
                            </div>
                        ) : (
                            <div className="flex items-center gap-4">
                                <Link href="/auth/login">
                                    <Button variant="ghost" className="hidden sm:flex">Sign In</Button>
                                </Link>
                                <Link href="/auth/register">
                                    <Button className="rounded-full px-6">Sign Up</Button>
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
}
