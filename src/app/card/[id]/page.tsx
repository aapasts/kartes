'use client'

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { getCard, deleteCardSoft, saveCard } from '@/lib/db';
import { LocalDiscountCard } from '@/types';
import BarcodeRenderer from '@/components/BarcodeRenderer';
import { ArrowLeft, Trash2, Edit2 } from 'lucide-react';
import Link from 'next/link';
import { createClient } from '@/utils/supabase/client';

export default function CardDetails() {
    const { id } = useParams() as { id: string };
    const router = useRouter();
    const [card, setCard] = useState<LocalDiscountCard | null>(null);
    const [loading, setLoading] = useState(true);
    const [isEditingNotes, setIsEditingNotes] = useState(false);
    const [notes, setNotes] = useState('');

    useEffect(() => {
        if (id) {
            getCard(id).then(c => {
                if (c) {
                    setCard(c);
                    setNotes(c.notes || '');
                }
                setLoading(false);
            });
        }
    }, [id]);

    const handleDelete = async () => {
        if (!confirm('Are you sure you want to delete this card?')) return;
        await deleteCardSoft(id);
        router.push('/');
    };

    const handleSaveNotes = async () => {
        if (!card) return;
        const updated = { ...card, notes, pending_sync: true, updated_at: new Date().toISOString() };
        setCard(updated);
        await saveCard(updated); // Save locally, triggering sync later
        setIsEditingNotes(false);
    };

    // Simple check for auth
    useEffect(() => {
        const supabase = createClient();
        supabase.auth.getUser().then(({ data }) => {
            if (!data.user) router.push('/login');
        })
    }, []);

    if (loading) return <div className="p-10 text-center">Loading...</div>;
    if (!card) return <div className="p-10 text-center">Card not found</div>;

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <header className="bg-white px-4 py-3 flex items-center justify-between shadow-sm sticky top-0 z-10">
                <Link href="/" className="p-2 -ml-2 text-gray-600"><ArrowLeft /></Link>
                <h1 className="text-xl font-bold text-gray-800 truncate max-w-[200px]">{card.card_name}</h1>
                <div className="flex gap-1">
                    <Link href={`/edit/${id}`} className="p-2 text-gray-600 hover:bg-gray-50 rounded-full">
                        <Edit2 className="h-5 w-5" />
                    </Link>
                    <button onClick={handleDelete} className="p-2 text-red-500 hover:bg-red-50 rounded-full">
                        <Trash2 className="h-5 w-5" />
                    </button>
                </div>
            </header>

            <main className="flex-1 p-4 max-w-lg mx-auto w-full flex flex-col">
                {/* Card Presentation */}
                <div
                    className="rounded-2xl shadow-lg p-6 mb-8 text-white relative overflow-hidden"
                    style={{ backgroundColor: card.color || '#3b82f6' }}
                >
                    {card.barcode_type === 'IMAGE' ? (
                        <div className="absolute inset-0 bg-black/50 z-0">
                            <img src={card.barcode_value} alt="Card" className="w-full h-full object-cover opacity-50" />
                        </div>
                    ) : null}
                    <div className="relative z-10">
                        <h2 className="text-2xl font-bold mb-1">{card.card_name}</h2>
                        {card.barcode_type !== 'IMAGE' && (
                            <p className="opacity-80 font-mono text-sm">{card.barcode_value}</p>
                        )}
                    </div>
                    {/* Decorative Circle */}
                    <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white opacity-10 rounded-full" />
                </div>

                {/* Large Barcode */}
                <div className="bg-white rounded-xl shadow-sm p-8 flex flex-col items-center justify-center space-y-4">
                    <BarcodeRenderer
                        value={card.barcode_value}
                        type={card.barcode_type}
                        className={`w-full h-auto ${card.barcode_type === 'IMAGE' ? 'max-h-[300px] object-contain' : 'max-h-[150px]'}`}
                    />
                    {card.barcode_type !== 'IMAGE' && (
                        <p className="text-2xl font-mono font-bold tracking-widest text-gray-800">
                            {card.barcode_value}
                        </p>
                    )}
                </div>

                {/* Details / Notes */}
                {/* Details / Notes */}
                <div className="mt-6">
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider">Notes</h3>
                        <button
                            onClick={() => setIsEditingNotes(!isEditingNotes)}
                            className="text-blue-600 hover:text-blue-800 p-1"
                        >
                            <Edit2 className="h-4 w-4" />
                        </button>
                    </div>

                    {isEditingNotes ? (
                        <div className="bg-white rounded-lg p-4 shadow-sm">
                            <textarea
                                className="w-full border-gray-300 rounded-md shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                rows={4}
                                value={notes}
                                onChange={e => setNotes(e.target.value)}
                            />
                            <div className="flex justify-end mt-2 space-x-2">
                                <button
                                    onClick={() => setIsEditingNotes(false)}
                                    className="px-3 py-1 text-sm text-gray-600 hover:bg-gray-100 rounded-md"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSaveNotes}
                                    className="px-3 py-1 text-sm bg-blue-600 text-white hover:bg-blue-700 rounded-md"
                                >
                                    Save
                                </button>
                            </div>
                        </div>
                    ) : (
                        (card.notes || notes) && (
                            <div className="bg-white rounded-lg p-4 shadow-sm text-gray-700 whitespace-pre-wrap">
                                {card.notes}
                            </div>
                        )
                    )}
                </div>

                <div className="mt-auto pt-8 pb-4 text-center text-xs text-gray-400">
                    Type: {card.barcode_type} • ID: {card.id.slice(0, 8)}...
                </div>
            </main>
        </div>
    );
}
