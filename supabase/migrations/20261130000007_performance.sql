-- Performance advisor fixes.
-- 1. Evaluate auth.uid() once per query instead of once per row.
alter policy profiles_read on public.profiles
  using (id = (select auth.uid()) or private.is_admin() or private.applied_to_my_jobs(id));
alter policy profiles_update on public.profiles using (id = (select auth.uid()));

alter policy seeker_read on public.seeker_profiles
  using (user_id = (select auth.uid()) or private.is_admin() or private.applied_to_my_jobs(user_id));
alter policy seeker_insert on public.seeker_profiles with check (user_id = (select auth.uid()));
alter policy seeker_update on public.seeker_profiles using (user_id = (select auth.uid()));

alter policy companies_read on public.companies
  using (verification_status = 'verified' or owner_id = (select auth.uid()) or private.is_admin());
alter policy companies_insert on public.companies with check (owner_id = (select auth.uid()));
alter policy companies_update on public.companies using (owner_id = (select auth.uid()));

alter policy applications_read on public.applications
  using (seeker_id = (select auth.uid()) or private.owns_job(job_id) or private.is_admin());
alter policy applications_insert on public.applications
  with check (
    seeker_id = (select auth.uid())
    and exists (select 1 from public.jobs j where j.id = job_id
                and j.status = 'published' and j.apply_method = 'on_site'));

alter policy notes_all on public.application_notes
  using (exists (select 1 from public.applications a where a.id = application_id and private.owns_job(a.job_id)))
  with check (author_id = (select auth.uid())
    and exists (select 1 from public.applications a where a.id = application_id and private.owns_job(a.job_id)));

alter policy saved_all on public.saved_jobs
  using (seeker_id = (select auth.uid())) with check (seeker_id = (select auth.uid()));

alter policy reports_insert on public.reports with check (reporter_id = (select auth.uid()));

-- 2. Indexes for foreign keys used in lookups and deletes.
create index if not exists application_notes_application_idx on public.application_notes (application_id);
create index if not exists application_notes_author_idx on public.application_notes (author_id);
create index if not exists audit_log_actor_idx on public.audit_log (actor_id);
create index if not exists companies_lga_idx on public.companies (lga_id);
create index if not exists companies_sector_idx on public.companies (sector_id);
create index if not exists credit_ledger_company_idx on public.credit_ledger (company_id);
create index if not exists credit_ledger_job_idx on public.credit_ledger (job_id);
create index if not exists credit_ledger_order_idx on public.credit_ledger (order_id);
create index if not exists jobs_category_idx on public.jobs (category_id);
create index if not exists orders_company_idx on public.orders (company_id);
create index if not exists orders_confirmed_by_idx on public.orders (confirmed_by);
create index if not exists orders_plan_idx on public.orders (plan_id);
create index if not exists profiles_lga_idx on public.profiles (lga_id);
create index if not exists reports_reporter_idx on public.reports (reporter_id);
create index if not exists saved_jobs_job_idx on public.saved_jobs (job_id);
