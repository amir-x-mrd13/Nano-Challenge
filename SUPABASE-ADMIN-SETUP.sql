-- اجرای این اسکریپت پس از ایجاد حساب‌های Auth سه مدیر
-- شناسه UUID هر مدیر را از Authentication > Users بردارید و در INSERT پایین قرار دهید.

create table if not exists public.nano_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.nano_admins enable row level security;
revoke all on public.nano_admins from anon, authenticated;
grant select on public.nano_admins to authenticated;

create or replace function public.is_nano_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.nano_admins
    where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_nano_admin() from public;
grant execute on function public.is_nano_admin() to authenticated;

create policy "Admins can read their own admin membership"
on public.nano_admins for select to authenticated
using (user_id = (select auth.uid()));

grant select, update on public.ideas to authenticated;

create policy "Nano admins can view all ideas"
on public.ideas for select to authenticated
using (public.is_nano_admin());

create policy "Nano admins can update idea status"
on public.ideas for update to authenticated
using (public.is_nano_admin())
with check (
  public.is_nano_admin()
  and status in ('pending', 'approved', 'rejected')
);

-- پس از ساخت سه حساب مدیر در Authentication > Users، این نمونه را با UUID واقعی تکمیل کنید:
-- insert into public.nano_admins (user_id) values
-- ('UUID_MANAGER_1'), ('UUID_MANAGER_2'), ('UUID_MANAGER_3');
