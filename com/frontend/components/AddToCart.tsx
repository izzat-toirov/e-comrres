'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { cartApi } from '@/services/api/cart';

import { useRouter } from 'next/navigation';

interface AddToCartProps {
    productId: string;
}

export default function AddToCart({ productId }: AddToCartProps) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [added, setAdded] = useState(false);

    useEffect(() => {
        checkIfInCart();

        const handleCartChange = () => checkIfInCart();
        window.addEventListener('cart-change', handleCartChange);
        return () => window.removeEventListener('cart-change', handleCartChange);
    }, [productId]);

    const checkIfInCart = async () => {
        const token = localStorage.getItem('token');
        if (!token) return;

        try {
            const res = await cartApi.getCart();
            const items = res.data.data?.items || [];
            const isInCart = items.some((item: any) => item.product.id === productId);
            setAdded(isInCart);
        } catch (error) {
            console.error('Failed to check cart:', error);
        }
    };

    const handleAddToCart = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            router.push('/auth/login');
            return;
        }

        setLoading(true);
        try {
            await cartApi.addToCart(productId, 1);
            setAdded(true);
            window.dispatchEvent(new Event('cart-change'));
            setTimeout(() => setAdded(false), 3000);
        } catch (err: any) {
            if (err.response?.status === 401) {
                router.push('/auth/login');
            } else {
                console.error(err);
                alert('Failed to add to cart');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <Button
            size="lg"
            className={`w-full py-6 text-lg transition-all ${added ? 'bg-green-600 hover:bg-green-700' : ''}`}
            onClick={handleAddToCart}
            disabled={loading || added}
        >
            {loading ? 'Adding...' : added ? 'Added to Cart! ✅' : 'Add to Cart'}
        </Button>
    );
}
