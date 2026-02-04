'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { productApi } from '@/services/api/products';
import { categoryApi } from '@/services/api/categories';
import { uploadApi } from '@/services/api/upload';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { apiService } from '@/services/api/index';

export default function EditProduct({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [categories, setCategories] = useState<any[]>([]);
    const [files, setFiles] = useState<File[]>([]);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        price: '',
        stock: '',
        color: '',
        size: '',
        categoryId: '',
    });
    const [currentImages, setCurrentImages] = useState<any[]>([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [productRes, catRes] = await Promise.all([
                    productApi.getById(id),
                    categoryApi.getAll(),
                ]);

                const product = productRes.data.data;
                setFormData({
                    title: product.title,
                    description: product.description || '',
                    price: product.price.toString(),
                    stock: product.stock.toString(),
                    color: product.color || '',
                    size: product.size || '',
                    categoryId: product.categoryId || '',
                });
                setCurrentImages(product.images || []);
                setCategories(catRes.data.data || []);
            } catch (error) {
                console.error('Failed to fetch product data:', error);
                alert('Failed to load product details');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setFiles(Array.from(e.target.files));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setUpdating(true);

        try {
            const productData = {
                ...formData,
                price: Number(formData.price),
                stock: Number(formData.stock),
            };

            await productApi.update(id, productData);

            // Upload new images if any
            if (files.length > 0) {
                await uploadApi.uploadProductImages(files, id);
            }

            alert('Product updated successfully!');
            router.push('/admin/products');
        } catch (error: any) {
            console.error('Failed to update product:', error);
            alert(error.response?.data?.message || 'Failed to update product');
        } finally {
            setUpdating(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-black"></div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto px-4 py-12">
            <h1 className="text-3xl font-bold mb-8">Edit Product</h1>

            <form onSubmit={handleSubmit} className="space-y-6 bg-white dark:bg-zinc-900 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-zinc-800">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <Label htmlFor="title">Product Title</Label>
                        <Input id="title" name="title" value={formData.title} onChange={handleChange} required />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="categoryId">Category</Label>
                        <select
                            id="categoryId"
                            name="categoryId"
                            value={formData.categoryId}
                            onChange={handleChange}
                            required
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <option value="">Select a category</option>
                            {categories.map(cat => (
                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="price">Price ($)</Label>
                        <Input id="price" name="price" type="number" step="0.01" value={formData.price} onChange={handleChange} required />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="stock">Stock Quantity</Label>
                        <Input id="stock" name="stock" type="number" value={formData.stock} onChange={handleChange} required />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="color">Color</Label>
                        <Input id="color" name="color" value={formData.color} onChange={handleChange} />
                    </div>

                    <div className="space-y-2 col-span-2">
                        <Label>Sizes (bir nechta tanlash mumkin)</Label>
                        <div className="flex flex-wrap gap-2">
                            {['S', 'M', 'L', 'XL', 'XXL', '38', '39', '40', '41', '42', '43', '44', '45'].map(size => (
                                <button
                                    key={size}
                                    type="button"
                                    onClick={() => {
                                        const currentSizes = formData.size ? formData.size.split(', ') : [];
                                        const newSizes = currentSizes.includes(size)
                                            ? currentSizes.filter(s => s !== size)
                                            : [...currentSizes, size];
                                        setFormData(prev => ({ ...prev, size: newSizes.join(', ') }));
                                    }}
                                    className={`px-4 py-2 rounded-lg border transition-all ${formData.size.split(', ').includes(size)
                                            ? 'bg-black text-white border-black'
                                            : 'bg-white text-gray-700 border-gray-200 hover:border-black'
                                        }`}
                                >
                                    {size}
                                </button>
                            ))}
                        </div>
                        <Input
                            id="size"
                            name="size"
                            value={formData.size}
                            onChange={handleChange}
                            placeholder="Yoki o'zingiz kiriting (vergul bilan ajrating)"
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea id="description" name="description" value={formData.description} onChange={handleChange} rows={4} />
                </div>

                <div className="space-y-4">
                    <Label>Current Images</Label>
                    <div className="flex flex-wrap gap-4">
                        {currentImages.map((img, idx) => (
                            <div key={idx} className="relative w-24 h-24 rounded-lg overflow-hidden border border-gray-200">
                                <img
                                    src={img.imageUrl.startsWith('http') ? img.imageUrl : `${apiService.getBaseUrl()}${img.imageUrl}`}
                                    alt="Product"
                                    className="w-full h-full object-cover"
                                />
                            </div>
                        ))}
                    </div>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="images">Add New Images</Label>
                    <Input id="images" type="file" multiple onChange={handleFileChange} accept="image/*" />
                </div>

                <div className="pt-4 flex gap-4">
                    <Button type="submit" className="flex-1" disabled={updating}>
                        {updating ? 'Updating...' : 'Update Product'}
                    </Button>
                    <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
                </div>
            </form>
        </div>
    );
}
