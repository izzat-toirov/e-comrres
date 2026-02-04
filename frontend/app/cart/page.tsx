'use client';

import { useEffect, useState } from 'react';
import { cartApi } from '@/services/api/cart';
import { addressesApi } from '@/services/api/addresses';
import { apiService } from '@/services/api/index';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Address } from '@/types';

interface CartItem {
    id: string;
    quantity: number;
    product: {
        id: string;
        title: string;
        price: number;
        images: { imageUrl: string }[];
    };
}

export default function CartPage() {
    const router = useRouter();
    const [cartItems, setCartItems] = useState<CartItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [orderSuccess, setOrderSuccess] = useState(false);
    const [addresses, setAddresses] = useState<Address[]>([]);
    const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);

    useEffect(() => {
        fetchCart();
        fetchAddresses();
    }, []);

    const fetchCart = async () => {
        try {
            const response = await cartApi.getCart();
            setCartItems(response.data.data?.items || []);
        } catch (err: any) {
            if (err.response?.status === 404) {
                setCartItems([]);
            } else {
                setError('Failed to load cart. Please make sure you are logged in.');
            }
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchAddresses = async () => {
        try {
            const res = await addressesApi.getMyAddresses();
            const userAddresses = (res.data as unknown as Address[]) || [];
            setAddresses(userAddresses);
            // Default to the first address or default address if available
            const defaultAddr = userAddresses.find((a: Address) => a.isDefault);
            if (defaultAddr) {
                setSelectedAddressId(defaultAddr.id);
            } else if (userAddresses.length > 0) {
                setSelectedAddressId(userAddresses[0].id);
            }
        } catch (error) {
            console.error('Failed to fetch addresses', error);
        }
    };

    const removeItem = async (cartItemId: string) => {
        try {
            await cartApi.removeFromCart(cartItemId);
            fetchCart();
            window.dispatchEvent(new Event('cart-change'));
        } catch (err) {
            console.error("Failed to remove item", err);
        }
    }

    const updateQuantity = async (itemId: string, newQuantity: number) => {
        if (newQuantity < 1) return;
        try {
            await cartApi.updateQuantity(itemId, newQuantity);
            fetchCart();
            window.dispatchEvent(new Event('cart-change'));
        } catch (err: any) {
            console.error("Failed to update quantity", err);
            alert(err.response?.data?.message || "Mavjud miqdordan ko'p tanlash imkoniyati yo'q.");
        }
    };

    const calculateTotal = () => {
        return cartItems.reduce((total, item) => total + item.product.price * item.quantity, 0).toFixed(2);
    };

    const handleCheckout = async () => {
        const userStr = localStorage.getItem('user');
        if (!userStr) {
            router.push('/auth/login');
            return;
        }

        if (!selectedAddressId) {
            alert('Please select a shipping address.');
            return;
        }

        const user = JSON.parse(userStr);
        setLoading(true);
        try {
            const total = Number(calculateTotal());
            const orderData = {
                userId: user.id,
                totalAmount: total,
                shippingAddressId: selectedAddressId,
                orderItems: cartItems.map(item => ({
                    productId: item.product.id,
                    quantity: item.quantity,
                    price: item.product.price
                }))
            };

            await apiService.post('/orders', orderData);

            // Clear cart logic (should be handled by backend usually, but we refresh anyway)
            setOrderSuccess(true);
            setCartItems([]);

            // Micro-interaction: scroll to top
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } catch (err) {
            console.error('Checkout failed:', err);
            alert('Checkout failed. Please try again.');
        } finally {
            setLoading(true);
            setTimeout(() => setLoading(false), 500);
        }
    };

    if (orderSuccess) {
        return (
            <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 animate-in fade-in duration-700">
                <div className="w-24 h-24 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mb-8 animate-bounce">
                    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-green-600 dark:text-green-400">
                        <polyline points="20 6 9 17 4 12" />
                    </svg>
                </div>
                <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4 text-center">Order Placed Successfully!</h1>
                <p className="text-xl text-gray-600 dark:text-gray-400 mb-12 text-center max-w-md">
                    Thank you for your purchase. We've received your order and we're getting it ready for shipment.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                    <Link href="/products">
                        <Button size="lg" className="rounded-full px-8 py-6 text-lg font-semibold">
                            Continue Shopping
                        </Button>
                    </Link>
                    <Link href="/products">
                        <Button variant="outline" size="lg" className="rounded-full px-8 py-6 text-lg font-semibold">
                            View Orders
                        </Button>
                    </Link>
                </div>

                {/* Decorative confetti particles (pure CSS) */}
                <div className="absolute inset-0 pointer-events-none overflow-hidden">
                    {[...Array(20)].map((_, i) => (
                        <div
                            key={i}
                            className={`absolute w-3 h-3 rounded-full animate-ping opacity-20`}
                            style={{
                                left: `${Math.random() * 100}%`,
                                top: `${Math.random() * 100}%`,
                                backgroundColor: ['#8B5CF6', '#EC4899', '#3B82F6', '#10B981'][Math.floor(Math.random() * 4)],
                                animationDelay: `${Math.random() * 2}s`
                            }}
                        />
                    ))}
                </div>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-black"></div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">Shopping Cart</h1>

            {error ? (
                <div className="bg-red-50 p-4 rounded-md">
                    <p className="text-red-700">{error}</p>
                    <div className="mt-4">
                        <Link href="/auth/login">
                            <Button variant="outline">Login</Button>
                        </Link>
                    </div>
                </div>
            ) : cartItems.length === 0 ? (
                <div className="text-center py-12">
                    <p className="text-gray-500 text-lg">Your cart is empty.</p>
                    <Link href="/products" className="mt-4 inline-block">
                        <Button>Browse Products</Button>
                    </Link>
                </div>
            ) : (
                <div className="mt-8">
                    <div className="flow-root">
                        <ul className="-my-6 divide-y divide-gray-200">
                            {cartItems.map((item) => (
                                <li key={item.id} className="py-6 flex">
                                    <div className="flex-shrink-0 w-24 h-24 border border-gray-200 rounded-md overflow-hidden bg-gray-100 flex items-center justify-center">
                                        {item.product.images && item.product.images.length > 0 ? (
                                            <img
                                                src={item.product.images[0].imageUrl.startsWith('http') ? item.product.images[0].imageUrl : `${apiService.getBaseUrl()}${item.product.images[0].imageUrl}`}
                                                alt={item.product.title}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <span className="text-xs text-gray-500">No Img</span>
                                        )}
                                    </div>

                                    <div className="ml-4 flex-1 flex flex-col">
                                        <div>
                                            <div className="flex justify-between text-base font-medium text-gray-900 dark:text-white">
                                                <h3>
                                                    <Link href={`/products/${item.product.id}`}>{item.product.title}</Link>
                                                </h3>
                                                <p className="ml-4">${item.product.price}</p>
                                            </div>
                                        </div>
                                        <div className="flex-1 flex items-end justify-between text-sm">
                                            <div className="flex items-center border border-gray-200 dark:border-zinc-800 rounded-full px-2 py-1 bg-gray-50 dark:bg-zinc-900/50">
                                                <button
                                                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                    className="p-1 hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
                                                    disabled={item.quantity <= 1}
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /></svg>
                                                </button>
                                                <span className="mx-3 font-bold text-gray-900 dark:text-white min-w-[20px] text-center">{item.quantity}</span>
                                                <button
                                                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                    className="p-1 hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12h14" /></svg>
                                                </button>
                                            </div>

                                            <div className="flex">
                                                <button
                                                    type="button"
                                                    onClick={() => removeItem(item.id)}
                                                    className="font-medium text-red-600 hover:text-red-500 flex items-center gap-1"
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2M10 11v6M14 11v6" /></svg>
                                                    Remove
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="border-t border-gray-200 py-6 px-4 sm:px-6 mt-8">
                        {/* Shipping Address Section */}
                        <div className="mb-6">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-medium text-gray-900 dark:text-white">Shipping Address</h3>
                                <Link href="/profile" className="text-sm text-blue-600 hover:underline">Manage Addresses</Link>
                            </div>

                            {addresses.length === 0 ? (
                                <div className="p-4 bg-yellow-50 dark:bg-yellow-900/10 rounded-lg text-yellow-800 dark:text-yellow-200">
                                    <p>Please add a shipping address in your <Link href="/profile" className="underline font-medium">profile</Link> before checkout.</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {addresses.map((addr) => (
                                        <div
                                            key={addr.id}
                                            onClick={() => setSelectedAddressId(addr.id)}
                                            className={`p-4 border rounded-lg cursor-pointer transition-all ${selectedAddressId === addr.id ? 'border-black dark:border-white bg-gray-50 dark:bg-zinc-800' : 'border-gray-200 dark:border-zinc-700 hover:border-gray-400'}`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${selectedAddressId === addr.id ? 'border-primary' : 'border-gray-400'}`}>
                                                    {selectedAddressId === addr.id && <div className="w-2 h-2 rounded-full bg-black dark:bg-white" />}
                                                </div>
                                                <div>
                                                    <p className="font-medium text-sm">{addr.street}</p>
                                                    <p className="text-xs text-gray-500">{addr.city}, {addr.state} {addr.zipCode}</p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="flex justify-between text-base font-medium text-gray-900 dark:text-white">
                            <p>Subtotal</p>
                            <p>${calculateTotal()}</p>
                        </div>
                        <p className="mt-0.5 text-sm text-gray-500">Shipping and taxes calculated at checkout.</p>
                        <div className="mt-6">
                            <Button
                                className="w-full text-lg py-6"
                                onClick={handleCheckout}
                                disabled={loading || !selectedAddressId}
                            >
                                {loading ? 'Processing...' : 'Checkout'}
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
