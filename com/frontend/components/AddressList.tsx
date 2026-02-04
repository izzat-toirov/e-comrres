'use client';

import { useState, useEffect } from 'react';
import { addressesApi } from '@/services/api/addresses';
import { Address } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';

export default function AddressList() {
    const [addresses, setAddresses] = useState<Address[]>([]);
    const [loading, setLoading] = useState(true);
    const [isAdding, setIsAdding] = useState(false);
    const [newAddress, setNewAddress] = useState({
        street: '',
        city: '',
        state: '',
        zipCode: '',
        country: '',
        isDefault: false,
    });

    useEffect(() => {
        fetchAddresses();
    }, []);

    const fetchAddresses = async () => {
        try {
            const res = await addressesApi.getMyAddresses();
            setAddresses((res.data as unknown as Address[]) || []);
        } catch (error) {
            console.error('Failed to fetch addresses', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await addressesApi.create(newAddress);
            setIsAdding(false);
            setNewAddress({
                street: '',
                city: '',
                state: '',
                zipCode: '',
                country: '',
                isDefault: false,
            });
            fetchAddresses();
        } catch (error) {
            console.error('Failed to create address', error);
            alert('Failed to add address');
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure?')) return;
        try {
            await addressesApi.delete(id);
            fetchAddresses();
        } catch (error) {
            console.error('Failed to delete address', error);
        }
    };

    if (loading) return <div>Loading addresses...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h3 className="text-xl font-semibold">My Addresses</h3>
                <Button onClick={() => setIsAdding(!isAdding)} variant="outline">
                    {isAdding ? 'Cancel' : 'Add New Address'}
                </Button>
            </div>

            {isAdding && (
                <form onSubmit={handleCreate} className="space-y-4 p-4 border rounded-lg bg-gray-50 dark:bg-zinc-800/50">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input
                            placeholder="Street Address"
                            value={newAddress.street}
                            onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
                            required
                        />
                        <Input
                            placeholder="City"
                            value={newAddress.city}
                            onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                            required
                        />
                        <Input
                            placeholder="State/Province"
                            value={newAddress.state}
                            onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                        />
                        <Input
                            placeholder="Zip/Postal Code"
                            value={newAddress.zipCode}
                            onChange={(e) => setNewAddress({ ...newAddress, zipCode: e.target.value })}
                            required
                        />
                        <Input
                            placeholder="Country"
                            value={newAddress.country}
                            onChange={(e) => setNewAddress({ ...newAddress, country: e.target.value })}
                            required
                        />
                    </div>
                    <div className="flex items-center space-x-2">
                        <Checkbox
                            id="isDefault"
                            checked={newAddress.isDefault}
                            onCheckedChange={(checked: boolean | 'indeterminate') => setNewAddress({ ...newAddress, isDefault: checked === true })}
                        />
                        <label htmlFor="isDefault" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                            Set as default address
                        </label>
                    </div>
                    <Button type="submit">Save Address</Button>
                </form>
            )}

            <div className="grid gap-4 md:grid-cols-2">
                {addresses.map((addr) => (
                    <div key={addr.id} className="p-4 border rounded-lg relative hover:border-black dark:hover:border-white transition-colors">
                        {addr.isDefault && (
                            <span className="absolute top-2 right-2 px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded-full">Default</span>
                        )}
                        <p className="font-medium">{addr.street}</p>
                        <p className="text-sm text-gray-500">{addr.city}, {addr.state} {addr.zipCode}</p>
                        <p className="text-sm text-gray-500">{addr.country}</p>
                        <div className="mt-4 flex gap-2">
                            <Button variant="destructive" size="sm" onClick={() => handleDelete(addr.id)}>Delete</Button>
                        </div>
                    </div>
                ))}
                {addresses.length === 0 && !isAdding && (
                    <p className="text-gray-500">No addresses found.</p>
                )}
            </div>
        </div>
    );
}
