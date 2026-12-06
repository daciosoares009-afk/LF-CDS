begin;
create function public.create_cart_order(p_user_id uuid,p_email text,p_product_ids uuid[],p_key uuid) returns uuid
language plpgsql security definer set search_path='' as $$
declare p public.products; existing public.orders; ids uuid[]; previous_ids uuid[]; version_id uuid; items jsonb='[]'::jsonb; total integer=0; oid uuid;
begin
 if p_product_ids is null or cardinality(p_product_ids) not between 1 and 20 or exists(select 1 from unnest(p_product_ids) i where i is null) then raise exception 'invalid_cart'; end if;
 select array_agg(distinct i order by i) into ids from unnest(p_product_ids) i;
 if cardinality(ids)<>cardinality(p_product_ids) then raise exception 'duplicate_product'; end if;
 perform pg_advisory_xact_lock(hashtextextended(p_user_id::text||p_key::text,0));
 select * into existing from public.orders where user_id=p_user_id and idempotency_key=p_key;
 if found then
  select array_agg(product_id order by product_id) into previous_ids from public.order_items where order_id=existing.id;
  if previous_ids<>ids then raise exception 'idempotency_conflict'; end if;
  return existing.id;
 end if;
 if (select count(*) from public.products where id=any(ids))<>cardinality(ids) then raise exception 'product_unavailable'; end if;
 for p in select * from public.products where id=any(ids) order by id for share loop
  if p.status<>'published' or not p.available or not p.rights_confirmed or p.type<>'digital' then raise exception 'product_unavailable'; end if;
  select v.id into version_id from public.repertoire_versions v join public.repertoires r on r.id=v.repertoire_id where r.product_id=p.id and v.status='published' order by v.created_at desc limit 1;
  if version_id is null then raise exception 'version_unavailable'; end if;
  total=total+coalesce(p.promotional_price_cents,p.price_cents);
  items=items||jsonb_build_array(jsonb_build_object('id',p.id,'name',p.name,'price',coalesce(p.promotional_price_cents,p.price_cents),'version',version_id));
 end loop;
 insert into public.orders(user_id,email,total_cents,idempotency_key) values(p_user_id,p_email,total,p_key) returning id into oid;
 insert into public.order_items(order_id,product_id,name,unit_price_cents,version_id)
 select oid,(i->>'id')::uuid,i->>'name',(i->>'price')::int,(i->>'version')::uuid from jsonb_array_elements(items) i;
 insert into public.email_logs(order_id,kind,dedupe_key,recipient) values(oid,'created',oid::text||':created',p_email);
 return oid;
end$$;
revoke all on function public.create_cart_order(uuid,text,uuid[],uuid) from public,anon,authenticated;
grant execute on function public.create_cart_order(uuid,text,uuid[],uuid) to service_role;
commit;
