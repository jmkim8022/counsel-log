-- counselings 접근 정책: 로그인한 사용자가 본인이 작성한 기록만 다룬다.
-- Supabase SQL Editor에서 실행한다. 여러 번 실행해도 된다.
begin;

alter table public.counselings enable row level security;
revoke all on public.counselings from anon;

drop policy if exists "counselings_select_own" on public.counselings;
create policy "counselings_select_own" on public.counselings
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "counselings_insert_own" on public.counselings;
create policy "counselings_insert_own" on public.counselings
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "counselings_update_own" on public.counselings;
create policy "counselings_update_own" on public.counselings
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "counselings_delete_own" on public.counselings;
create policy "counselings_delete_own" on public.counselings
  for delete to authenticated
  using ((select auth.uid()) = user_id);

commit;

-- 확인: rls_on은 true, 정책은 위 4개만 있어야 한다.
-- 정책은 OR로 합쳐지므로 다른 느슨한 정책이 남아 있으면 그쪽으로 접근할 수 있다.
select c.relrowsecurity as rls_on, p.policyname, p.roles, p.cmd, p.qual, p.with_check
from pg_class c
left join pg_policies p on p.schemaname = 'public' and p.tablename = c.relname
where c.oid = 'public.counselings'::regclass;
