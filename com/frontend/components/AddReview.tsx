'use client';

import { useState } from 'react';
import { reviewsApi } from '@/services/api/reviews';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

export default function AddReview({ productId }: { productId: string }) {
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Simple auth check (in a real app, check context/localStorage)
        const user = localStorage.getItem('user');
        if (!user) {
            setMessage('Please login to write a review.');
            return;
        }

        setIsSubmitting(true);
        setMessage('');

        try {
            await reviewsApi.create({ productId, rating, comment });
            setComment('');
            setRating(5);
            setMessage('Review submitted successfully!');
            // Trigger refresh in ReviewList
            window.dispatchEvent(new Event('review-added'));
            setTimeout(() => setMessage(''), 3000);
        } catch (error: any) {
            console.error('Failed to submit review', error);
            if (error.response?.data?.message) {
                setMessage(error.response.data.message);
            } else {
                setMessage('Failed to submit review. You may have already reviewed this product.');
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="p-6 bg-gray-50 dark:bg-zinc-800/30 rounded-2xl border border-gray-100 dark:border-zinc-800">
            <h3 className="text-lg font-bold mb-4 text-gray-900 dark:text-white">Write a Review</h3>

            {message && (
                <div className={`p-3 mb-4 rounded-lg text-sm font-medium ${message.includes('success') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {message}
                </div>
            )}

            <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Rating</label>
                <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                        <button
                            key={star}
                            type="button"
                            onClick={() => setRating(star)}
                            className="focus:outline-none transition-transform hover:scale-110"
                        >
                            <svg
                                className={`w-8 h-8 ${star <= rating ? 'text-yellow-400 fill-current' : 'text-gray-300 dark:text-gray-600'}`}
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                            </svg>
                        </button>
                    ))}
                </div>
            </div>

            <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Your Review</label>
                <Textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Tell us what you think about this product..."
                    required
                    className="min-h-[100px] bg-white dark:bg-zinc-900"
                />
            </div>

            <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
                {isSubmitting ? 'Submitting...' : 'Submit Review'}
            </Button>
        </form>
    );
}
