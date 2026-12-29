-- ─────────────────────────────────────────────────────────────────────────────
--  Aurum Tap · Supabase database setup
--  Run this whole file once in: Supabase Dashboard → SQL Editor → New query → Run.
--  It is safe to run again (uses IF NOT EXISTS / CREATE OR REPLACE / DROP POLICY).
--
--  Tables
--    public.site_settings   one row (id = 1) holding the admin-edited settings JSON
--    public.orders          checkout orders (written by the payments function)
--    public.affiliates      partner applications (written by create_affiliate)
--    public.b2b_leads       bulk quote requests (written by create_b2b_lead)
--
--  Storage buckets
--    site-assets      public read, admin write  (brand logo)
--    customer-logos   public upload, admin read (logos customers attach to an order)
-- ─────────────────────────────────────────────────────────────────────────────

create extension if not exists pgcrypto;

-- ── 1. Site settings ─────────────────────────────────────────────────────────
create table if not exists public.site_settings (
  id smallint primary key check (id = 1),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

drop policy if exists "site_settings_public_read" on public.site_settings;
create policy "site_settings_public_read"
  on public.site_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "site_settings_admin_insert" on public.site_settings;
create policy "site_settings_admin_insert"
  on public.site_settings for insert
  to authenticated
  with check (id = 1);

drop policy if exists "site_settings_admin_update" on public.site_settings;
create policy "site_settings_admin_update"
  on public.site_settings for update
  to authenticated
  using (id = 1)
  with check (id = 1);

-- The storefront starts with built-in defaults; this row stores admin changes.
insert into public.site_settings (id, data) values (1, '{}'::jsonb)
on conflict (id) do nothing;

-- Live updates for every open tab (optional but enabled here).
do $$
begin
  alter publication supabase_realtime add table public.site_settings;
exception
  when duplicate_object then null;
  when undefined_object then null;
end $$;

-- ── 2. Orders ────────────────────────────────────────────────────────────────
create table if not exists public.orders (
  id text primary key,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  status text not null check (status in ('payment_pending', 'demo', 'paid', 'payment_failed')),
  tier text not null check (tier in ('personal', 'business', 'signature')),
  tier_name text not null,
  amount integer not null check (amount > 0),
  original_price integer not null check (original_price > 0),
  currency text not null default 'INR',
  customer jsonb not null,
  customization jsonb not null,
  referral_code text,
  razorpay_order_id text unique,
  razorpay_payment_id text,
  demo boolean not null default false
);

create index if not exists orders_razorpay_order_idx on public.orders (razorpay_order_id);
create index if not exists orders_created_at_idx on public.orders (created_at desc);

alter table public.orders enable row level security;

drop policy if exists "orders_admin_read" on public.orders;
create policy "orders_admin_read"
  on public.orders for select
  to authenticated
  using (true);
-- Writes happen only through the payments Edge Function (service role).

-- ── 3. Affiliates ────────────────────────────────────────────────────────────
create table if not exists public.affiliates (
  id text primary key,
  created_at timestamptz not null default now(),
  full_name text not null,
  email text not null,
  phone text not null,
  payout_method text not null check (payout_method in ('upi', 'bank')),
  upi_id text,
  social_handle text not null,
  referral_code text not null unique,
  status text not null default 'pending_review'
);

create unique index if not exists affiliates_email_unique on public.affiliates (lower(email));

alter table public.affiliates enable row level security;

drop policy if exists "affiliates_admin_read" on public.affiliates;
create policy "affiliates_admin_read"
  on public.affiliates for select
  to authenticated
  using (true);
-- Writes happen only through public.create_affiliate() below.

-- ── 4. B2B / bulk leads ──────────────────────────────────────────────────────
create table if not exists public.b2b_leads (
  id text primary key,
  created_at timestamptz not null default now(),
  company_name text not null,
  contact_name text not null,
  email text not null,
  phone text not null,
  quantity text not null check (quantity in ('25-49', '50-99', '100-249', '250-499', '500+')),
  message text not null default '',
  status text not null default 'new'
);

alter table public.b2b_leads enable row level security;

drop policy if exists "b2b_admin_read" on public.b2b_leads;
create policy "b2b_admin_read"
  on public.b2b_leads for select
  to authenticated
  using (true);
-- Writes happen only through public.create_b2b_lead() below.

-- ── 5. Public form functions (SECURITY DEFINER) ──────────────────────────────
-- Visitors never get direct table access. These two functions validate input,
-- generate references and insert one row, then return a small JSON result.

create or replace function public.create_affiliate(
  p_full_name text,
  p_email text,
  p_phone text,
  p_payout_method text,
  p_upi_id text,
  p_social_handle text
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text;
  v_email text;
  v_phone text;
  v_social text;
  v_upi text;
  v_base text;
  v_code text;
  v_attempt int := 0;
  v_id text;
begin
  v_name := btrim(regexp_replace(coalesce(p_full_name, ''), '[<>[:cntrl:]]', '', 'g'));
  v_email := lower(btrim(coalesce(p_email, '')));
  v_phone := regexp_replace(coalesce(p_phone, ''), '\D', '', 'g');
  v_phone := right(v_phone, 10);
  v_social := btrim(regexp_replace(coalesce(p_social_handle, ''), '[<>[:cntrl:]]', '', 'g'));
  v_upi := nullif(lower(btrim(regexp_replace(coalesce(p_upi_id, ''), '[<>[:cntrl:]]', '', 'g'))), '');

  if length(v_name) < 2 or length(v_name) > 60 then
    return jsonb_build_object('ok', false, 'field', 'fullName', 'error', 'Full name must be 2 to 60 characters.');
  end if;
  if length(v_email) > 120 or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    return jsonb_build_object('ok', false, 'field', 'email', 'error', 'Enter a valid email address.');
  end if;
  if v_phone !~ '^[6-9][0-9]{9}$' then
    return jsonb_build_object('ok', false, 'field', 'phone', 'error', 'Enter a valid 10-digit Indian mobile number.');
  end if;
  if length(v_social) < 2 or length(v_social) > 100 then
    return jsonb_build_object('ok', false, 'field', 'socialHandle', 'error', 'Social handle must be 2 to 100 characters.');
  end if;
  if p_payout_method not in ('upi', 'bank') then
    return jsonb_build_object('ok', false, 'field', 'payoutMethod', 'error', 'Choose a payout method.');
  end if;
  if p_payout_method = 'upi' and v_upi is null then
    return jsonb_build_object('ok', false, 'field', 'upiId', 'error', 'Enter your UPI ID so we can send payouts.');
  end if;

  if exists (select 1 from public.affiliates a where lower(a.email) = v_email) then
    return jsonb_build_object('ok', false, 'reason', 'duplicate_email');
  end if;

  v_base := upper(left(regexp_replace(v_name, '[^A-Za-z]', '', 'g'), 4));
  if length(v_base) < 3 then
    v_base := rpad(v_base, 3, 'X');
  end if;

  loop
    v_attempt := v_attempt + 1;
    v_code := v_base || upper(substr(encode(gen_random_bytes(3), 'hex'), 1, 3));
    exit when not exists (select 1 from public.affiliates a where a.referral_code = v_code);
    if v_attempt > 25 then
      return jsonb_build_object('ok', false, 'error', 'Could not create a referral code. Please try again.');
    end if;
  end loop;

  v_id := 'AFF-' || upper(substr(encode(gen_random_bytes(5), 'hex'), 1, 10));

  begin
    insert into public.affiliates (id, full_name, email, phone, payout_method, upi_id, social_handle, referral_code)
    values (v_id, v_name, v_email, v_phone, p_payout_method, v_upi, v_social, v_code);
  exception
    when unique_violation then
      return jsonb_build_object('ok', false, 'reason', 'duplicate_email');
  end;

  return jsonb_build_object(
    'ok', true,
    'referral_code', v_code,
    'status', 'pending_review',
    'message', 'Application received. We review new partners within 24 hours.'
  );
end;
$$;

create or replace function public.create_b2b_lead(
  p_company_name text,
  p_contact_name text,
  p_email text,
  p_phone text,
  p_quantity text,
  p_message text
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_company text;
  v_contact text;
  v_email text;
  v_phone text;
  v_message text;
  v_id text;
begin
  v_company := btrim(regexp_replace(coalesce(p_company_name, ''), '[<>[:cntrl:]]', '', 'g'));
  v_contact := btrim(regexp_replace(coalesce(p_contact_name, ''), '[<>[:cntrl:]]', '', 'g'));
  v_email := lower(btrim(coalesce(p_email, '')));
  v_phone := right(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g'), 10);
  v_message := btrim(regexp_replace(coalesce(p_message, ''), '[<>[:cntrl:]]', '', 'g'));

  if length(v_company) < 2 or length(v_company) > 100 then
    return jsonb_build_object('ok', false, 'field', 'companyName', 'error', 'Company name must be 2 to 100 characters.');
  end if;
  if length(v_contact) < 2 or length(v_contact) > 60 then
    return jsonb_build_object('ok', false, 'field', 'contactName', 'error', 'Contact name must be 2 to 60 characters.');
  end if;
  if length(v_email) > 120 or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    return jsonb_build_object('ok', false, 'field', 'email', 'error', 'Enter a valid email address.');
  end if;
  if v_phone !~ '^[6-9][0-9]{9}$' then
    return jsonb_build_object('ok', false, 'field', 'phone', 'error', 'Enter a valid 10-digit Indian mobile number.');
  end if;
  if p_quantity not in ('25-49', '50-99', '100-249', '250-499', '500+') then
    return jsonb_build_object('ok', false, 'field', 'quantity', 'error', 'Select an order quantity.');
  end if;
  if length(v_message) > 1000 then
    return jsonb_build_object('ok', false, 'field', 'message', 'error', 'Message must be 1000 characters or fewer.');
  end if;

  v_id := 'B2B-' || to_char(now(), 'YYMMDD') || '-' || upper(substr(encode(gen_random_bytes(3), 'hex'), 1, 6));

  insert into public.b2b_leads (id, company_name, contact_name, email, phone, quantity, message)
  values (v_id, v_company, v_contact, v_email, v_phone, p_quantity, v_message);

  return jsonb_build_object(
    'ok', true,
    'reference', v_id,
    'message', 'Request received. Our enterprise team will call or email you within one business day.'
  );
end;
$$;

revoke all on function public.create_affiliate(text, text, text, text, text, text) from public;
revoke all on function public.create_b2b_lead(text, text, text, text, text, text) from public;
grant execute on function public.create_affiliate(text, text, text, text, text, text) to anon, authenticated;
grant execute on function public.create_b2b_lead(text, text, text, text, text, text) to anon, authenticated;

-- ── 6. Storage buckets and policies ──────────────────────────────────────────
insert into storage.buckets (id, name, public)
values ('site-assets', 'site-assets', true)
on conflict (id) do update set public = true;

insert into storage.buckets (id, name, public)
values ('customer-logos', 'customer-logos', false)
on conflict (id) do nothing;

-- Brand logo (site-assets): public read through the public bucket URL, admin writes.
drop policy if exists "site_assets_admin_insert" on storage.objects;
create policy "site_assets_admin_insert"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'site-assets');

drop policy if exists "site_assets_admin_update" on storage.objects;
create policy "site_assets_admin_update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'site-assets')
  with check (bucket_id = 'site-assets');

drop policy if exists "site_assets_admin_delete" on storage.objects;
create policy "site_assets_admin_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'site-assets');

drop policy if exists "site_assets_public_read" on storage.objects;
create policy "site_assets_public_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'site-assets');

-- Customer logos (customer-logos): anybody may upload one during checkout;
-- only the signed-in admin can list or read them.
drop policy if exists "customer_logos_public_upload" on storage.objects;
create policy "customer_logos_public_upload"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'customer-logos');

drop policy if exists "customer_logos_admin_read" on storage.objects;
create policy "customer_logos_admin_read"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'customer-logos');
