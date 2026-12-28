-- EarthSystem AI: create one profile row for every new Supabase Auth user.
-- Run once in the Supabase SQL Editor for project thdltpyvzvgorxubbjzr.

create or replace function public.handle_new_earthsystem_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, nullif(new.raw_user_meta_data ->> 'display_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke execute on function public.handle_new_earthsystem_user() from public, anon, authenticated;

drop trigger if exists on_earthsystem_auth_user_created on auth.users;
create trigger on_earthsystem_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_earthsystem_user();
