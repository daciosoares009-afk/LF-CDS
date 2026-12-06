begin;
create function public.save_product(p_data jsonb) returns uuid language plpgsql security definer set search_path='' as $$
declare pid uuid; old_data jsonb;begin
 if not public.is_admin() then raise exception 'forbidden'; end if;
 pid=coalesce((p_data->>'id')::uuid,gen_random_uuid());
 select to_jsonb(p) into old_data from public.products p where id=pid for update;
 insert into public.products(id,slug,name,description,type,price_cents,promotional_price_cents,capacity_gb,compatibility,available,status,rights_confirmed,images)
 values(pid,p_data->>'slug',p_data->>'name',p_data->>'description',p_data->>'type',(p_data->>'price_cents')::int,(p_data->>'promotional_price_cents')::int,(p_data->>'capacity_gb')::int,p_data->>'compatibility',(p_data->>'available')::boolean,p_data->>'status',(p_data->>'rights_confirmed')::boolean,array(select jsonb_array_elements_text(p_data->'images')))
 on conflict(id) do update set slug=excluded.slug,name=excluded.name,description=excluded.description,type=excluded.type,price_cents=excluded.price_cents,promotional_price_cents=excluded.promotional_price_cents,capacity_gb=excluded.capacity_gb,compatibility=excluded.compatibility,available=excluded.available,status=excluded.status,rights_confirmed=excluded.rights_confirmed,images=excluded.images;
 delete from public.product_categories where product_id=pid;
 insert into public.product_categories(product_id,category_id) select pid,jsonb_array_elements_text(coalesce(p_data->'categories','[]'::jsonb)) on conflict do nothing;
 insert into public.audit_logs(actor_id,action,entity_id,details) values(auth.uid(),'product.save',pid::text,jsonb_build_object('before',old_data,'after',p_data));
 return pid;
end$$;
revoke all on function public.save_product(jsonb) from public,anon;
grant execute on function public.save_product(jsonb) to authenticated;
create function public.update_shipment(p_order_id uuid,p_carrier text,p_tracking text,p_status text) returns void language plpgsql security definer set search_path='' as $$
begin
 if not public.is_admin() then raise exception 'forbidden'; end if;
 if not exists(select 1 from public.orders o join public.order_items i on i.order_id=o.id join public.products p on p.id=i.product_id where o.id=p_order_id and o.status='approved' and p.type='physical') then raise exception 'invalid_shipment'; end if;
 insert into public.shipments(order_id,carrier,tracking_code,status) values(p_order_id,p_carrier,p_tracking,p_status) on conflict(order_id) do update set carrier=excluded.carrier,tracking_code=excluded.tracking_code,status=excluded.status;
 insert into public.audit_logs(actor_id,action,entity_id,details) values(auth.uid(),'shipment.update',p_order_id::text,jsonb_build_object('status',p_status,'tracking',p_tracking));
 insert into public.email_logs(order_id,kind,dedupe_key,recipient) select id,'shipment','shipment:'||id::text||':'||p_status,email from public.orders where id=p_order_id on conflict(dedupe_key) do nothing;
end$$;
revoke all on function public.update_shipment(uuid,text,text,text) from public,anon;
grant execute on function public.update_shipment(uuid,text,text,text) to authenticated;
commit;
