-- Add QR support to check constraint
alter table public.discount_cards drop constraint if exists discount_cards_barcode_type_check;
alter table public.discount_cards
add constraint discount_cards_barcode_type_check check (barcode_type in ('CODE128', 'EAN13', 'QR'));