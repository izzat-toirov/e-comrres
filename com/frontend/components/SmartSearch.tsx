'use client';

import { useState } from 'react';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { ollamaApi } from '@/services/api/ollama';

interface SmartSearchProps {
    onSearch: (results: any[]) => void;
    onClear: () => void;
}

export default function SmartSearch({ onSearch, onClear }: SmartSearchProps) {
    const [query, setQuery] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!query.trim()) return;

        setIsLoading(true);
        try {
            const response = await ollamaApi.smartSearch({ query });
            const data = response.data as any;
            onSearch(data.data);
        } catch (error) {
            console.error('Smart search error:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleClear = () => {
        setQuery('');
        onClear();
    };

    return (
        <form onSubmit={handleSearch} className="w-full max-w-2xl mx-auto mb-8">
            <div className="relative flex items-center w-full">
                <div className="absolute left-3 text-purple-600 dark:text-purple-400 animate-pulse">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2 2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z" /><path d="m4.93 10.93 1.41 1.41" /><path d="M2 18h2" /><path d="M20 18h2" /><path d="m19.07 10.93-1.41 1.41" /><path d="M22 22H2" /><path d="m8 22 4-10 4 10" /></svg>
                </div>
                <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="AI Qidiruv: 'Yozgi qizil ko'ylak' yoki 'Arzon krossovkalar'..."
                    className="pl-10 pr-24 h-12 text-base rounded-2xl bg-white dark:bg-zinc-900 border-purple-200 dark:border-purple-900/30 focus-visible:ring-purple-500 shadow-sm"
                />
                <div className="absolute right-1.5 flex gap-1">
                    {query && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-9 w-9 text-gray-400 hover:text-gray-600"
                            onClick={handleClear}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                        </Button>
                    )}
                    <Button
                        type="submit"
                        disabled={isLoading}
                        className="h-9 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-medium px-4"
                    >
                        {isLoading ? (
                            <span className="flex items-center gap-2">
                                <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                            </span>
                        ) : (
                            'Izlash'
                        )}
                    </Button>
                </div>
            </div>
            <p className="text-xs text-center mt-2 text-gray-400">
                AI yordamida tabiiy tilda qidirib ko'ring ✨
            </p>
        </form>
    );
}
