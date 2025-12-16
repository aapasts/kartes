# MyDiscountWallet

Offline-first PWA for discount cards.

## Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Variables**
   Create `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your-project-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```

3. **Supabase Setup**
   Run the SQL migration in `supabase/migrations/initial_schema.sql` in your Supabase SQL Editor.

4. **Run Development Server**
   ```bash
   npm run dev
   ```

## Tech Stack
- Next.js (App Router)
- IndexedDB (Offline storage)
- Supabase (Cloud Sync & Auth)
- JsBarcode & SVG
