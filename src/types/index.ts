export type BarcodeType = 'CODE128' | 'EAN13' | 'QR' | 'IMAGE';

export interface DiscountCard {
    id: string; // uuid
    user_id: string;
    card_name: string; // e.g., "Jānis Roze"
    barcode_value: string; // e.g., "942801..."
    barcode_type: BarcodeType;
    color?: string; // hex or theme name
    logo_url?: string; // URL to logo icon
    notes?: string;
    expiry_date?: string; // ISO date
    created_at: string; // ISO timestamp
    updated_at: string; // ISO timestamp
    deleted_at?: string | null; // ISO timestamp for soft delete
}

export interface LocalDiscountCard extends DiscountCard {
    pending_sync?: boolean; // True if changes haven't been pushed to Supabase
}

export interface SyncStatus {
    last_synced_at: string | null;
    pending_count: number;
}
