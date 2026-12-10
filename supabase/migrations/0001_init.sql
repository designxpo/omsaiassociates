-- Om Sai Associates — initial schema.
-- Runs unchanged on Supabase Postgres (production) and PGlite (local development).
-- All access goes through the Next.js server, which connects as the table owner.
-- Row Level Security is enabled with NO policies, so Supabase's public REST API
-- (anon / authenticated keys) can read or write nothing in these tables.

create table if not exists admin_users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  full_name text not null,
  role text not null check (role in ('super_admin', 'admin', 'agent', 'editor')),
  password_hash text not null,
  is_active boolean not null default true,
  token_version integer not null default 0,
  last_login_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create sequence if not exists property_code_seq start 1001;
create sequence if not exists lead_reference_seq start 10001;

create table if not exists properties (
  id uuid primary key default gen_random_uuid(),
  property_code text not null unique,
  slug text not null unique,
  title text not null,
  transaction_type text not null check (transaction_type in ('sale', 'rent', 'lease')),
  property_type text not null check (property_type in (
    'builder-floor', 'independent-house', 'apartment', 'penthouse',
    'commercial-office', 'commercial-retail', 'commercial-showroom', 'commercial-building',
    'plot', 'farmhouse'
  )),
  locality_slug text not null,
  sub_locality text,
  address_private text,
  public_address text,
  price_amount bigint check (price_amount is null or price_amount >= 0),
  price_on_request boolean not null default false,
  price_label text,
  deposit_text text,
  area_value numeric(12, 2),
  area_unit text check (area_unit is null or area_unit in ('sq-ft', 'sq-yd', 'sq-m', 'acre')),
  bedrooms integer,
  bathrooms integer,
  floor_label text,
  total_floors integer,
  furnishing text check (furnishing is null or furnishing in ('unfurnished', 'semi-furnished', 'fully-furnished')),
  parking_count integer,
  facing text,
  possession_text text,
  description text not null default '',
  features jsonb not null default '[]'::jsonb,
  availability_status text not null default 'available'
    check (availability_status in ('available', 'under-offer', 'sold', 'rented', 'leased', 'off-market')),
  publish_status text not null default 'draft'
    check (publish_status in ('draft', 'pending_review', 'published', 'on_hold', 'archived')),
  is_featured boolean not null default false,
  cover_image_url text,
  video_url text,
  seo_title text,
  seo_description text,
  verification jsonb not null default '{}'::jsonb,
  last_verified_at timestamptz,
  last_verified_by uuid references admin_users(id) on delete set null,
  internal_notes text,
  created_by uuid references admin_users(id) on delete set null,
  updated_by uuid references admin_users(id) on delete set null,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists properties_public_idx on properties (publish_status, availability_status, created_at desc);
create index if not exists properties_locality_idx on properties (locality_slug);
create index if not exists properties_type_idx on properties (transaction_type, property_type);
create index if not exists properties_price_idx on properties (price_amount);

create table if not exists property_media (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references properties(id) on delete cascade,
  media_type text not null default 'image' check (media_type in ('image', 'floor-plan')),
  url text not null,
  alt_text text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists property_media_property_idx on property_media (property_id, sort_order);

create table if not exists contacts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text,
  email text,
  contact_type text not null default 'owner' check (contact_type in ('owner', 'broker', 'other')),
  communication_preference text,
  notes text,
  created_by uuid references admin_users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists property_sources (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references properties(id) on delete cascade,
  contact_id uuid not null references contacts(id) on delete cascade,
  source_type text not null default 'owner' check (source_type in ('owner', 'broker', 'other')),
  commission_terms_private text,
  permission_to_market boolean not null default false,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (property_id, contact_id)
);

create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  lead_reference text not null unique,
  name text not null,
  phone text not null,
  email text,
  lead_type text not null check (lead_type in ('buyer', 'tenant', 'seller', 'landlord', 'commercial', 'general')),
  intent text check (intent is null or intent in ('buy', 'sell', 'rent', 'rent-out', 'lease')),
  locality_slug text,
  locality_text text,
  property_type text,
  budget_min bigint,
  budget_max bigint,
  budget_text text,
  configuration text,
  area_text text,
  timeline text,
  move_in_date date,
  furnishing text,
  company text,
  requirements text,
  related_property_id uuid references properties(id) on delete set null,
  source text not null default 'website',
  form_id text,
  source_page text,
  referrer text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_term text,
  utm_content text,
  gclid text,
  score integer not null default 0,
  priority text not null default 'cold' check (priority in ('hot', 'warm', 'cold')),
  status text not null default 'new' check (status in (
    'new', 'contacted', 'qualified', 'shortlisted', 'site_visit_scheduled',
    'site_visit_completed', 'negotiation', 'closed_won', 'closed_lost', 'on_hold'
  )),
  assigned_to uuid references admin_users(id) on delete set null,
  next_follow_up_at timestamptz,
  consent_at timestamptz,
  external_ref text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists leads_created_idx on leads (created_at desc);
create index if not exists leads_status_idx on leads (status);
create index if not exists leads_assigned_idx on leads (assigned_to);
create index if not exists leads_follow_up_idx on leads (next_follow_up_at);
create index if not exists leads_phone_idx on leads (phone);
create index if not exists leads_external_ref_idx on leads (external_ref);

create table if not exists lead_activities (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references leads(id) on delete cascade,
  actor_id uuid references admin_users(id) on delete set null,
  actor_label text,
  activity_type text not null,
  description text not null default '',
  old_status text,
  new_status text,
  created_at timestamptz not null default now()
);
create index if not exists lead_activities_lead_idx on lead_activities (lead_id, created_at desc);

create table if not exists site_settings (
  key text primary key,
  value jsonb not null,
  updated_by uuid references admin_users(id) on delete set null,
  updated_at timestamptz not null default now()
);

create table if not exists audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references admin_users(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists audit_log_entity_idx on audit_log (entity_type, entity_id, created_at desc);

create table if not exists integration_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  direction text not null check (direction in ('outbound', 'inbound')),
  event_type text not null,
  lead_id uuid references leads(id) on delete set null,
  status text not null check (status in ('pending', 'success', 'failed', 'skipped')),
  attempts integer not null default 0,
  response_code integer,
  error text,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists integration_events_created_idx on integration_events (created_at desc);
create index if not exists integration_events_lead_idx on integration_events (lead_id);

create table if not exists rate_limits (
  key text primary key,
  window_start timestamptz not null,
  count integer not null default 0
);

alter table admin_users enable row level security;
alter table properties enable row level security;
alter table property_media enable row level security;
alter table contacts enable row level security;
alter table property_sources enable row level security;
alter table leads enable row level security;
alter table lead_activities enable row level security;
alter table site_settings enable row level security;
alter table audit_log enable row level security;
alter table integration_events enable row level security;
alter table rate_limits enable row level security;

-- On Supabase, also remove the default grants to the API roles (no-op elsewhere).
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'revoke all on all tables in schema public from anon';
    execute 'revoke all on all sequences in schema public from anon';
  end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    execute 'revoke all on all tables in schema public from authenticated';
    execute 'revoke all on all sequences in schema public from authenticated';
  end if;
end
$$;
