-- Apply with Supabase CLI to an isolated staging project first.
begin;
create extension if not exists pgcrypto;
create table public.profiles (
 id uuid primary key references auth.users on delete cascade,
 name text not null default '' check(length(name)<=120),
 role text not null default 'customer' check(role in ('customer','admin')),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.categories (id text primary key,name text not null unique,position int not null,created_at timestamptz not null default now(),updated_at timestamptz not null default now());
create table public.products (
 id uuid primary key default gen_random_uuid(),slug text not null unique check(slug ~ '^[a-z0-9-]+$'),
 name text not null check(length(name) between 1 and 150),description text not null default '',
 type text not null check(type in ('physical','digital','update','combo')),
 price_cents integer not null check(price_cents>0), promotional_price_cents integer check(promotional_price_cents>0 and promotional_price_cents<price_cents),
 capacity_gb integer check(capacity_gb>0),compatibility text not null default '',images text[] not null default '{}',
 available boolean not null default false,status text not null default 'draft' check(status in ('draft','published','archived')),
 rights_confirmed boolean not null default false,
 created_at timestamptz not null default now(),updated_at timestamptz not null default now(),
 check(status <> 'published' or rights_confirmed)
);
create table public.product_categories (product_id uuid references public.products on delete cascade,category_id text references public.categories,primary key(product_id,category_id));
create table public.repertoires (id uuid primary key default gen_random_uuid(),product_id uuid not null references public.products, name text not null,created_at timestamptz not null default now(),updated_at timestamptz not null default now());
create table public.repertoire_versions (
 id uuid primary key default gen_random_uuid(),repertoire_id uuid not null references public.repertoires,
 version text not null,object_key text not null unique,bytes bigint not null check(bytes>0),sha256 text not null check(sha256 ~ '^[a-f0-9]{64}$'),
 status text not null default 'quarantine' check(status in ('quarantine','published','archived')),
 created_at timestamptz not null default now(),updated_at timestamptz not null default now(),unique(repertoire_id,version)
);
create table public.orders (
 id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users,email text not null,
 status text not null default 'pending' check(status in ('pending','approved','rejected','cancelled','refunded','charged_back')),
 total_cents int not null check(total_cents>0),currency text not null default 'BRL' check(currency='BRL'),
 idempotency_key uuid not null,checkout_url text,provider_preference_id text,
 created_at timestamptz not null default now(),updated_at timestamptz not null default now(),unique(user_id,idempotency_key)
);
create table public.order_items (
 id uuid primary key default gen_random_uuid(),order_id uuid not null references public.orders,
 product_id uuid not null references public.products,name text not null,unit_price_cents int not null check(unit_price_cents>0),
 quantity int not null default 1 check(quantity=1),version_id uuid references public.repertoire_versions,
 created_at timestamptz not null default now(),updated_at timestamptz not null default now()
);
create table public.payments (
 id uuid primary key default gen_random_uuid(),order_id uuid not null references public.orders,
 provider text not null check(provider='mercadopago'),provider_payment_id text not null unique,
 status text not null,amount_cents int not null check(amount_cents>0),provider_updated_at timestamptz not null,
 created_at timestamptz not null default now(),updated_at timestamptz not null default now()
);
create table public.payment_events (
 id uuid primary key default gen_random_uuid(),event_key text not null unique,order_id uuid not null references public.orders,
 payment_id text not null,status text not null,created_at timestamptz not null default now(),updated_at timestamptz not null default now()
);
create table public.entitlements (
 id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users,order_item_id uuid not null unique references public.order_items,
 version_id uuid not null references public.repertoire_versions,revoked_at timestamptz,expires_at timestamptz,
 created_at timestamptz not null default now(),updated_at timestamptz not null default now()
);
create table public.downloads (
 id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users,entitlement_id uuid not null references public.entitlements,
 created_at timestamptz not null default now(),updated_at timestamptz not null default now()
);
create table public.email_logs (
 id uuid primary key default gen_random_uuid(),order_id uuid references public.orders,kind text not null,
 dedupe_key text not null unique,recipient text not null,status text not null default 'queued' check(status in ('queued','sending','sent','failed','superseded')),
 attempts int not null default 0,next_attempt_at timestamptz not null default now(),locked_at timestamptz,provider_id text,
 created_at timestamptz not null default now(),updated_at timestamptz not null default now()
);
create table public.shipments (id uuid primary key default gen_random_uuid(),order_id uuid not null unique references public.orders,carrier text,tracking_code text,status text not null default 'preparing' check(status in ('preparing','shipped','delivered','returned')),created_at timestamptz not null default now(),updated_at timestamptz not null default now());
create table public.audit_logs (id uuid primary key default gen_random_uuid(),actor_id uuid references auth.users,action text not null,entity_id text,details jsonb not null default '{}',created_at timestamptz not null default now(),updated_at timestamptz not null default now());
create table public.rate_limits (key text primary key,count int not null,expires_at timestamptz not null);
create index orders_user_date on public.orders(user_id,created_at desc);
create index order_items_order on public.order_items(order_id);
create index payments_order on public.payments(order_id);
create index entitlements_user on public.entitlements(user_id);
create index downloads_user_date on public.downloads(user_id,created_at desc);
create index email_queue on public.email_logs(status,next_attempt_at);
create index versions_repertoire on public.repertoire_versions(repertoire_id,status,created_at desc);
create index repertoires_product on public.repertoires(product_id);
create index category_products on public.product_categories(category_id);
create index audit_date on public.audit_logs(created_at desc);

create function public.touch_updated_at() returns trigger language plpgsql set search_path='' as $$begin new.updated_at=now(); return new; end$$;
do $$declare t text; begin foreach t in array array['profiles','categories','products','repertoires','repertoire_versions','orders','order_items','payments','payment_events','entitlements','downloads','email_logs','shipments','audit_logs'] loop
 execute format('create trigger touch before update on public.%I for each row execute function public.touch_updated_at()',t);
end loop;end$$;
create function public.new_profile() returns trigger language plpgsql security definer set search_path='' as $$begin insert into public.profiles(id) values(new.id); return new; end$$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.new_profile();
insert into public.profiles(id) select id from auth.users on conflict(id) do nothing;
create function public.is_admin() returns boolean language sql stable security definer set search_path='' as $$select exists(select 1 from public.profiles where id=auth.uid() and role='admin') and coalesce(auth.jwt()->>'aal','')='aal2'$$;

do $$declare t text; begin foreach t in array array['profiles','categories','products','product_categories','repertoires','repertoire_versions','orders','order_items','payments','payment_events','entitlements','downloads','email_logs','shipments','audit_logs','rate_limits'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('revoke all on public.%I from anon,authenticated',t);
 execute format('grant all on public.%I to service_role',t);
end loop;end$$;
grant select on public.categories,public.products,public.product_categories to anon,authenticated;
grant select on public.profiles,public.orders,public.order_items,public.payments,public.entitlements,public.downloads,public.shipments to authenticated;
grant select on public.repertoires,public.repertoire_versions,public.payment_events,public.email_logs,public.audit_logs to authenticated;
grant update(name) on public.profiles to authenticated;
create policy category_read on public.categories for select using(true);
create policy product_read on public.products for select using(status='published' or public.is_admin());
create policy product_category_read on public.product_categories for select using(exists(select 1 from public.products p where p.id=product_id and p.status='published') or public.is_admin());
create policy profile_read on public.profiles for select using(id=auth.uid() or public.is_admin());
create policy profile_update on public.profiles for update using(id=auth.uid()) with check(id=auth.uid());
create policy orders_read on public.orders for select using(user_id=auth.uid() or public.is_admin());
create policy items_read on public.order_items for select using(exists(select 1 from public.orders o where o.id=order_id and o.user_id=auth.uid()) or public.is_admin());
create policy payments_read on public.payments for select using(exists(select 1 from public.orders o where o.id=order_id and o.user_id=auth.uid()) or public.is_admin());
create policy entitlement_read on public.entitlements for select using(user_id=auth.uid() or public.is_admin());
create policy download_read on public.downloads for select using(user_id=auth.uid() or public.is_admin());
create policy shipment_read on public.shipments for select using(exists(select 1 from public.orders o where o.id=order_id and o.user_id=auth.uid()) or public.is_admin());
do $$declare t text; begin foreach t in array array['repertoires','repertoire_versions','payment_events','email_logs','audit_logs'] loop
 execute format('create policy admin_read on public.%I for select using(public.is_admin())',t);
end loop;end$$;

create function public.consume_rate_limit(p_key text,p_limit int,p_seconds int) returns boolean language plpgsql security definer set search_path='' as $$
declare n int;begin
 insert into public.rate_limits(key,count,expires_at) values(p_key,1,now()+make_interval(secs=>p_seconds))
 on conflict(key) do update set count=case when public.rate_limits.expires_at<now() then 1 else public.rate_limits.count+1 end,
 expires_at=case when public.rate_limits.expires_at<now() then now()+make_interval(secs=>p_seconds) else public.rate_limits.expires_at end returning count into n;
 return n<=p_limit;
end$$;
create function public.create_order(p_user_id uuid,p_email text,p_product_id uuid,p_key uuid) returns uuid language plpgsql security definer set search_path='' as $$
declare p public.products; o public.orders; v uuid; oid uuid;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_user_id::text||p_key::text,0));
 select * into o from public.orders where user_id=p_user_id and idempotency_key=p_key;
 if found then
   if not exists(select 1 from public.order_items where order_id=o.id and product_id=p_product_id) then raise exception 'idempotency_conflict'; end if;
   return o.id;
 end if;
 select * into p from public.products where id=p_product_id for share;
 if not found or p.status<>'published' or not p.available or not p.rights_confirmed or p.type<>'digital' then raise exception 'product_unavailable'; end if;
 select rv.id into v from public.repertoire_versions rv join public.repertoires r on r.id=rv.repertoire_id where r.product_id=p.id and rv.status='published' order by rv.created_at desc limit 1;
 if v is null then raise exception 'version_unavailable'; end if;
 insert into public.orders(user_id,email,total_cents,idempotency_key) values(p_user_id,p_email,coalesce(p.promotional_price_cents,p.price_cents),p_key) returning id into oid;
 insert into public.order_items(order_id,product_id,name,unit_price_cents,version_id) values(oid,p.id,p.name,coalesce(p.promotional_price_cents,p.price_cents),v);
 insert into public.email_logs(order_id,kind,dedupe_key,recipient) values(oid,'created',oid::text||':created',p_email);
 return oid;
