-- Apply after schema.sql. Additive, repeatable migration; preserves existing data.
begin;

-- Keep the requested administrator, using auth.users as the email authority.
create table if not exists public.admin_allowlist (email text primary key, created_at timestamptz default now());
alter table public.admin_allowlist enable row level security;
insert into public.admin_allowlist(email) values ('vivekganwal2004@gmail.com') on conflict do nothing;
revoke all on public.admin_allowlist from anon, authenticated;

-- Browser profile edits are limited to contact fields. SQL/service role owns roles.
revoke insert, update on public.profiles from anon, authenticated;
grant update(full_name, phone) on public.profiles to authenticated;
drop policy if exists "Users can update own profile (not admin)" on public.profiles;
drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile" on public.profiles for update to authenticated
  using (auth.uid() = id) with check (auth.uid() = id);
create or replace function public.protect_profile_role() returns trigger language plpgsql
security definer set search_path = public as $$
begin
  if coalesce(auth.role(), '') in ('anon', 'authenticated') and new.is_admin is distinct from old.is_admin then
    raise exception 'Role changes require a trusted server';
  end if;
  return new;
end;
$$;
-- One trigger creates profiles and assigns roles, avoiding trigger-order races.
drop trigger if exists on_auth_user_admin on auth.users;
drop trigger if exists on_auth_user_admin_sync on auth.users;
create or replace function public.handle_new_user() returns trigger language plpgsql
security definer set search_path = public as $$
begin
  insert into public.profiles(id,email,full_name,is_admin)
  values(new.id,new.email,new.raw_user_meta_data->>'full_name',
    exists(select 1 from public.admin_allowlist where lower(email)=lower(new.email)))
  on conflict(id) do nothing;
  return new;
end;
$$;
update public.profiles p set is_admin = true
from auth.users u where u.id=p.id and lower(u.email)='vivekganwal2004@gmail.com';

-- Prices, identities and payment fields are never browser-writable.
drop policy if exists "Users can insert own cart items" on public.cart_items;
revoke insert, update on public.cart_items from anon, authenticated;
grant update(quantity) on public.cart_items to authenticated;
drop policy if exists "Users can insert own orders" on public.orders;
drop policy if exists "Users can insert own order items" on public.order_items;
revoke insert, update on public.orders from anon, authenticated;
-- Existing admin order management may only change status, and is constrained below.
grant update(status) on public.orders to authenticated;
revoke insert, update, delete on public.order_items from anon, authenticated;

-- NOT VALID preserves legacy data while enforcing constraints on new writes.
do $$ begin
  if not exists(select 1 from pg_constraint where conname='cart_quantity_valid') then
    alter table public.cart_items add constraint cart_quantity_valid check(quantity is not null and quantity between 1 and 100) not valid;
    alter table public.cart_items add constraint cart_price_valid check(unit_price is not null and unit_price > 0) not valid;
    alter table public.order_items add constraint order_quantity_valid check(quantity is not null and quantity between 1 and 100) not valid;
    alter table public.order_items add constraint order_price_valid check(unit_price is not null and unit_price > 0) not valid;
  end if;
end $$;

alter table public.orders add column if not exists checkout_key uuid;
alter table public.orders add column if not exists provider_creation_started_at timestamptz;
create unique index if not exists orders_checkout_key on public.orders(user_id,checkout_key);
alter table public.order_items add column if not exists cart_item_id uuid;
alter table public.order_items add column if not exists cart_updated_at timestamptz;

create or replace function public.guard_order_status() returns trigger language plpgsql
set search_path = public as $$
begin
  if coalesce(auth.role(),'')='authenticated' then
    if not (old.status='paid' and new.status='completed') and new.status is distinct from old.status then
      raise exception 'Only paid orders can be marked completed; payment status is server-managed';
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists guard_order_status on public.orders;
create trigger guard_order_status before update on public.orders for each row execute function public.guard_order_status();

create or replace function public.begin_checkout(p_user_id uuid,p_key uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  o public.orders; c record; product record; total numeric:=0; curr text; count_items integer:=0;
  profile public.profiles;
begin
  if p_user_id is null or p_key is null then raise exception 'Invalid checkout'; end if;
  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text,0));
  select * into o from public.orders where user_id=p_user_id and checkout_key=p_key;
  if found then return to_jsonb(o); end if;
  select * into profile from public.profiles where id=p_user_id;
  if not found then raise exception 'Profile unavailable'; end if;
  insert into public.orders(user_id,order_number,checkout_key,status,total_amount,currency,customer_name,customer_email,customer_phone)
  values(p_user_id,'OSK-'||replace(gen_random_uuid()::text,'-',''),p_key,'pending',0,'INR',profile.full_name,profile.email,profile.phone)
  returning * into o;
  for c in select * from public.cart_items where user_id=p_user_id order by id for update loop
    if c.quantity is null or c.quantity not between 1 and 100 then raise exception 'Invalid quantity'; end if;
    if c.item_type='adventure' then
      select id,slug,title as name,image,price,currency into product from public.adventures
      where id::text=c.item_id::text and slug=c.item_slug and is_active=true for share;
    elsif c.item_type='package' then
      select id,slug,name,image,price,currency into product from public.packages
      where id::text=c.item_id::text and slug=c.item_slug and is_active=true for share;
    else raise exception 'Invalid product type'; end if;
    if not found or product.price is null or product.price<=0 or product.currency is null or product.currency not in ('INR','USD') then
      raise exception 'Product unavailable for booking';
    end if;
    if curr is not null and curr<>product.currency then raise exception 'Mixed currencies'; end if;
    curr:=product.currency;
    total:=total+product.price*c.quantity;
    count_items:=count_items+1;
    insert into public.order_items(order_id,item_type,item_slug,item_name,item_image,quantity,unit_price,currency,cart_item_id,cart_updated_at)
    values(o.id,c.item_type,product.slug,product.name,product.image,c.quantity,product.price,curr,c.id,c.updated_at);
  end loop;
  if count_items=0 or total<=0 then raise exception 'Empty cart'; end if;
  update public.orders set total_amount=total,currency=curr where id=o.id returning * into o;
  return to_jsonb(o);
