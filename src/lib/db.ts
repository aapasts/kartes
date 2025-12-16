import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { LocalDiscountCard } from '@/types';

interface DiscountWalletDB extends DBSchema {
    cards: {
        key: string;
        value: LocalDiscountCard;
        indexes: { 'by-date': string };
    };
    meta: {
        key: string;
        value: { id: string; value: any };
    };
}

const DB_NAME = 'my-discount-wallet-db';
const STORE_NAME = 'cards';

export const initDB = async () => {
    return openDB<DiscountWalletDB>(DB_NAME, 1, {
        upgrade(db) {
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
                store.createIndex('by-date', 'updated_at');
            }
            if (!db.objectStoreNames.contains('meta')) {
                db.createObjectStore('meta', { keyPath: 'id' });
            }
        },
    });
};

export const getCards = async (): Promise<LocalDiscountCard[]> => {
    const db = await initDB();
    const cards = await db.getAll(STORE_NAME);
    return cards.filter(c => !c.deleted_at).sort((a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
};

export const getCard = async (id: string): Promise<LocalDiscountCard | undefined> => {
    const db = await initDB();
    return db.get(STORE_NAME, id);
};

export const saveCard = async (card: LocalDiscountCard) => {
    const db = await initDB();
    // Ensure we are not sending undefined fields that might break things if strict
    await db.put(STORE_NAME, card);
};

export const deleteCardSoft = async (id: string) => {
    const db = await initDB();
    const card = await db.get(STORE_NAME, id);
    if (card) {
        const updated = {
            ...card,
            deleted_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            pending_sync: true
        };
        await db.put(STORE_NAME, updated);
    }
};

export const getPendingCards = async (): Promise<LocalDiscountCard[]> => {
    const db = await initDB();
    const cards = await db.getAll(STORE_NAME);
    return cards.filter(c => c.pending_sync);
};

// Meta store helpers for last_synced_at
export const getLastSyncedAt = async (): Promise<string | null> => {
    const db = await initDB();
    const meta = await db.get('meta', 'last_synced_at');
    return meta?.value || null;
};

export const setLastSyncedAt = async (date: string) => {
    const db = await initDB();
    await db.put('meta', { id: 'last_synced_at', value: date });
};
