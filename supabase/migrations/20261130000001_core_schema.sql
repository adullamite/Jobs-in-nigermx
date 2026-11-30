-- Jobs in NigerMx: core schema (Appendix A of the build walkthrough)

create type user_role as enum ('seeker','employer','admin');
create type verification_status as enum ('pending','verified','rejected');
create type job_type as enum ('full_time','part_time','contract','internship','nysc','temporary');
create type work_mode as enum ('onsite','remote','hybrid');
create type job_status as enum ('draft','pending_review','published','closed','rejected','expired');
create type application_status as enum ('applied','viewed','shortlisted','interview','offered','rejected','withdrawn');
create type apply_method as enum ('on_site','email','external_link');
create type order_status as enum ('awaiting_payment','awaiting_confirmation','paid','cancelled');
create type report_status as enum ('open','dismissed','actioned');

create table lgas (id smallserial primary key, name text not null unique, slug text not null unique);
create table categories (id smallserial primary key, name text not null unique, slug text not null unique);

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role user_role not null default 'seeker',
  full_name text,
  phone text,
  lga_id smallint references lgas(id),
  created_at timestamptz not null default now()
);

create table seeker_profiles (
  user_id uuid primary key references profiles(id) on delete cascade,
  headline text,
  bio text,
  skills text[] not null default '{}',
  education jsonb not null default '[]',
  experience jsonb not null default '[]',
  cv_path text,
  preferred_lga_ids smallint[] not null default '{}',
  alerts_opt_in boolean not null default true,
  updated_at timestamptz not null default now()
);

create table companies (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references profiles(id) on delete cascade,
  name text not null,
  slug text not null unique,
  cac_rc_number text,
  sector_id smallint references categories(id),
  lga_id smallint references lgas(id),
  address text, phone text, email text, website text, logo_path text, about text,
  verification_status verification_status not null default 'pending',
  verified_at timestamptz,
  rejection_reason text,
  created_at timestamptz not null default now()
);

create table jobs (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  title text not null,
  slug text not null unique,
  description text not null,
  requirements text,
  benefits text,
  category_id smallint not null references categories(id),
  job_type job_type not null,
  work_mode work_mode not null default 'onsite',
  lga_id smallint not null references lgas(id),
  town text,
  salary_min integer,
  salary_max integer,
  show_salary boolean not null default true,
  apply_method apply_method not null default 'on_site',
  apply_email text,
  apply_url text,
  deadline date,
  status job_status not null default 'draft',
  is_featured boolean not null default false,
  featured_until timestamptz,
  report_count integer not null default 0,
  published_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  search tsvector generated always as (
    setweight(to_tsvector('english', coalesce(title,'')), 'A') ||
    setweight(to_tsvector('english', coalesce(description,'')), 'B') ||
    setweight(to_tsvector('english', coalesce(requirements,'')), 'C')
  ) stored,
  check (salary_min is null or salary_max is null or salary_max >= salary_min)
);
create index jobs_search_idx on jobs using gin (search);
create index jobs_list_idx on jobs (status, published_at desc);
create index jobs_filter_idx on jobs (lga_id, category_id, job_type);

create table applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references jobs(id) on delete cascade,
  seeker_id uuid not null references profiles(id) on delete cascade,
  cover_note text,
  cv_path text,
  status application_status not null default 'applied',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (job_id, seeker_id)
);

create table application_notes (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references applications(id) on delete cascade,
  author_id uuid not null references profiles(id),
  body text not null,
  created_at timestamptz not null default now()
);

create table saved_jobs (
  seeker_id uuid not null references profiles(id) on delete cascade,
  job_id uuid not null references jobs(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (seeker_id, job_id)
);

create table reports (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references jobs(id) on delete cascade,
  reporter_id uuid references profiles(id) on delete set null,
  reason text not null,
  status report_status not null default 'open',
  created_at timestamptz not null default now(),
  unique (job_id, reporter_id) -- one report per person per job
);

create table plans (
  id smallserial primary key,
  name text not null,
  credits integer not null default 0,
  featured_days integer not null default 0,
  valid_days integer not null default 30,
  price_kobo integer not null,
  active boolean not null default true
);

create table orders (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  plan_id smallint not null references plans(id),
  reference text not null unique,
  amount_kobo integer not null,
  receipt_path text,
  status order_status not null default 'awaiting_payment',
  confirmed_by uuid references profiles(id),
  confirmed_at timestamptz,
  created_at timestamptz not null default now()
);

create table credit_ledger (
  id bigserial primary key,
  company_id uuid not null references companies(id) on delete cascade,
  change integer not null,
  reason text not null,
  order_id uuid references orders(id),
  job_id uuid references jobs(id),
  created_at timestamptz not null default now()
);
create view company_credit_balance with (security_invoker = true) as
  select company_id, sum(change)::int as balance from credit_ledger group by company_id;

create table tips (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text,
  body text not null,
  cover_path text,
  published_at timestamptz,
  created_at timestamptz not null default now()
);

create table audit_log (
  id bigserial primary key,
  actor_id uuid references profiles(id),
  action text not null,
  target_table text,
  target_id text,
  details jsonb,
  created_at timestamptz not null default now()
);

-- Functions and triggers
create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function owns_company(cid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from companies where id = cid and owner_id = auth.uid());
$$;

create or replace function owns_job(jid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from jobs j join companies c on c.id = j.company_id
    where j.id = jid and c.owner_id = auth.uid());
$$;

create or replace function applied_to_my_jobs(uid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from applications a
    join jobs j on j.id = a.job_id
    join companies c on c.id = j.company_id
    where a.seeker_id = uid and c.owner_id = auth.uid());
$$;

-- New sign-up: create the profile. Sign-up can only choose seeker or employer, never admin.
create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, full_name, role)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    case when new.raw_user_meta_data->>'role' = 'employer'
      then 'employer'::user_role else 'seeker'::user_role end
  );
  return new;
