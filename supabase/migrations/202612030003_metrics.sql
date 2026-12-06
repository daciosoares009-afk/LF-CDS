create function public.admin_metrics() returns table(approved bigint,revenue_cents bigint,pending bigint,units bigint,customers bigint,downloads bigint) language plpgsql security definer set search_path='' as $$
begin
 if not public.is_admin() then raise exception 'forbidden'; end if;
 return query select (select count(*) from public.orders where status='approved'),(select coalesce(sum(total_cents),0) from public.orders where status='approved'),(select count(*) from public.orders where status='pending'),(select count(*) from public.order_items i join public.orders o on o.id=i.order_id where o.status='approved'),(select count(*) from public.profiles),(select count(*) from public.downloads);
end$$;
revoke all on function public.admin_metrics() from public,anon;
grant execute on function public.admin_metrics() to authenticated;
