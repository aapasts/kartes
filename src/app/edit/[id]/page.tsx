'use client'

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { createClient } from '@/utils/supabase/client';
import { saveCard, getCard } from '@/lib/db';
import { BarcodeType } from '@/types';
import { validateEAN13, calculateEAN13Checksum } from '@/lib/barcode';
import BarcodeRenderer from '@/components/BarcodeRenderer';
import { ArrowLeft, Save } from 'lucide-react';
import Link from 'next/link';

export default function EditCard() {
    const { id } = useParams() as { id: string };
    const router = useRouter();
    const supabase = createClient();
    const [loading, setLoading] = useState(true);

    const [form, setForm] = useState({
        card_name: '',
        barcode_value: '',
        barcode_type: 'CODE128' as BarcodeType,
        color: '#3b82f6',
        notes: '',
        logo_url: '',
        user_id: '',
        created_at: '',
    });

    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (id) {
            getCard(id).then(c => {
                if (c) {
                    setForm({
                        card_name: c.card_name,
                        barcode_value: c.barcode_value,
                        barcode_type: c.barcode_type,
                        color: c.color || '#3b82f6',
                        notes: c.notes || '',
                        logo_url: c.logo_url || '',
                        user_id: c.user_id,
                        created_at: c.created_at,
                    });
                }
                setLoading(false);
            });
        }
    }, [id]);

    const handleChange = (field: string, value: string) => {
        setForm(prev => ({ ...prev, [field]: value }));
        setError(null);

        // Auto-calculate EAN13 checksum if length is 12
        if (field === 'barcode_value' && form.barcode_type === 'EAN13' && value.length === 12) {
            const checksum = calculateEAN13Checksum(value);
            setForm(prev => ({ ...prev, barcode_value: value + checksum }));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        // Validation
        if (form.barcode_type === 'EAN13') {
            if (!validateEAN13(form.barcode_value)) {
                setError('Invalid EAN13 code. Must be 13 digits with correct checksum.');
                return;
            }
        }

        const now = new Date().toISOString();
        const updatedCard = {
            id: id,
            ...form,
            updated_at: now,
            pending_sync: true,
        };

        await saveCard(updatedCard);
        router.push(`/card/${id}`);
    };

    if (loading) return <div className="p-10 text-center">Loading...</div>;

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <header className="bg-white px-4 py-3 flex items-center shadow-sm">
                <Link href={`/card/${id}`} className="mr-4 text-gray-600"><ArrowLeft /></Link>
                <h1 className="text-xl font-bold text-gray-800">Edit Card</h1>
            </header>

            <main className="flex-1 p-4 max-w-lg mx-auto w-full">
                <div className="bg-white rounded-xl shadow-sm p-6 mb-6 flex flex-col items-center justify-center min-h-[150px]">
                    {form.barcode_value ? (
                        <BarcodeRenderer
                            value={form.barcode_value}
                            type={form.barcode_type}
                            className={`w-full h-full object-contain ${form.barcode_type === 'IMAGE' ? '' : 'max-h-32'}`}
                        />
                    ) : (
                        <p className="text-gray-400 text-sm">Barcode Preview</p>
                    )}
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Card Name</label>
                        <input
                            required
                            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            value={form.card_name}
                            onChange={e => handleChange('card_name', e.target.value)}
                            placeholder="e.g. Maxima"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Type</label>
                        <select
                            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            value={form.barcode_type}
                            onChange={e => handleChange('barcode_type', e.target.value)}
                        >
                            <option value="CODE128">CODE128 (Default)</option>
                            <option value="EAN13">EAN13</option>
                            <option value="QR">QR Code</option>
                            <option value="IMAGE">Image</option>
                        </select>
                    </div>

                    <div>
                        {form.barcode_type !== 'IMAGE' ? (
                            <>
                                <label className="block text-sm font-medium text-gray-700">Value</label>
                                <input
                                    required
                                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                    value={form.barcode_value}
                                    onChange={e => handleChange('barcode_value', e.target.value)}
                                    placeholder={form.barcode_type === 'EAN13' ? '12 or 13 digits' : form.barcode_type === 'QR' ? 'http://... or text' : 'Any value'}
                                />
                            </>
                        ) : (
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Image</label>
                                <p className="text-sm text-gray-500 mb-1">Replace image</p>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={async (e) => {
                                        const file = e.target.files?.[0];
                                        if (file) {
                                            const { data: { user } } = await supabase.auth.getUser();
                                            if (!user) return;

                                            const fileExt = file.name.split('.').pop();
                                            const fileName = `${user.id}/${crypto.randomUUID()}.${fileExt}`;
                                            const { error: uploadError } = await supabase.storage
                                                .from('card_images')
                                                .upload(fileName, file);

                                            if (uploadError) {
                                                console.error('Upload failed', uploadError);
                                                setError('Image upload failed. Please try again.');
                                                return;
                                            }

                                            const { data: { publicUrl } } = supabase.storage
                                                .from('card_images')
                                                .getPublicUrl(fileName);

                                            handleChange('barcode_value', publicUrl);
                                        }
                                    }}
                                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                                />
                            </div>
                        )}
                        {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Color</label>
                        <div className="flex gap-2 mt-1 overflow-x-auto pb-2">
                            {['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#6366f1', '#14b8a6'].map(c => (
                                <button
                                    key={c}
                                    type="button"
                                    onClick={() => handleChange('color', c)}
                                    className={`w-8 h-8 rounded-full border-2 ${form.color === c ? 'border-gray-600 scale-110' : 'border-transparent'}`}
                                    style={{ backgroundColor: c }}
                                />
                            ))}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Logo (Optional)</label>
                        <div className="mt-1 flex items-center gap-4">
                            {form.logo_url && (
                                <img src={form.logo_url} alt="Logo" className="w-10 h-10 object-contain rounded-md border" />
                            )}
                            <input
                                type="file"
                                accept="image/*"
                                onChange={async (e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                        const { data: { user } } = await supabase.auth.getUser();
                                        if (!user) return;

                                        const fileExt = file.name.split('.').pop();
                                        const fileName = `logos/${user.id}/${crypto.randomUUID()}.${fileExt}`;
                                        const { error: uploadError } = await supabase.storage
                                            .from('card_images')
                                            .upload(fileName, file);

                                        if (uploadError) {
                                            console.error('Logo upload failed', uploadError);
                                            return;
                                        }

                                        const { data: { publicUrl } } = supabase.storage
                                            .from('card_images')
                                            .getPublicUrl(fileName);

                                        handleChange('logo_url', publicUrl);
                                    }
                                }}
                                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Notes (Optional)</label>
                        <textarea
                            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            rows={2}
                            value={form.notes}
                            onChange={e => handleChange('notes', e.target.value)}
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                        <Save className="h-5 w-5" /> Update Card
                    </button>
                </form>
            </main>
        </div>
    );
}
