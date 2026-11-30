-- Keep applications.updated_at current. Employers may only write the status column,
-- so the timestamp has to be set by the database.
create or replace function public.touch_updated_at() returns trigger
language plpgsql set search_path = public as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
revoke execute on function public.touch_updated_at() from public, anon, authenticated;

create trigger applications_touch
  before update on public.applications
  for each row execute function public.touch_updated_at();
