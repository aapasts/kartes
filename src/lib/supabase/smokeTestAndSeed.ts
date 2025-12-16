import { SupabaseClient } from '@supabase/supabase-js';
import { getCards, saveCard } from '../db'; // Assuming relative path to src/lib/db
import { LocalDiscountCard } from '@/types';

export interface SmokeTestResult {
    envOk: boolean;
    authOk: boolean;
    dbOk: boolean;
    demoSeeded: boolean;
    message: string;
    details?: string;
}

const DEMO_CARDS = [
    { card_name: 'Jānis Roze', barcode_value: '94280100000093770588', barcode_type: 'CODE128', color: '#eab308' },
    { card_name: 'K Senukai', barcode_value: '9423096097609', barcode_type: 'CODE128', color: '#ef4444' },
];

export async function smokeTestAndSeedDemoCards(
    supabase: SupabaseClient,
    user: any
): Promise<SmokeTestResult> {
    const result: SmokeTestResult = {
        envOk: false,
        authOk: false,
        dbOk: false,
        demoSeeded: false,
        message: '',
    };

    console.log('[SmokeTest] Starting...');

    // A) ENV Check
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) {
        result.message = 'Missing NEXT_PUBLIC_SUPABASE ENV variables.';
        return result;
    }
    result.envOk = true;

    // B) Auth Check
    if (!user) {
        result.message = 'Nav ielogots (No Session). Nevar rakstīt DB (RLS).';
        return result;
    }
    result.authOk = true;

    // C) DB Connection / Schema Check
    // Try to select 1 ID. 
    // If table missing -> 42P01 (Postgres) or 404/400 from API
    const { error: dbError } = await supabase
        .from('discount_cards')
        .select('id')
        .limit(1);

    if (dbError) {
        if (dbError.message.includes('relation') || dbError.code === '42P01') {
            result.message = 'DB Error: Table "discount_cards" not found. Run migrations!';
        } else if (dbError.message.includes('permission denied') || dbError.code === '42501') {
            result.message = 'DB Error: Permission denied. Check RLS policies.';
        } else {
            result.message = `DB Error: ${dbError.message}`;
        }
        result.details = JSON.stringify(dbError);
        // Note: If DB is down, we typically still want to proceed with Local checks/seed?
        // User requirement D: "Neatkarīgi no Supabase rezultāta, demo kartes jāparādās lokāli"
    } else {
        result.dbOk = true;
    }

    // D) Demo Seeding

    // 1. Check Local DB first (Source of Truth for offline app)
    const localCards = await getCards();
    if (localCards.length > 0) {
        result.message = `User already has ${localCards.length} cards locally. Skipping demo.`;
        return result;
    }

    // 2. Check Remote DB (if connection was OK)
    if (result.dbOk) {
        const { count, error: countError } = await supabase
            .from('discount_cards')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', user.id);

        if (!countError && count !== null && count > 0) {
            result.message = `User has ${count} cards on cloud. Skipping demo seed. Sync will pull them.`;
            return result;
        }
    }

    // 3. Seed Demo Data!
    console.log('[SmokeTest] Seeding demo cards...');
    const now = new Date().toISOString();

    for (const demo of DEMO_CARDS) {
        const newId = crypto.randomUUID();
        const cardPayload = {
            id: newId,
            user_id: user.id,
            ...demo,
            created_at: now,
            updated_at: now,
        };

        // Save Local (Pending Sync)
        // We treat them as pending initially. If Supabase write succeeds, we update to synced.
        // If Supabase write fails (offline/error), it stays pending.
        await saveCard({
            ...cardPayload,
            pending_sync: true,
            // TypeScript might complain if we don't cast or match exact type, assume LocalDiscountCard
        } as LocalDiscountCard);

        // Try Remote Insert
        if (result.dbOk) {
            const { error: insertError } = await supabase
                .from('discount_cards')
                .insert(cardPayload);

            if (!insertError) {
                // Success - mark as synced locally
                await saveCard({
                    ...cardPayload,
                    pending_sync: false
                } as LocalDiscountCard);
                console.log(`[SmokeTest] Seeded ${demo.card_name} to Cloud OK.`);
            } else {
                console.error(`[SmokeTest] Seed to Cloud failed for ${demo.card_name}`, insertError);
            }
        } else {
            console.log(`[SmokeTest] Skipping Cloud Seed for ${demo.card_name} (DB offline/error). Saved locally.`);
        }
    }

    result.demoSeeded = true;
    result.message = 'Demo cards created successfully (Local check priority).';

    return result;
}
