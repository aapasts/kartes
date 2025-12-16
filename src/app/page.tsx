'use client'

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { createClient } from '@/utils/supabase/client';
import { getCards, saveCard, getPendingCards } from '@/lib/db';
import { syncCards } from '@/lib/sync';
import { LocalDiscountCard } from '@/types';
import TopSearchBar from '@/components/TopSearchBar';
import WalletStackList from '@/components/WalletStackList';
import CardBottomSheet from '@/components/CardBottomSheet';
import { Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';

const DEMO_CARDS: Partial<LocalDiscountCard>[] = [
  { id: 'demo1', card_name: 'Jānis Roze', barcode_value: '94280100000093770588', barcode_type: 'CODE128', color: '#eab308' },
  { id: 'demo2', card_name: 'K Senukai', barcode_value: '9423096097609', barcode_type: 'CODE128', color: '#ef4444' },
];

export default function Home() {
  const [cards, setCards] = useState<LocalDiscountCard[]>([]);
  const [search, setSearch] = useState('');
  const [selectedCard, setSelectedCard] = useState<LocalDiscountCard | null>(null);
  const [user, setUser] = useState<any>(null);
  const supabase = createClient();
  const router = useRouter();

  const [status, setStatus] = useState<string>('');

  // 1. Check Auth & Load Cards
  useEffect(() => {
    const init = async () => {
      setStatus('Initializing...');
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }
      setUser(user);

      // Load Local Data
      let localCards = await getCards();
      setCards(localCards);
    };
    init();
  }, []);

  // 2. Sync Logic (kept for functionality)
  const handleSync = async () => {
    if (!user) return;
    await syncCards(supabase, user.id);
    const fresh = await getCards();
    setCards(fresh);
  };

  useEffect(() => {
    if (user && navigator.onLine) {
      handleSync();
    }
  }, [user]);

  const filteredCards = cards.filter(c => {
    const q = search.toLowerCase();
    return (
      c.card_name.toLowerCase().includes(q) ||
      (c.barcode_value && c.barcode_value.toLowerCase().includes(q)) ||
      (c.notes && c.notes.toLowerCase().includes(q))
    );
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <TopSearchBar value={search} onChange={setSearch} />

      <main className="max-w-lg mx-auto">
        <WalletStackList
          cards={filteredCards}
          onSelectCard={setSelectedCard}
        />
      </main>

      <CardBottomSheet
        card={selectedCard}
        open={!!selectedCard}
        onClose={() => setSelectedCard(null)}
      />

      {/* Floating Add Button */}
      <Link
        href="/add"
        className="fixed bottom-6 right-6 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 transition-colors z-30"
      >
        <Plus className="h-6 w-6" />
      </Link>
    </div>
  );
}
