import { SupabaseClient } from '@supabase/supabase-js';
import { getPendingCards, saveCard, getLastSyncedAt, setLastSyncedAt, getCard, getCards } from './db';
import { LocalDiscountCard, DiscountCard } from '@/types';

export const syncCards = async (supabase: SupabaseClient, userId: string): Promise<{ pushed: number; pulled: number }> => {
    let pushed = 0;
    let pulled = 0;

    try {
        // 1. PUSH Local Changes
        const pendingCards = await getPendingCards();

        for (const card of pendingCards) {
            // Remove local-only fields for Supabase
            const { pending_sync, ...remoteCard } = card;

            const { error } = await supabase
                .from('discount_cards')
                .upsert(remoteCard, { onConflict: 'id' });

            if (!error) {
                // Mark as synced locally
                await saveCard({ ...card, pending_sync: false });
                pushed++;
            } else {
                console.error('Failed to push card', card.id, error);
            }
        }

        // 2. PULL Remote Changes
        const lastSynced = await getLastSyncedAt();
        let query = supabase
            .from('discount_cards')
            .select('*')
            .eq('user_id', userId);

        if (lastSynced) {
            query = query.gt('updated_at', lastSynced);
        }

        const { data: remoteCards, error } = await query;

        if (error) throw error;

        if (remoteCards && remoteCards.length > 0) {
            for (const remote of remoteCards) {
                const local = await getCard(remote.id);

                // Conflict Resolution: Last Write Wins
                // If we have a local pending change that is NEWER, we might keep it.
                // But usually, if we just synced pending changes, local shouldn't be pending 
                // unless it was modified *during* the sync.

                const shouldUpdate =
                    !local ||
                    (new Date(remote.updated_at).getTime() > new Date(local.updated_at).getTime());

                if (shouldUpdate) {
                    // If local has pending changes that are strictly newer than remote, keep local?
                    // "Last write wins by updated_at"
                    // If local.updated_at > remote.updated_at, we keep local (and it should have been pushed already, 
                    // or will be pushed next time).
                    // So we only overwrite if remote is newer.
                    await saveCard({ ...remote, pending_sync: false });
                    pulled++;
                }
            }
        }

        // 3. Update Checkpoint
        await setLastSyncedAt(new Date().toISOString());

    } catch (err) {
        console.error('Sync failed:', err);
    }

    return { pushed, pulled };
};
