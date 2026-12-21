-- À exécuter uniquement sur Supabase : stockage des fichiers.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values
 ('photos','photos',true,3145728,array['image/jpeg','image/png','image/webp']),
 ('prive','prive',false,5242880,array['image/jpeg','image/png','image/webp','application/pdf']) on conflict (id) do nothing;
create policy "envoyer dans son dossier" on storage.objects for insert to authenticated
  with check (bucket_id in ('photos','prive') and (storage.foldername(name))[1]=auth.uid()::text);
create policy "supprimer ses fichiers" on storage.objects for delete to authenticated
  using (bucket_id in ('photos','prive') and (storage.foldername(name))[1]=auth.uid()::text);
create policy "lire les fichiers autorisés" on storage.objects for select to authenticated
  using (bucket_id='prive' and public.can_read_file(name) or bucket_id='photos' and (storage.foldername(name))[1]=auth.uid()::text);
