-- Little Archive — Supabase Database & Storage Security Schema
-- Safe to run multiple times in Supabase SQL Editor (idempotent policies).
-- Note: Authentication is private (disable public signups in Supabase Auth Settings -> Email -> Allow new users to sign up = OFF).

create extension if not exists "pgcrypto";

-- 1. Journal Entries
create table if not exists public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default '',
  content text not null,
  entry_date date not null default current_date,
  mood text not null default 'reflective',
  tags text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.journal_entries enable row level security;

drop policy if exists "Users can view their own journal entries" on public.journal_entries;
create policy "Users can view their own journal entries"
  on public.journal_entries for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own journal entries" on public.journal_entries;
create policy "Users can insert their own journal entries"
  on public.journal_entries for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own journal entries" on public.journal_entries;
create policy "Users can update their own journal entries"
  on public.journal_entries for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own journal entries" on public.journal_entries;
create policy "Users can delete their own journal entries"
  on public.journal_entries for delete
  using (auth.uid() = user_id);

-- 2. Collections
create table if not exists public.collections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text not null default '',
  cover_image text,
  created_at timestamptz not null default now()
);

alter table public.collections enable row level security;

drop policy if exists "Users can view their own collections" on public.collections;
create policy "Users can view their own collections"
  on public.collections for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own collections" on public.collections;
create policy "Users can insert their own collections"
  on public.collections for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own collections" on public.collections;
create policy "Users can update their own collections"
  on public.collections for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own collections" on public.collections;
create policy "Users can delete their own collections"
  on public.collections for delete
  using (auth.uid() = user_id);

-- 3. Memories
create table if not exists public.memories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  collection_id uuid references public.collections(id) on delete set null,
  caption text not null default '',
  image_url text,
  memory_date date not null default current_date,
  category text not null default 'moment',
  mood text not null default 'nostalgic',
  tags text[] not null default '{}',
  created_at timestamptz not null default now()
);

alter table public.memories enable row level security;

drop policy if exists "Users can view their own memories" on public.memories;
create policy "Users can view their own memories"
  on public.memories for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own memories" on public.memories;
create policy "Users can insert their own memories"
  on public.memories for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own memories" on public.memories;
create policy "Users can update their own memories"
  on public.memories for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own memories" on public.memories;
create policy "Users can delete their own memories"
  on public.memories for delete
  using (auth.uid() = user_id);

-- 4. Private Storage Bucket for Memory Photographs
insert into storage.buckets (id, name, public)
values ('memory-photos', 'memory-photos', false)
on conflict (id) do nothing;

drop policy if exists "Authenticated users can read their own memory photos" on storage.objects;
create policy "Authenticated users can read their own memory photos"
  on storage.objects for select
  using (
    bucket_id = 'memory-photos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "Authenticated users can upload their own memory photos" on storage.objects;
create policy "Authenticated users can upload their own memory photos"
  on storage.objects for insert
  with check (
    bucket_id = 'memory-photos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "Authenticated users can update their own memory photos" on storage.objects;
create policy "Authenticated users can update their own memory photos"
  on storage.objects for update
  using (
    bucket_id = 'memory-photos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "Authenticated users can delete their own memory photos" on storage.objects;
create policy "Authenticated users can delete their own memory photos"
  on storage.objects for delete
  using (
    bucket_id = 'memory-photos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- 5. Table Grants for Authenticated Role (prevents PostgreSQL 42501 permission denied)
grant usage on schema public to authenticated;
grant select, insert, update, delete on table public.journal_entries to authenticated;
grant select, insert, update, delete on table public.collections to authenticated;
grant select, insert, update, delete on table public.memories to authenticated;
