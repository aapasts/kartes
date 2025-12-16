'use client';

import { LocalDiscountCard } from '@/types';
import WalletCardItem from './WalletCardItem';

interface Props {
    cards: LocalDiscountCard[];
    onSelectCard: (card: LocalDiscountCard) => void;
}

export default function WalletStackList({ cards, onSelectCard }: Props) {
    if (!cards || cards.length === 0) {
        return (
            <div className="text-center py-20 opacity-50">
                <p>Nav nevienas kartes.</p>
            </div>
        );
    }

    return (
        <div
            className="flex flex-col gap-3 px-4 pb-32 pt-4"
            style={{
                scrollSnapType: 'y mandatory',
                overflowY: 'auto',
                WebkitOverflowScrolling: 'touch',
                touchAction: 'pan-y'
            }}
        >
            {cards.map(card => (
                <WalletCardItem
                    key={card.id}
                    card={card}
                    onClick={() => onSelectCard(card)}
                />
            ))}
        </div>
    );
}
