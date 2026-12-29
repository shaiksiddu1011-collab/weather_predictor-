-- Phase 2.1: tighten table privileges and prevent cross-workspace references.
-- RLS does not apply to TRUNCATE, so remove broad default grants explicitly.

revoke all privileges on table public.research_conversations from anon, authenticated;
revoke all privileges on table public.research_messages from anon, authenticated;
revoke all privileges on table public.research_documents from anon, authenticated;

grant select, insert, update, delete on table public.research_conversations to authenticated;
grant select, insert, delete on table public.research_messages to authenticated;
grant select, insert, update, delete on table public.research_documents to authenticated;

drop policy if exists "Owners can create their research conversations" on public.research_conversations;
create policy "Owners can create their research conversations"
  on public.research_conversations for insert to authenticated
  with check (
    (select auth.uid()) = owner_id
    and (workspace_id is null or exists (
      select 1 from public.research_workspaces w
      where w.id = workspace_id and w.owner_id = (select auth.uid())
    ))
  );

drop policy if exists "Owners can update their research conversations" on public.research_conversations;
create policy "Owners can update their research conversations"
  on public.research_conversations for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check (
    (select auth.uid()) = owner_id
    and (workspace_id is null or exists (
      select 1 from public.research_workspaces w
      where w.id = workspace_id and w.owner_id = (select auth.uid())
    ))
  );

-- Authenticated clients can submit user messages only. A trusted backend may
-- write assistant messages after validating the user and conversation owner.
drop policy if exists "Owners can create their research messages" on public.research_messages;
create policy "Owners can create their research messages"
  on public.research_messages for insert to authenticated
  with check (
    (select auth.uid()) = owner_id
    and role = 'user'
    and exists (
      select 1 from public.research_conversations c
      where c.id = conversation_id and c.owner_id = (select auth.uid())
    )
  );

drop policy if exists "Owners can register their research documents" on public.research_documents;
create policy "Owners can register their research documents"
  on public.research_documents for insert to authenticated
  with check (
    (select auth.uid()) = owner_id
    and (workspace_id is null or exists (
      select 1 from public.research_workspaces w
      where w.id = workspace_id and w.owner_id = (select auth.uid())
    ))
  );

drop policy if exists "Owners can update their research documents" on public.research_documents;
create policy "Owners can update their research documents"
  on public.research_documents for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check (
    (select auth.uid()) = owner_id
    and (workspace_id is null or exists (
      select 1 from public.research_workspaces w
      where w.id = workspace_id and w.owner_id = (select auth.uid())
    ))
  );
