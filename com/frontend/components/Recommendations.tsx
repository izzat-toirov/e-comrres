'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ollamaApi } from '@/services/api/ollama';

interface RecommendationsProps {
    productId: string;
}

export default function Recommendations({ productId }: RecommendationsProps) {
    const [products, setProducts] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchRecommendations = async () => {
            try {
                const response = await ollamaApi.getRecommendations(productId);
                const data = response.data as any;
                setProducts(data.data || []);
            } catch (error) {
                console.error('Recommendation error:', error);
            } finally {
                setIsLoading(false);
            }
        };

        if (productId) {
            fetchRecommendations();
        }
    }, [productId]);

    if (isLoading) return (
        <div className="py-8">
            <div className="h-6 w-48 bg-gray-200 dark:bg-zinc-800 rounded animate-pulse mb-6"></div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="space-y-3">
                        <div className="aspect-[3/4] bg-gray-200 dark:bg-zinc-800 rounded-xl animate-pulse"></div>
                        <div className="h-4 w-3/4 bg-gray-200 dark:bg-zinc-800 rounded animate-pulse"></div>
                        <div className="h-4 w-1/2 bg-gray-200 dark:bg-zinc-800 rounded animate-pulse"></div>
                    </div>
                ))}
            </div>
        </div>
    );

    if (products.length === 0) return null;

    return (
        <div className="py-12 border-t border-gray-100 dark:border-zinc-800">
            <div className="flex items-center gap-3 mb-8">
                <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg text-purple-600 dark:text-purple-400">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2 2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z" /><path d="m4.93 10.93 1.41 1.41" /><path d="M2 18h2" /><path d="M20 18h2" /><path d="m19.07 10.93-1.41 1.41" /><path d="M22 22H2" /><path d="m8 22 4-10 4 10" /></svg>
                </div>
                <h2 className="text-2xl font-bold">Sizga yoqishi mumkin (AI)</h2>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
                {products.map((product) => (
                    <Link key={product.id} href={`/products/${product.id}`} className="group">
                        <div className="aspect-[3/4] bg-gray-100 dark:bg-zinc-900 rounded-xl overflow-hidden mb-3 relative">
                            {product.images && product.images[0] ? (
                                <img
                                    src={product.images[0].imageUrl}
                                    alt={product.title}
                                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-400">
                                    No image
                                </div>
                            )}
                            <div className="absolute top-2 right-2 bg-white/90 dark:bg-black/90 backdrop-blur px-2 py-1 rounded text-xs font-semibold">
                                {product.category.name}
                            </div>
                        </div>
                        <h3 className="font-medium text-gray-900 dark:text-white truncate">{product.title}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{product.price.toLocaleString()} so'm</p>
                    </Link>
                ))}
            </div>
        </div>
    );
}
