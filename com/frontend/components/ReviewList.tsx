'use client';

import { useEffect, useState } from 'react';
import { reviewsApi } from '@/services/api/reviews';
import { User } from '@/types';

interface Review {
    id: string;
    rating: number;
    comment: string;
    createdAt: string;
    user: {
        name: string;
    };
}

export default function ReviewList({ productId }: { productId: string }) {
    const [reviews, setReviews] = useState<Review[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchReviews();
        // Listen for new reviews
        window.addEventListener('review-added', fetchReviews);
        return () => window.removeEventListener('review-added', fetchReviews);
    }, [productId]);

    const fetchReviews = async () => {
        try {
            const res = await reviewsApi.getByProduct(productId);
            setReviews((res.data as unknown as Review[]) || []);
        } catch (error) {
            console.error('Failed to fetch reviews', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="py-4 text-gray-500">Loading reviews...</div>;

    if (reviews.length === 0) {
        return <div className="py-8 text-center text-gray-500 bg-gray-50 dark:bg-zinc-800/50 rounded-lg">No reviews yet. Be the first to review!</div>;
    }

    return (
        <div className="space-y-6">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Customer Reviews ({reviews.length})</h3>
            <div className="grid gap-4">
                {reviews.map((review) => (
                    <div key={review.id} className="p-4 bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 rounded-xl shadow-sm">
                        <div className="flex justify-between items-start mb-2">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white font-bold text-xs uppercase">
                                    {review.user.name.charAt(0)}
                                </div>
                                <span className="font-semibold text-gray-900 dark:text-white">{review.user.name}</span>
                            </div>
                            <span className="text-xs text-gray-500">{new Date(review.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div className="flex mb-2">
                            {[...Array(5)].map((_, i) => (
                                <svg
                                    key={i}
                                    className={`w-4 h-4 ${i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300 dark:text-gray-600'}`}
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                                </svg>
                            ))}
                        </div>
                        <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">{review.comment}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}
