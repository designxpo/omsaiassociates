-- Mini CRM: deal outcome on leads, site visits, per-lead shortlists.
-- Website content managed from the admin panel: articles, testimonials, team.

alter table leads add column if not exists alternate_phone text;
alter table leads add column if not exists deal_value bigint check (deal_value is null or deal_value >= 0);
alter table leads add column if not exists commission_value bigint check (commission_value is null or commission_value >= 0);
alter table leads add column if not exists lost_reason text;
alter table leads add column if not exists closed_at timestamptz;

create table if not exists site_visits (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references leads(id) on delete cascade,
  property_id uuid references properties(id) on delete set null,
  property_text text,
  scheduled_at timestamptz not null,
  status text not null default 'scheduled' check (status in ('scheduled', 'completed', 'cancelled', 'no_show')),
  feedback text,
  created_by uuid references admin_users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists site_visits_when_idx on site_visits (scheduled_at);
create index if not exists site_visits_lead_idx on site_visits (lead_id, scheduled_at desc);

create table if not exists lead_shortlist (
  lead_id uuid not null references leads(id) on delete cascade,
  property_id uuid not null references properties(id) on delete cascade,
  status text not null default 'suggested' check (status in ('suggested', 'shared', 'interested', 'not_interested')),
  added_by uuid references admin_users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (lead_id, property_id)
);

create table if not exists articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text not null check (category in ('Buying', 'Selling', 'Renting', 'Commercial', 'Localities', 'Documents')),
  description text not null default '',
  quick_answer text not null default '',
  key_takeaways text not null default '',
  body text not null default '',
  faqs jsonb not null default '[]'::jsonb,
  related_localities text[] not null default '{}',
  cta text not null default 'general' check (cta in ('buy', 'rent', 'sell', 'commercial', 'general')),
  seo_title text,
  seo_description text,
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_by uuid references admin_users(id) on delete set null,
  updated_by uuid references admin_users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists articles_public_idx on articles (status, published_at desc);

create table if not exists testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  context text,
  quote text not null,
  consent_confirmed boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists team_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null,
  bio text,
  photo_url text,
  status text not null default 'draft' check (status in ('draft', 'published')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
