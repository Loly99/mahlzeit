-- mahlzeit: run this once in Supabase → SQL Editor → New query → Run.
-- 1) Put your two email addresses here (the ones you'll sign in with):
create table if not exists public.household (email text primary key);
insert into public.household (email) values
  ('you@example.com'),
  ('partner@example.com')
on conflict do nothing;

-- 2) One small table holds the plan, shopping list, settings and your own recipes.
create table if not exists public.docs (
  path text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 3) Only people on the household list can read or change anything.
alter table public.docs enable row level security;
alter table public.household enable row level security;
drop policy if exists "household members" on public.docs;
create policy "household members" on public.docs for all to authenticated
  using ((auth.jwt() ->> 'email') in (select email from public.household))
  with check ((auth.jwt() ->> 'email') in (select email from public.household));
drop policy if exists "see own membership" on public.household;
create policy "see own membership" on public.household for select to authenticated
  using (email = (auth.jwt() ->> 'email'));

-- 4) Merge changes instead of overwriting, so two phones ticking items at once never undo each other.
create or replace function public.jsonb_deep_merge(a jsonb, b jsonb) returns jsonb
language plpgsql immutable as $$
declare k text; result jsonb;
begin
  if a is null or jsonb_typeof(a) <> 'object' or jsonb_typeof(b) <> 'object' then return b; end if;
  result := a;
  for k in select jsonb_object_keys(b) loop
    result := jsonb_set(result, array[k], public.jsonb_deep_merge(a -> k, b -> k), true);
  end loop;
  return result;
end $$;

create or replace function public.merge_doc(p text, patch jsonb) returns void
language plpgsql security invoker as $$
begin
  insert into public.docs (path, data, updated_at) values (p, patch, now())
  on conflict (path) do update set data = public.jsonb_deep_merge(public.docs.data, excluded.data), updated_at = now();
end $$;

-- 5) Live updates between phones.
alter publication supabase_realtime add table public.docs;
