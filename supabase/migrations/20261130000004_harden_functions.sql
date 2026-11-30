-- Security advisor fixes.
-- 1. Helper functions move to a schema the REST API does not expose, so they
--    can't be called as /rest/v1/rpc/... Policies reference functions by id,
--    so they keep working after the move.
create schema if not exists private;
grant usage on schema private to anon, authenticated, service_role;

alter function public.is_admin() set schema private;
alter function public.owns_company(uuid) set schema private;
alter function public.owns_job(uuid) set schema private;
alter function public.applied_to_my_jobs(uuid) set schema private;

alter function private.is_admin() set search_path = public;
alter function private.owns_company(uuid) set search_path = public;
alter function private.owns_job(uuid) set search_path = public;
alter function private.applied_to_my_jobs(uuid) set search_path = public;

revoke execute on all functions in schema private from public;
grant execute on all functions in schema private to anon, authenticated, service_role;

-- 2. Trigger functions are never meant to be called directly.
alter function public.guard_job_changes() set search_path = public, private;
revoke execute on function public.guard_job_changes() from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.handle_new_report() from public, anon, authenticated;
