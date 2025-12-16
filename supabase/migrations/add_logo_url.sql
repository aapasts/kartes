-- Add logo_url column to discount_cards table
ALTER TABLE discount_cards
ADD COLUMN IF NOT EXISTS logo_url TEXT;
-- No new RLS policies needed as existing policies cover read/write for the table
-- and storage policies for 'card_images' bucket (where logos will also be stored) are likely sufficient.