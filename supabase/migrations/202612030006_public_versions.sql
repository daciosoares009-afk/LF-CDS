-- Expose only public version metadata, never object keys, hashes or entitlements.
create function public.catalog_versions() returns table(product_id uuid,version text,updated_at timestamptz) language sql stable security definer set search_path='' as $$
 select distinct on(p.id) p.id,v.version,v.updated_at
 from public.products p join public.repertoires r on r.product_id=p.id join public.repertoire_versions v on v.repertoire_id=r.id
 where p.status='published' and p.rights_confirmed and v.status='published'
 order by p.id,v.created_at desc
$$;
revoke all on function public.catalog_versions() from public;
grant execute on function public.catalog_versions() to anon,authenticated,service_role;
