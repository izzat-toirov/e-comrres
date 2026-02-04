'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { productApi } from '@/services/api/products';
import { categoryApi } from '@/services/api/categories';
import { uploadApi } from '@/services/api/upload';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

export default function NewProduct() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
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

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await categoryApi.getAll();
                // Response structure check: usually { success: true, data: [...] }
                setCategories(res.data.data || []);
            } catch (error) {
                console.error('Failed to fetch categories:', error);
            }
        };
        fetchCategories();
    }, []);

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
        setLoading(true);

        try {
            // 1. Create product
            const productData = {
                ...formData,
                price: Number(formData.price),
                stock: Number(formData.stock),
            };

            const res = await productApi.create(productData);
            const productId = res.data.data.id;

            // 2. Upload images if any
            if (files.length > 0 && productId) {
                await uploadApi.uploadProductImages(files, productId);
            }

            alert('Product created successfully!');
            router.push('/admin/products');
        } catch (error: any) {
            console.error('Failed to create product:', error);
            alert(error.response?.data?.message || 'Failed to create product');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto px-4 py-12">
            <h1 className="text-3xl font-bold mb-8">Add New Product</h1>

            <form onSubmit={handleSubmit} className="space-y-6 bg-white dark:bg-zinc-900 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-zinc-800">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <Label htmlFor="title">Product Title</Label>
                        <Input id="title" name="title" value={formData.title} onChange={handleChange} required placeholder="Premium T-Shirt" />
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
                        <Input id="price" name="price" type="number" step="0.01" value={formData.price} onChange={handleChange} required placeholder="29.99" />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="stock">Stock Quantity</Label>
                        <Input id="stock" name="stock" type="number" value={formData.stock} onChange={handleChange} required placeholder="100" />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="color">Color</Label>
                        <Input id="color" name="color" value={formData.color} onChange={handleChange} placeholder="Black" />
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
                    <Textarea id="description" name="description" value={formData.description} onChange={handleChange} rows={4} placeholder="High quality cotton t-shirt..." />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="images">Product Images</Label>
                    <Input id="images" type="file" multiple onChange={handleFileChange} accept="image/*" />
                    <p className="text-xs text-gray-500">You can select multiple images. The first one will be the primary image.</p>
                </div>

                <div className="pt-4 flex gap-4">
                    <Button type="submit" className="flex-1" disabled={loading}>
                        {loading ? 'Creating...' : 'Create Product'}
                    </Button>
                    <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
                </div>
            </form>
        </div>
    );
}
