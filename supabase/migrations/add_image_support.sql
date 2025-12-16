-- Add IMAGE support to check constraint
alter table public.discount_cards drop constraint if exists discount_cards_barcode_type_check;
alter table public.discount_cards
add constraint discount_cards_barcode_type_check check (
        barcode_type in ('CODE128', 'EAN13', 'QR', 'IMAGE')
    );
-- Create Storage Bucket for Images
insert into storage.buckets (id, name, public)
values ('card_images', 'card_images', true) on conflict (id) do nothing;
-- RLS Policies for Storage
create policy "Authenticated users can upload card images" on storage.objects for
insert to authenticated with check (
        bucket_id = 'card_images'
        and auth.uid()::text = (storage.foldername(name)) [1]
    );
create policy "Authenticated users can update card images" on storage.objects for
update to authenticated using (
        bucket_id = 'card_images'
        and auth.uid()::text = (storage.foldername(name)) [1]
    );
create policy "Authenticated users can select card images" on storage.objects for
select to authenticated using (bucket_id = 'card_images');
-- Allow public access if needed, but authenticated is safer for now.
-- Ideally checking (storage.foldername(name))[1] matches auth.uid() is good for privacy.