end$$;
create function public.apply_payment(p_order_id uuid,p_payment_id text,p_status text,p_amount_cents int,p_updated_at timestamptz,p_event_key text) returns boolean language plpgsql security definer set search_path='' as $$
declare o public.orders; prev public.payments;begin
 select * into o from public.orders where id=p_order_id for update;
 if not found or o.total_cents<>p_amount_cents then raise exception 'payment_mismatch'; end if;
 if p_status not in ('approved','pending','rejected','cancelled','refunded','charged_back') then raise exception 'unsupported_status'; end if;
 select * into prev from public.payments where provider_payment_id=p_payment_id;
 if found and (prev.order_id<>p_order_id or prev.amount_cents<>p_amount_cents) then raise exception 'payment_mismatch'; end if;
 if found and (prev.provider_updated_at>p_updated_at or prev.status in ('refunded','charged_back') and p_status not in ('refunded','charged_back')) then return false; end if;
 insert into public.payment_events(event_key,order_id,payment_id,status) values(p_event_key,p_order_id,p_payment_id,p_status) on conflict(event_key) do nothing;
 if not found then return false; end if;
 insert into public.payments(order_id,provider,provider_payment_id,status,amount_cents,provider_updated_at) values(o.id,'mercadopago',p_payment_id,p_status,p_amount_cents,p_updated_at)
 on conflict(provider_payment_id) do update set status=excluded.status,provider_updated_at=excluded.provider_updated_at;
 -- A different failed payment must not revoke an already approved transaction.
 if o.status in ('refunded','charged_back') or (o.status='approved' and p_status not in ('refunded','charged_back','approved')) then return true; end if;
 if p_status in ('refunded','charged_back') and exists(select 1 from public.payments where order_id=o.id and status='approved' and provider_payment_id<>p_payment_id) then return true; end if;
 update public.orders set status=p_status where id=o.id;
 if p_status='approved' then
  insert into public.entitlements(user_id,order_item_id,version_id) select o.user_id,i.id,i.version_id from public.order_items i where i.order_id=o.id and i.version_id is not null on conflict(order_item_id) do nothing;
 elsif p_status in ('refunded','charged_back','cancelled') then
  update public.entitlements set revoked_at=now() where order_item_id in(select id from public.order_items where order_id=o.id);
 end if;
 insert into public.email_logs(order_id,kind,dedupe_key,recipient) values(o.id,p_status,o.id::text||':'||p_status,o.email) on conflict(dedupe_key) do nothing;
 insert into public.audit_logs(action,entity_id,details) values('payment.'||p_status,o.id::text,jsonb_build_object('payment_id',p_payment_id));
 return true;
