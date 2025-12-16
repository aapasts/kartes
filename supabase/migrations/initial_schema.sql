-- Create table
create table public.discount_cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  card_name text not null,
  barcode_value text not null,
  barcode_type text not null check (barcode_type in ('CODE128', 'EAN13')),
  color text,
  notes text,
  expiry_date timestamptz,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  deleted_at timestamptz
);

-- Indices
create index discount_cards_user_id_idx on public.discount_cards(user_id);
create index discount_cards_updated_at_idx on public.discount_cards(updated_at);

-- RLS
alter table public.discount_cards enable row level security;

create policy "Users can view their own cards" 
on public.discount_cards for select 
using (auth.uid() = user_id);

create policy "Users can insert their own cards" 
on public.discount_cards for insert 
with check (auth.uid() = user_id);

create policy "Users can update their own cards" 
on public.discount_cards for update
using (auth.uid() = user_id);

create policy "Users can delete their own cards" 
on public.discount_cards for delete
using (auth.uid() = user_id);

-- Optional: Realtime
alter publication supabase_realtime add table public.discount_cards;