end;
$$;
revoke all on function public.begin_checkout(uuid,uuid) from public,anon,authenticated;
grant execute on function public.begin_checkout(uuid,uuid) to service_role;

create or replace function public.settle_checkout(p_provider_order_id text,p_payment_id text,p_amount bigint,p_currency text)
returns void language plpgsql security definer set search_path = public as $$
declare o public.orders;
begin
  select * into o from public.orders where razorpay_order_id=p_provider_order_id for update;
  if not found then raise exception 'Unknown order'; end if;
  if round(o.total_amount*100)<>p_amount or o.currency<>p_currency then raise exception 'Payment amount mismatch'; end if;
  if o.status in ('paid','completed') then
    if o.payment_id is distinct from p_payment_id then raise exception 'Payment mismatch'; end if;
    return;
  end if;
  if o.status not in ('pending','failed') then raise exception 'Order requires manual reconciliation'; end if;
  update public.orders set status='paid',payment_id=p_payment_id where id=o.id;
  -- Leave items added or edited after checkout untouched.
  delete from public.cart_items c using public.order_items i
  where i.order_id=o.id and c.user_id=o.user_id and c.id=i.cart_item_id and c.updated_at=i.cart_updated_at;
end;
$$;
revoke all on function public.settle_checkout(text,text,bigint,text) from public,anon,authenticated;
grant execute on function public.settle_checkout(text,text,bigint,text) to service_role;

-- Persist enquiries and subscriptions; only administrators may read personal data.
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(), name text not null, email text not null,
  interest text not null default '', message text not null, event_date date, location text not null default '',
  created_at timestamptz not null default now()
);
create table if not exists public.newsletter_subscriptions (
  email text primary key, created_at timestamptz not null default now()
);
alter table public.enquiries enable row level security;
alter table public.newsletter_subscriptions enable row level security;
revoke all on public.enquiries, public.newsletter_subscriptions from anon,authenticated;
grant select on public.enquiries, public.newsletter_subscriptions to authenticated;
drop policy if exists "Admin reads enquiries" on public.enquiries;
create policy "Admin reads enquiries" on public.enquiries for select to authenticated
using(exists(select 1 from public.profiles where id=auth.uid() and is_admin=true));
drop policy if exists "Admin reads subscribers" on public.newsletter_subscriptions;
create policy "Admin reads subscribers" on public.newsletter_subscriptions for select to authenticated
using(exists(select 1 from public.profiles where id=auth.uid() and is_admin=true));
create table if not exists public.submission_limits (subject text primary key, window_start timestamptz not null, attempts integer not null);
alter table public.submission_limits enable row level security;
revoke all on public.submission_limits from anon,authenticated;
create or replace function public.submit_lead(p_data jsonb,p_subject text) returns void
language plpgsql security definer set search_path = public as $$
declare attempts integer;
begin
  insert into public.submission_limits as lim(subject,window_start,attempts) values(p_subject,now(),1)
  on conflict(subject) do update set
    attempts=case when lim.window_start<now()-interval '1 hour' then 1 else lim.attempts+1 end,
    window_start=case when lim.window_start<now()-interval '1 hour' then now() else lim.window_start end
  returning lim.attempts into attempts;
  if attempts>10 then raise exception 'Submission limit reached' using errcode='P0429'; end if;
  if p_data->>'kind'='newsletter' then
    insert into public.newsletter_subscriptions(email) values(p_data->>'email') on conflict do nothing;
  elsif p_data->>'kind'='enquiry' then
    insert into public.enquiries(name,email,interest,message,event_date,location)
    values(p_data->>'name',p_data->>'email',p_data->>'interest',p_data->>'message',nullif(p_data->>'eventDate','')::date,p_data->>'location');
  else raise exception 'Invalid submission'; end if;
  delete from public.submission_limits where window_start<now()-interval '2 days';
end;
$$;
revoke all on function public.submit_lead(jsonb,text) from public,anon,authenticated;
grant execute on function public.submit_lead(jsonb,text) to service_role;
commit;
