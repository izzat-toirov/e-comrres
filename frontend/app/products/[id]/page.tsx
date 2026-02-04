import { Product } from '@/types';
import AddToCart from '@/components/AddToCart';
import { Metadata } from 'next';
import { productApi } from '@/services/api/products';
import { apiService } from '@/services/api/index';
import Link from 'next/link';
import ReviewList from '@/components/ReviewList';
import AddReview from '@/components/AddReview';
import Recommendations from '@/components/Recommendations';

async function getProduct(id: string) {
    try {
        const res = await productApi.getById(id);
        return res.data.data;
    } catch (error) {
        console.error('Error fetching product:', error);
        return null;
    }
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
    const { id } = await params;
    const product = await getProduct(id);

    if (!product) {
        return {
            title: 'Product Not Found',
        };
    }

    return {
        title: `${product.title} | E-Commerce`,
        description: product.description || 'View product details',
    };
}

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const product = await getProduct(id);

    if (!product) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 dark:bg-black">
                <div className="text-center space-y-4">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Product Not Found</h1>
                    <p className="text-gray-600 dark:text-gray-400">The product you're looking for doesn't exist.</p>
                    <Link href="/products" className="inline-block mt-4 px-6 py-3 bg-black dark:bg-white text-white dark:text-black rounded-full font-medium hover:opacity-90 transition">
                        Back to Products
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 dark:from-black dark:via-zinc-950 dark:to-black">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                {/* Breadcrumb */}
                <nav className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mb-8">
                    <Link href="/" className="hover:text-gray-900 dark:hover:text-white transition">Home</Link>
                    <span>/</span>
                    <Link href="/products" className="hover:text-gray-900 dark:hover:text-white transition">Products</Link>
                    <span>/</span>
                    <span className="text-gray-900 dark:text-white font-medium">{product.title}</span>
                </nav>

                <div className="lg:grid lg:grid-cols-2 lg:gap-12 lg:items-start">
                    {/* Image Gallery */}
                    <div className="relative">
                        <div className="sticky top-8">
                            <div className="aspect-[4/5] w-full rounded-3xl overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200 dark:from-zinc-800 dark:to-zinc-900 shadow-2xl">
                                {product.images && product.images.length > 0 ? (
                                    <img
                                        src={product.images[0].imageUrl.startsWith('http') ? product.images[0].imageUrl : `${apiService.getBaseUrl()}${product.images[0].imageUrl}`}
                                        alt={product.title}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="text-gray-300 dark:text-gray-700">
                                            <rect width="18" height="18" x="3" y="3" rx="2" ry="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                                        </svg>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Product Info */}
                    <div className="mt-10 lg:mt-0 space-y-8">
                        {/* Title and Price */}
                        <div>
                            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-gray-900 dark:text-white mb-4">
                                {product.title}
                            </h1>
                            <div className="flex items-baseline gap-4">
                                <span className="text-4xl font-bold text-gray-900 dark:text-white">
                                    ${product.price}
                                </span>
                                <span className="text-lg text-gray-500 dark:text-gray-400 line-through">
                                    ${(Number(product.price) * 1.3).toFixed(2)}
                                </span>
                                <span className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-sm font-semibold rounded-full">
                                    Save 30%
                                </span>
                            </div>
                        </div>

                        {/* Description */}
                        <div className="prose dark:prose-invert max-w-none">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Description</h3>
                            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                                {product.description}
                            </p>
                        </div>

                        {/* Product Details */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 p-6 bg-gray-50 dark:bg-zinc-900/50 rounded-2xl border border-gray-100 dark:border-zinc-800">
                            <div>
                                <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Color</h4>
                                <p className="text-base font-semibold text-gray-900 dark:text-white">{product.color}</p>
                            </div>
                            <div>
                                <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Size</h4>
                                <p className="text-base font-semibold text-gray-900 dark:text-white">{product.size}</p>
                            </div>
                            <div>
                                <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Availability</h4>
                                <p className={`text-base font-semibold ${product.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                    {product.stock > 0 ? (
                                        product.stock <= 5 ? `Only ${product.stock} left!` : `${product.stock} in stock`
                                    ) : 'Out of Stock'}
                                </p>
                            </div>
                        </div>

                        {/* Features */}
                        <div className="space-y-3">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Features</h3>
                            <ul className="space-y-2">
                                {['Premium Quality Materials', 'Fast & Free Shipping', '30-Day Return Policy', 'Secure Payment'].map((feature, idx) => (
                                    <li key={idx} className="flex items-center gap-3 text-gray-600 dark:text-gray-400">
                                        <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                        </svg>
                                        {feature}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Add to Cart */}
                        <div className="pt-6 border-t border-gray-200 dark:border-zinc-800">
                            {product.stock > 0 ? (
                                <AddToCart productId={product.id} />
                            ) : (
                                <div className="p-4 bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/20 rounded-xl text-center">
                                    <p className="text-red-600 dark:text-red-400 font-semibold text-lg">
                                        Sorry, this item is currently out of stock.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Recommendations Section */}
                <Recommendations productId={product.id} />

                {/* Reviews Section */}
                <div className="mt-16 pt-16 border-t border-gray-200 dark:border-zinc-800">
                    <div className="lg:grid lg:grid-cols-12 lg:gap-8">
                        <div className="lg:col-span-4 mb-8 lg:mb-0">
                            <AddReview productId={product.id} />
                        </div>
                        <div className="lg:col-span-8">
                            <ReviewList productId={product.id} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
