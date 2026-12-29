-- Phase 2: private research persistence and document storage.
-- All exposed application tables are protected by owner-scoped RLS.

create table if not exists public.research_conversations (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  workspace_id uuid null references public.research_workspaces(id) on delete set null,
  title text not null default 'New conversation' check (char_length(title) between 1 and 200),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists research_conversations_owner_updated_idx
  on public.research_conversations (owner_id, updated_at desc);
alter table public.research_conversations enable row level security;
create policy "Owners can read their research conversations"
  on public.research_conversations for select to authenticated
  using ((select auth.uid()) = owner_id);
create policy "Owners can create their research conversations"
  on public.research_conversations for insert to authenticated
  with check ((select auth.uid()) = owner_id);
create policy "Owners can update their research conversations"
  on public.research_conversations for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "Owners can delete their research conversations"
  on public.research_conversations for delete to authenticated
  using ((select auth.uid()) = owner_id);

create table if not exists public.research_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.research_conversations(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null check (char_length(content) between 1 and 50000),
  citations jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists research_messages_conversation_created_idx
  on public.research_messages (conversation_id, created_at);
alter table public.research_messages enable row level security;
create policy "Owners can read their research messages"
  on public.research_messages for select to authenticated
  using ((select auth.uid()) = owner_id and exists (
    select 1 from public.research_conversations c
    where c.id = conversation_id and c.owner_id = (select auth.uid())
  ));
create policy "Owners can create their research messages"
  on public.research_messages for insert to authenticated
  with check ((select auth.uid()) = owner_id and exists (
    select 1 from public.research_conversations c
    where c.id = conversation_id and c.owner_id = (select auth.uid())
  ));
create policy "Owners can delete their research messages"
  on public.research_messages for delete to authenticated
  using ((select auth.uid()) = owner_id and exists (
    select 1 from public.research_conversations c
    where c.id = conversation_id and c.owner_id = (select auth.uid())
  ));

create table if not exists public.research_documents (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  workspace_id uuid null references public.research_workspaces(id) on delete set null,
  storage_path text not null unique,
  file_name text not null check (char_length(file_name) between 1 and 255),
  mime_type text not null check (mime_type = 'application/pdf'),
  size_bytes bigint not null check (size_bytes between 1 and 10485760),
  sha256 text null check (sha256 is null or sha256 ~ '^[a-fA-F0-9]{64}$'),
  ingestion_status text not null default 'pending'
    check (ingestion_status in ('pending', 'processing', 'ready', 'failed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists research_documents_owner_created_idx
  on public.research_documents (owner_id, created_at desc);
alter table public.research_documents enable row level security;
create policy "Owners can read their research documents"
  on public.research_documents for select to authenticated
  using ((select auth.uid()) = owner_id);
create policy "Owners can register their research documents"
  on public.research_documents for insert to authenticated
  with check ((select auth.uid()) = owner_id);
create policy "Owners can update their research documents"
  on public.research_documents for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "Owners can delete their research documents"
  on public.research_documents for delete to authenticated
  using ((select auth.uid()) = owner_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('research-documents', 'research-documents', false, 10485760, array['application/pdf'])
on conflict (id) do update
set public = false, file_size_limit = 10485760,
    allowed_mime_types = array['application/pdf'];

create policy "Users can read their own research PDF objects"
  on storage.objects for select to authenticated
  using (bucket_id = 'research-documents'
    and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Users can upload research PDF objects into their own folder"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'research-documents'
    and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Users can update their own research PDF objects"
  on storage.objects for update to authenticated
  using (bucket_id = 'research-documents'
    and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'research-documents'
    and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Users can delete their own research PDF objects"
  on storage.objects for delete to authenticated
  using (bucket_id = 'research-documents'
    and (storage.foldername(name))[1] = (select auth.uid())::text);
