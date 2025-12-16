'use client';

import { LocalDiscountCard } from '@/types';
import { Wallet } from 'lucide-react';

interface Props {
    card: LocalDiscountCard;
    onClick: () => void;
}

export default function WalletCardItem({ card, onClick }: Props) {
    // Generate initials for avatar if no logo
    const initials = card.card_name
        .split(' ')
        .map(word => word[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    return (
        <div
            className="w-full h-[110px] rounded-2xl shadow-md relative overflow-hidden cursor-pointer transition-transform transform active:scale-95 touch-manipulation snap-start shrink-0"
            style={{
                backgroundColor: card.color || '#3b82f6',
                scrollSnapAlign: 'start'
            }}
            onClick={onClick}
        >
            {/* Background Texture/Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent pointer-events-none" />

            <div className="relative z-10 p-4 h-full flex flex-col justify-between text-white">
                <div className="flex items-center gap-3">
                    {/* Logo or Initials Avatar */}
                    <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center border border-white/30 text-sm font-bold overflow-hidden shrink-0">
                        {card.logo_url ? (
                            <img src={card.logo_url} alt="Logo" className="w-full h-full object-cover" />
                        ) : (
                            <span>{initials || <Wallet className="h-5 w-5" />}</span>
                        )}
                    </div>

                    <h3 className="text-lg font-bold leading-tight truncate drop-shadow-sm">
                        {card.card_name}
                    </h3>
                </div>

                <div className="flex justify-between items-end opacity-90">
                    <p className="font-mono text-xs tracking-wider truncate max-w-[70%]">
                        {card.barcode_type !== 'IMAGE' ? card.barcode_value : '• • • •'}
                    </p>
                    {/* Small visual indicator */}
                    <div className="w-8 h-5 bg-white/20 rounded-md" />
                </div>
            </div>
        </div>
    );
}
