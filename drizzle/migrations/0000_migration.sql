create table public.authorized_teachers (
  email text primary key check (email = lower(email)),
  is_primary boolean not null default false,
  added_at timestamptz not null default now()
);
insert into public.authorized_teachers (email, is_primary) values ('amenadiel.0924@gmail.com', true);

create or replace function public.is_teacher() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.authorized_teachers where email = lower(coalesce(auth.jwt()->>'email','')))
$$;
create or replace function public.is_primary_teacher() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.authorized_teachers where is_primary and email = lower(coalesce(auth.jwt()->>'email','')))
$$;
revoke execute on function public.is_teacher() from public, anon;
revoke execute on function public.is_primary_teacher() from public, anon;
grant execute on function public.is_teacher() to authenticated, service_role;
grant execute on function public.is_primary_teacher() to authenticated, service_role;

create or replace function public.enforce_teacher_limit() returns trigger language plpgsql set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    new.email := lower(trim(new.email));
    new.is_primary := false;
    if (select count(*) from public.authorized_teachers) >= 2 then
      raise exception 'Only one additional teacher can be added';
    end if;
    return new;
  elsif tg_op = 'DELETE' then
    if old.is_primary then raise exception 'The primary teacher cannot be removed'; end if;
    return old;
  end if;
  return null;
end $$;
create trigger authorized_teachers_limit before insert or delete on public.authorized_teachers
for each row execute function public.enforce_teacher_limit();

alter table public.authorized_teachers enable row level security;
grant select, insert, delete on public.authorized_teachers to authenticated;
create policy "Teachers view list" on public.authorized_teachers for select to authenticated using ((select public.is_teacher()));
create policy "Primary adds" on public.authorized_teachers for insert to authenticated with check ((select public.is_primary_teacher()));
create policy "Primary removes" on public.authorized_teachers for delete to authenticated using ((select public.is_primary_teacher()));

create table public.batches (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  schedule text,
  created_at timestamptz not null default now()
);

create sequence public.student_code_seq;
create table public.students (
  id uuid primary key default gen_random_uuid(),
  student_code text not null unique default ('EDU-' || extract(year from now())::int || '-' || lpad(nextval('public.student_code_seq')::text, 4, '0')),
  full_name text not null,
  batch_id uuid references public.batches(id) on delete set null,
  parent_name text,
  parent_phone text,
  created_at timestamptz not null default now()
);
create index on public.students (batch_id);

create table public.attendance (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  date date not null,
  status text not null check (status in ('present','absent','late')),
  created_at timestamptz not null default now(),
  unique (student_id, date)
);
create index on public.attendance (date);

create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  created_at timestamptz not null default now()
);

grant usage on sequence public.student_code_seq to authenticated;
grant select, insert, update, delete on public.batches, public.students, public.attendance, public.announcements to authenticated;
alter table public.batches enable row level security;
alter table public.students enable row level security;
alter table public.attendance enable row level security;
alter table public.announcements enable row level security;
create policy "Teachers manage" on public.batches for all to authenticated using ((select public.is_teacher())) with check ((select public.is_teacher()));
create policy "Teachers manage" on public.students for all to authenticated using ((select public.is_teacher())) with check ((select public.is_teacher()));
create policy "Teachers manage" on public.attendance for all to authenticated using ((select public.is_teacher())) with check ((select public.is_teacher()));
create policy "Teachers manage" on public.announcements for all to authenticated using ((select public.is_teacher())) with check ((select public.is_teacher()));