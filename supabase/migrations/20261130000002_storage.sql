-- Storage buckets: CVs and receipts are private, logos are public.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('cvs', 'cvs', false, 2097152,
    array['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document']),
  ('logos', 'logos', true, 512000, array['image/png','image/jpeg','image/webp']),
  ('receipts', 'receipts', false, 2097152, array['image/png','image/jpeg','application/pdf']);

create policy cvs_own on storage.objects for all to authenticated
  using (bucket_id = 'cvs' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'cvs' and (storage.foldername(name))[1] = auth.uid()::text);

create policy logos_own on storage.objects for all to authenticated
  using (bucket_id = 'logos' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'logos' and (storage.foldername(name))[1] = auth.uid()::text);

create policy receipts_own on storage.objects for all to authenticated
  using (bucket_id = 'receipts' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'receipts' and (storage.foldername(name))[1] = auth.uid()::text);
