create function public.publish_version(p_version_id uuid,p_sha256 text,p_bytes bigint,p_scan_receipt text) returns void language plpgsql security definer set search_path='' as $$
declare v public.repertoire_versions;begin
 if length(p_scan_receipt)<20 then raise exception 'scan_receipt_required'; end if;
 select * into v from public.repertoire_versions where id=p_version_id for update;
 if not found or v.sha256<>p_sha256 or v.bytes<>p_bytes or v.status<>'quarantine' then raise exception 'integrity_mismatch'; end if;
 if not exists(select 1 from public.repertoires r join public.products p on p.id=r.product_id where r.id=v.repertoire_id and p.rights_confirmed) then raise exception 'rights_unconfirmed'; end if;
 update public.repertoire_versions set status='published' where id=v.id;
 insert into public.audit_logs(action,entity_id,details) values('version.publish',v.id::text,jsonb_build_object('sha256',p_sha256,'bytes',p_bytes,'scan_receipt',p_scan_receipt));
end$$;
revoke all on function public.publish_version(uuid,text,bigint,text) from public,anon,authenticated;
grant execute on function public.publish_version(uuid,text,bigint,text) to service_role;
