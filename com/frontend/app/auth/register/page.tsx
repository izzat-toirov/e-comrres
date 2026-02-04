'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { authApi } from '@/services/api/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Link from 'next/link';

export default function RegisterPage() {
    const router = useRouter();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        phoneNumber: '',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            await authApi.register(formData);
            router.push('/auth/login?registered=true');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA] dark:bg-black p-4 relative overflow-hidden">
            {/* Background elements */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
                <div className="absolute -bottom-[30%] -right-[10%] w-[70%] h-[70%] rounded-full bg-gradient-to-tl from-emerald-200/30 to-teal-200/30 blur-3xl" />
                <div className="absolute top-[10%] -left-[10%] w-[60%] h-[60%] rounded-full bg-gradient-to-br from-indigo-100/40 to-cyan-100/40 blur-3xl" />
            </div>

            <div className="w-full max-w-md space-y-8 bg-white/80 dark:bg-zinc-900/80 p-8 rounded-2xl shadow-xl backdrop-blur-xl border border-white/20 dark:border-zinc-800 z-10 relative">
                <div>
                    <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                        Create an account
                    </h2>
                    <p className="mt-2 text-center text-sm text-gray-600 dark:text-gray-400">
                        Or{' '}
                        <Link href="/auth/login" className="font-medium text-black dark:text-white hover:underline">
                            sign in to your account
                        </Link>
                    </p>
                </div>
                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        <Input
                            type="text"
                            placeholder="Full Name"
                            required
                            autoComplete="name"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="h-12 bg-gray-50 dark:bg-zinc-800/50 border-gray-200 dark:border-zinc-700 focus:ring-black dark:focus:ring-white transition-all duration-200"
                        />
                        <Input
                            type="email"
                            placeholder="Email address"
                            required
                            autoComplete="email"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            className="h-12 bg-gray-50 dark:bg-zinc-800/50 border-gray-200 dark:border-zinc-700 focus:ring-black dark:focus:ring-white transition-all duration-200"
                        />
                        <Input
                            type="password"
                            placeholder="Password"
                            required
                            autoComplete="new-password"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            className="h-12 bg-gray-50 dark:bg-zinc-800/50 border-gray-200 dark:border-zinc-700 focus:ring-black dark:focus:ring-white transition-all duration-200"
                        />
                        <Input
                            type="tel"
                            placeholder="Phone Number"
                            autoComplete="tel"
                            value={formData.phoneNumber}
                            onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                            className="h-12 bg-gray-50 dark:bg-zinc-800/50 border-gray-200 dark:border-zinc-700 focus:ring-black dark:focus:ring-white transition-all duration-200"
                        />
                    </div>

                    {error && <p className="text-red-500 text-sm">{error}</p>}

                    <Button
                        type="submit"
                        disabled={loading}
                        className="w-full h-12 text-base font-semibold bg-black hover:bg-zinc-800 text-white shadow-lg hover:shadow-xl transition-all duration-300 rounded-lg"
                    >
                        {loading ? 'Creating account...' : 'Sign up'}
                    </Button>
                </form>
            </div>
        </div>
    );
}
