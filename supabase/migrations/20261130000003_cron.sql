create extension if not exists pg_cron;

-- Runs at 00:00 UTC (01:00 in Nigeria)
select cron.schedule('expire-jobs', '0 0 * * *', $$
  update public.jobs set status = 'expired'
   where status = 'published'
     and (expires_at < now() or deadline < current_date);
  update public.jobs set is_featured = false, featured_until = null
   where is_featured and featured_until < now();
$$);