end;
$$;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- Employers can only move a job between draft, pending_review and closed.
-- Admin actions, the service role and cron (auth.uid() is null) are not limited.
create or replace function guard_job_changes() returns trigger
language plpgsql as $$
begin
  if auth.uid() is null or is_admin() then
    return new;
  end if;
  if tg_op = 'INSERT' then
    if new.status not in ('draft','pending_review') or new.is_featured then
      raise exception 'New jobs must be draft or pending review';
    end if;
    return new;
  end if;
  if new.is_featured is distinct from old.is_featured
     or new.featured_until is distinct from old.featured_until
     or new.published_at is distinct from old.published_at
     or new.expires_at is distinct from old.expires_at then
    raise exception 'Only admins can change these fields';
  end if;
  if new.status is distinct from old.status
     and new.status not in ('draft','pending_review','closed') then
    raise exception 'Status change not allowed';
  end if;
  if old.status = 'published' and new.status = 'published'
     and (new.title, new.description, new.requirements, new.salary_min, new.salary_max)
         is distinct from (old.title, old.description, old.requirements, old.salary_min, old.salary_max) then
    new.status := 'pending_review'; -- edits to a live job go back to review
  end if;
  new.updated_at := now();
  return new;
end;
$$;
create trigger jobs_guard
  before insert or update on jobs
  for each row execute function guard_job_changes();

-- Three open reports take a live job down until an admin decides.
create or replace function handle_new_report() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update jobs
     set report_count = report_count + 1,
         status = case when report_count + 1 >= 3 and status = 'published'
                       then 'pending_review'::job_status else status end
   where id = new.job_id;
  return new;
end;
$$;
create trigger on_report_created
  after insert on reports
  for each row execute function handle_new_report();

-- Row-level security
alter table lgas enable row level security;
alter table categories enable row level security;
alter table profiles enable row level security;
alter table seeker_profiles enable row level security;
alter table companies enable row level security;
alter table jobs enable row level security;
alter table applications enable row level security;
alter table application_notes enable row level security;
alter table saved_jobs enable row level security;
alter table reports enable row level security;
alter table plans enable row level security;
alter table orders enable row level security;
alter table credit_ledger enable row level security;
alter table tips enable row level security;
alter table audit_log enable row level security;

-- Public lookups and content
create policy lgas_read on lgas for select using (true);
create policy categories_read on categories for select using (true);
create policy plans_read on plans for select using (active);
create policy tips_read on tips for select
  using (published_at is not null and published_at <= now());

-- Profiles: users edit only name, phone and LGA. Roles change only via the service role.
create policy profiles_read on profiles for select
  using (id = auth.uid() or is_admin() or applied_to_my_jobs(id));
create policy profiles_update on profiles for update using (id = auth.uid());
revoke update on profiles from authenticated;
grant update (full_name, phone, lga_id) on profiles to authenticated;

create policy seeker_read on seeker_profiles for select
  using (user_id = auth.uid() or is_admin() or applied_to_my_jobs(user_id));
create policy seeker_insert on seeker_profiles for insert with check (user_id = auth.uid());
create policy seeker_update on seeker_profiles for update using (user_id = auth.uid());

-- Companies: verification fields cannot be written by employers.
create policy companies_read on companies for select
  using (verification_status = 'verified' or owner_id = auth.uid() or is_admin());
create policy companies_insert on companies for insert with check (owner_id = auth.uid());
create policy companies_update on companies for update using (owner_id = auth.uid());
revoke insert, update on companies from authenticated;
grant insert (owner_id, name, slug, cac_rc_number, sector_id, lga_id, address, phone, email, website, logo_path, about)
  on companies to authenticated;
grant update (name, cac_rc_number, sector_id, lga_id, address, phone, email, website, logo_path, about)
  on companies to authenticated;

-- Jobs
create policy jobs_read on jobs for select
  using (status = 'published' or owns_company(company_id) or is_admin());
create policy jobs_insert on jobs for insert with check (owns_company(company_id));
create policy jobs_update on jobs for update
  using (owns_company(company_id)) with check (owns_company(company_id));
create policy jobs_delete on jobs for delete
  using (owns_company(company_id) and status = 'draft');

-- Applications: seekers apply to live on-site jobs; employers change status only.
create policy applications_read on applications for select
  using (seeker_id = auth.uid() or owns_job(job_id) or is_admin());
create policy applications_insert on applications for insert
  with check (
    seeker_id = auth.uid()
    and exists (select 1 from jobs j where j.id = job_id
                and j.status = 'published' and j.apply_method = 'on_site'));
create policy applications_update on applications for update using (owns_job(job_id));
revoke update on applications from authenticated;
grant update (status) on applications to authenticated;

create policy notes_all on application_notes for all
  using (exists (select 1 from applications a where a.id = application_id and owns_job(a.job_id)))
  with check (author_id = auth.uid()
    and exists (select 1 from applications a where a.id = application_id and owns_job(a.job_id)));

create policy saved_all on saved_jobs for all
  using (seeker_id = auth.uid()) with check (seeker_id = auth.uid());

create policy reports_insert on reports for insert
  with check (reporter_id = auth.uid());
create policy reports_read on reports for select using (is_admin());

-- Billing: employers read their own; all writes go through server actions.
create policy orders_read on orders for select using (owns_company(company_id) or is_admin());
create policy ledger_read on credit_ledger for select using (owns_company(company_id) or is_admin());
create policy audit_read on audit_log for select using (is_admin());

-- Anonymous visitors only read; they never write directly.
revoke insert, update, delete on all tables in schema public from anon;

