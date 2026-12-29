-- 观玄数据库第一阶段结构
-- 在 Supabase SQL Editor 中执行。启用 RLS；每位用户只能访问自己的私人数据。
create extension if not exists pgcrypto;

create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete cascade,
  title text not null,
  author text,
  category text,
  description text,
  source_type text not null check (source_type in ('external','uploaded','public_domain')),
  external_url text,
  cover_url text,
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint books_owner_or_public check (owner_id is not null or is_public = true)
);

create table if not exists public.book_files (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  storage_path text not null,
  original_filename text not null,
  mime_type text not null default 'application/pdf',
  file_size bigint,
  checksum text,
  created_at timestamptz not null default now(),
  unique(owner_id, storage_path)
);

create table if not exists public.reading_progress (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  current_page integer not null default 1 check (current_page > 0),
  scroll_position numeric,
  updated_at timestamptz not null default now(),
  unique(owner_id, book_id)
);

create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  page_number integer not null check (page_number > 0),
  label text,
  created_at timestamptz not null default now(),
  unique(owner_id, book_id, page_number)
);

create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  page_number integer,
  chapter_title text,
  content text not null,
  note_type text not null default 'personal' check (note_type in ('personal','question','quote','ai')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists books_category_idx on public.books(category);
create index if not exists books_title_idx on public.books using gin (to_tsvector('simple', coalesce(title,'') || ' ' || coalesce(author,'')));
create index if not exists notes_owner_book_idx on public.notes(owner_id, book_id, created_at desc);

alter table public.books enable row level security;
alter table public.book_files enable row level security;
alter table public.reading_progress enable row level security;
alter table public.bookmarks enable row level security;
alter table public.notes enable row level security;

-- 可公开的目录元数据可被阅读；私人书籍仅所有者可见。
create policy "books read public or own" on public.books for select
using (is_public = true or owner_id = auth.uid());
create policy "books insert own" on public.books for insert
with check (owner_id = auth.uid());
create policy "books update own" on public.books for update
using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "books delete own" on public.books for delete
using (owner_id = auth.uid());

create policy "files own all" on public.book_files for all
using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "progress own all" on public.reading_progress for all
using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "bookmarks own all" on public.bookmarks for all
using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "notes own all" on public.notes for all
using (owner_id = auth.uid()) with check (owner_id = auth.uid());

-- 在 Supabase Storage 建立名为 private-books 的 Private bucket。
-- Storage 对象策略：bucket_id = 'private-books' 且首段目录等于 auth.uid()。
-- 可在 Storage Policies 中添加以下策略（对象路径格式：<user-uuid>/<book-uuid>/<filename>.pdf）：
-- SELECT: bucket_id = 'private-books' AND (storage.foldername(name))[1] = auth.uid()::text
-- INSERT: bucket_id = 'private-books' AND (storage.foldername(name))[1] = auth.uid()::text
-- UPDATE/DELETE: 同上。