end$$;
create function public.claim_emails() returns setof public.email_logs language sql security definer set search_path='' as $$
 update public.email_logs set status='sending',locked_at=now(),attempts=attempts+1
 where id in(select id from public.email_logs where ((status in ('queued','failed') and next_attempt_at<=now()) or (status='sending' and locked_at<now()-interval '10 minutes')) and attempts<5 order by created_at limit 20 for update skip locked) returning *
$$;
create function public.authorize_download(p_user_id uuid,p_entitlement_id uuid) returns table(object_key text) language plpgsql security definer set search_path='' as $$
declare e public.entitlements; k text;begin
 select * into e from public.entitlements where id=p_entitlement_id and user_id=p_user_id and revoked_at is null and (expires_at is null or expires_at>now()) for share;
 if not found then return; end if;
 if not exists(select 1 from public.order_items i join public.orders o on o.id=i.order_id where i.id=e.order_item_id and o.status='approved') then return; end if;
 select v.object_key into k from public.repertoire_versions v where v.id=e.version_id and v.status='published';
 if k is null then return; end if;
 insert into public.downloads(user_id,entitlement_id) values(p_user_id,e.id);
 return query select k;
end$$;
-- All privileged functions are exclusively callable by the backend service role.
revoke all on function public.consume_rate_limit(text,int,int),public.create_order(uuid,text,uuid,uuid),public.apply_payment(uuid,text,text,int,timestamptz,text),public.claim_emails(),public.authorize_download(uuid,uuid) from public,anon,authenticated;
grant execute on function public.consume_rate_limit(text,int,int),public.create_order(uuid,text,uuid,uuid),public.apply_payment(uuid,text,text,int,timestamptz,text),public.claim_emails(),public.authorize_download(uuid,uuid) to service_role;
revoke all on function public.new_profile(),public.touch_updated_at() from public,anon,authenticated;
commit;
