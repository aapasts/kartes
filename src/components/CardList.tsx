'use client'

import Link from 'next/link';
import { LocalDiscountCard } from '@/types';
import { ArrowRight, Wallet } from 'lucide-react';

export default function CardList({ cards }: { cards: LocalDiscountCard[] }) {
    if (cards.length === 0) {
        return (
            <div className="text-center py-10">
                <Wallet className="h-12 w-12 mx-auto text-gray-300" />
                <p className="mt-2 text-gray-500">No cards found. Add one!</p>
            </div>
        );
    }

    return (
        <div className="grid gap-3 pb-24">
            {cards.map((card) => (
                <Link
                    key={card.id}
                    href={`/card/${card.id}`}
                    className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow flex items-center justify-between"
                >
                    <div className="flex items-center space-x-4">
                        <div
                            className="w-2 h-12 rounded-full"
                            style={{ backgroundColor: card.color || '#3b82f6' }}
                        />
                        <div>
                            <h3 className="font-semibold text-gray-900">{card.card_name}</h3>
                            {card.barcode_type !== 'IMAGE' && (
                                <p className="text-xs text-gray-500 font-mono">{card.barcode_value}</p>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        {card.logo_url && (
                            <div className="w-10 h-10 rounded-lg border border-gray-100 p-1 bg-white flex items-center justify-center overflow-hidden">
                                <img src={card.logo_url} alt="Logo" className="w-full h-full object-contain" />
                            </div>
                        )}
                        <ArrowRight className="h-5 w-5 text-gray-300" />
                    </div>
                </Link>
            ))}
        </div>
    );
}
