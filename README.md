# Little Archive

> *A place where my days become memories.*

A private, minimalist **Black & White** personal journal website with **Light & Dark Mode**, mobile-first navigation, private photograph storage, and an interactive memory room. Built with React, TypeScript, Vite, Tailwind CSS, Motion, Lucide React, and Supabase.

## Features

- **Private Authentication (Supabase Auth)**: Email & password login, no public sign-up, password visibility toggle, session persistence toggle, and password reset/recovery flow.
- **Dashboard**: `"Welcome back, dreamer."` hero, Today's Journal quick composer, Recent Memories, and a tabbed Recent Logs / Inspiration sidebar.
- **Journal**: Create, edit, and delete entries with mood tags, custom tags, search/filters, and distraction-free **Focus Mode**.
- **Memory Feed**: Upload private photographs (with local preview before saving), write text-only thoughts, filter by category/mood/year/month/tag, and inspect full details in a modal.
- **Life Timeline**: Browse entries and memories by year, month, or exact date, jump to milestones, and revisit past years with **On This Day**.
- **Collections**: Group memories into personal chapters (Travel, Games, Books, Friends, Projects, etc.) with optional cover images.
- **Dreamer's Memory Room**: Interactive 2D architectural room linking the Writing Desk, Bookshelf, Photo Wall, Wall Calendar, Night Window, and Keepsake Box directly to live data.

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create `.env` from [`.env.example`](./.env.example):
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

3. Run [`supabase/schema.sql`](./supabase/schema.sql) in your Supabase SQL Editor to create all tables, Row Level Security policies, table grants, and the private `memory-photos` storage bucket.

4. In Supabase **Authentication -> Providers -> Email**, turn off **Allow new users to sign up**, then create your private user account under **Authentication -> Users**.

5. Start the dev server:
   ```bash
   npm run dev
   ```

## Deploying to GitHub Pages

1. Push this repository to GitHub (`main` branch):
   ```bash
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```

2. In your GitHub repository:
   - Go to **Settings -> Secrets and variables -> Actions** and add:
     - `VITE_SUPABASE_URL`
     - `VITE_SUPABASE_ANON_KEY`
   - Go to **Settings -> Pages**, set **Source** to **GitHub Actions**.

3. In Supabase **Authentication -> URL Configuration**, add your GitHub Pages URL (`https://<your-username>.github.io/<your-repo>/**`) to **Redirect URLs**.

4. Every push to `main` runs [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) and publishes your site automatically.
