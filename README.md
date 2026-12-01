# Little Archive

> *A place where my days become memories.*

A private **Dreamcore Gamer Journal** built with React, TypeScript, Vite, Tailwind CSS, Motion, Lucide React, and Supabase. Designed to be statically hosted on GitHub Pages.

## Current Stage (Stage 1)

- Dreamcore atmospheric theme (`#0B1020`, `#19152E`, `#A99BFF`, `#8DEBFF`, `#F1E8D5`, `#E9A7C8`) with subtle animated starfield, floating particles, faint grid, and film grain
- Immersive Landing Page (`Enter My World`) with live date/time HUD and drifting personal thoughts
- Private Supabase Email/Password Authentication (`LoginPage`) with:
  - No public sign-up
  - Password visibility toggle
  - Remember session toggle (`localStorage` vs `sessionStorage`)
  - Password reset & recovery flow
  - Protected routes redirecting unauthenticated users to `/login`
- Database & private storage RLS schema prepared in [`supabase/schema.sql`](./supabase/schema.sql)

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create your `.env` file from `.env.example`:
   ```bash
   cp .env.example .env
   ```
   Fill in your Supabase project's **URL** and **anon key** (never use the `service_role` key in frontend code).

3. In Supabase Dashboard:
   - Go to **Authentication -> Providers -> Email** and disable **"Allow new users to sign up"** so only your manually created user account can log in.
   - Create your private user account under **Authentication -> Users**.
   - Under **Authentication -> URL Configuration**, add your local URL and GitHub Pages URL to **Redirect URLs**.
   - Run [`supabase/schema.sql`](./supabase/schema.sql) in the SQL Editor when ready for database & image storage tables.

4. Start the dev server:
   ```bash
   npm run dev
   ```

## Connecting to GitHub

```bash
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```
