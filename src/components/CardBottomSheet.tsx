'use client';

import { useEffect, useState } from 'react';
import { LocalDiscountCard } from '@/types';
import BarcodeRenderer from './BarcodeRenderer';
import { X, Copy, Edit2 } from 'lucide-react';
import Link from 'next/link';

interface Props {
    card: LocalDiscountCard | null;
    open: boolean;
    onClose: () => void;
}

export default function CardBottomSheet({ card, open, onClose }: Props) {
    const [isVisible, setIsVisible] = useState(false);

    // Handle animation timing
    useEffect(() => {
        if (open) {
            setIsVisible(true);
            document.body.style.overflow = 'hidden'; // Prevent background scrolling
        } else {
            const timer = setTimeout(() => setIsVisible(false), 300); // Wait for transition
            document.body.style.overflow = '';
            return () => clearTimeout(timer);
        }
    }, [open]);

    // Close on escape key
    useEffect(() => {
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleEsc);
        return () => window.removeEventListener('keydown', handleEsc);
    }, [onClose]);

    if (!isVisible && !open) return null;

    const handleBackdropClick = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) onClose();
    };

    const copyToClipboard = () => {
        if (card?.barcode_value) {
            navigator.clipboard.writeText(card.barcode_value);
            // Could add toast here
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className={`absolute inset-0 bg-black/50 transition-opacity duration-300 backdrop-blur-[2px] ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                onClick={handleBackdropClick}
            />

            {/* Modal Card */}
            <div
                className={`relative w-full max-w-sm bg-white rounded-3xl shadow-2xl transform transition-all duration-300 ${open ? 'scale-100 opacity-100' : 'scale-95 opacity-0 pointer-events-none'}`}
            >
                {/* Header */}
                <div className="px-6 py-5 flex items-start justify-between">
                    <h2 className="text-2xl font-bold text-gray-800 truncate pr-2 pt-1">
                        {card?.card_name}
                    </h2>
                    <div className="flex gap-2 shrink-0">
                        {card && (
                            <Link href={`/edit/${card.id}`} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-full transition-colors">
                                <Edit2 className="h-5 w-5" />
                            </Link>
                        )}
                        <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-full transition-colors">
                            <X className="h-6 w-6" />
                        </button>
                    </div>
                </div>

                {/* Content */}
                {card && (
                    <div className="px-6 pb-8 flex flex-col items-center">

                        {/* Barcode Area */}
                        <div className="w-full aspect-square flex items-center justify-center mb-6">
                            <BarcodeRenderer
                                value={card.barcode_value}
                                type={card.barcode_type}
                                className={`w-full h-full object-contain ${card.barcode_type !== 'IMAGE' ? 'mix-blend-multiply' : 'rounded-lg'}`}
                            />
                        </div>

                        {/* Value & Copy */}
                        {card.barcode_type !== 'IMAGE' && (
                            <button
                                onClick={copyToClipboard}
                                className="flex items-center gap-3 bg-gray-100/80 hover:bg-gray-100 transition-colors px-4 py-3 rounded-xl w-full justify-between group"
                            >
                                <span className="font-mono text-lg font-bold tracking-widest text-gray-800 truncate">
                                    {card.barcode_value}
                                </span>
                                <Copy className="h-5 w-5 text-gray-400 group-hover:text-gray-600" />
                            </button>
                        )}

                        {/* Notes (if present) - styled subtly */}
                        {card.notes && (
                            <div className="mt-4 w-full text-sm text-gray-500 bg-yellow-50/50 p-3 rounded-lg border border-yellow-100/50">
                                {card.notes}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
