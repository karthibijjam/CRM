-- Strata OS Multi-Business CRM — Initial Postgres Schema & Seed Data
-- Run this in the Supabase SQL Editor for project: twxtkolgkdrcvjltagqd

-- 1. Operating Businesses / Startups
create table if not exists public.businesses (
  id text primary key,
  name text not null,
  short_name text not null,
  sector text not null,
  tagline text not null default '',
  status text not null default 'Active',
  accent_color text not null default 'indigo',
  badge_class text not null default 'bg-indigo-50 text-indigo-700 border-indigo-200',
  dot_class text not null default 'bg-indigo-500',
  headcount integer not null default 1,
  monthly_revenue numeric(12,2) not null default 0,
  monthly_expense numeric(12,2) not null default 0,
  gross_margin_pct numeric(5,2) not null default 0,
  active_leads integer not null default 0,
  payments_collected_mtd numeric(12,2) not null default 0,
  context_labels jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- 2. RBAC Role Definitions
create table if not exists public.roles (
  id text primary key,
  title text not null,
  level text not null,
  scope text not null,
  allowed_modules jsonb not null default '[]'::jsonb,
  can_view_financials boolean not null default false,
  can_delegate_tasks boolean not null default false,
  can_switch_all_businesses boolean not null default false,
  created_at timestamptz not null default now()
);

-- 3. Team Members & Multi-Level Hierarchy
create table if not exists public.team_members (
  id text primary key,
  name text not null,
  email text not null unique,
  role_title text not null,
  role_id text not null references public.roles(id),
  business_id text not null references public.businesses(id),
  reports_to text null,
  level integer not null default 3,
  active_tasks integer not null default 0,
  status text not null default 'Active',
  created_at timestamptz not null default now()
);

create index if not exists idx_team_members_business on public.team_members(business_id);
create index if not exists idx_team_members_role on public.team_members(role_id);

-- 4. Tasks (My Day & Team Delegation)
create table if not exists public.tasks (
  id text primary key,
  title text not null,
  business_id text not null references public.businesses(id),
  module text not null default 'my_day',
  assignee text not null,
  assignee_role text not null default 'Team Lead',
  due_time text not null default '03:00 PM',
  priority text not null default 'P1',
  status text not null default 'Scheduled',
  delegated_by_founder boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_tasks_business on public.tasks(business_id);

-- 5. Leads & Pipeline
create table if not exists public.leads (
  id text primary key,
  name text not null,
  company text not null,
  business_id text not null references public.businesses(id),
  stage text not null default 'New',
  value numeric(12,2) not null default 0,
  source text not null default 'Inbound',
  owner text not null,
  score integer not null default 50,
  last_touch text not null default 'Today',
  created_at timestamptz not null default now()
);

create index if not exists idx_leads_business on public.leads(business_id);

-- 6. Payments & Collections
create table if not exists public.payments (
  id text primary key,
  reference text not null,
  customer text not null,
  business_id text not null references public.businesses(id),
  amount numeric(12,2) not null default 0,
  method text not null default 'Stripe',
  status text not null default 'Pending',
  date text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_payments_business on public.payments(business_id);

-- 7. Content Planning & Marketing Calendar
create table if not exists public.content_items (
  id text primary key,
  title text not null,
  business_id text not null references public.businesses(id),
  channel text not null,
  format text not null,
  post_date date not null,
  stage text not null default 'Drafting',
  owner text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_content_items_business_date on public.content_items(business_id, post_date);

-- 8. Admin Audit Logs
create table if not exists public.audit_logs (
  id text primary key,
  timestamp text not null,
  actor text not null,
  action text not null,
  target text not null,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security (RLS) on all tables
alter table public.businesses enable row level security;
alter table public.roles enable row level security;
alter table public.team_members enable row level security;
alter table public.tasks enable row level security;
alter table public.leads enable row level security;
alter table public.payments enable row level security;
alter table public.content_items enable row level security;
alter table public.audit_logs enable row level security;

-- Grant Data API access
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to anon, authenticated;

-- Permissive initial policies for immediate app connection
-- (Tighten to TO authenticated with user_id/org checks once Supabase Auth login is enabled)
create policy "Allow full access to businesses" on public.businesses for all to anon, authenticated using (true) with check (true);
create policy "Allow full access to roles" on public.roles for all to anon, authenticated using (true) with check (true);
create policy "Allow full access to team_members" on public.team_members for all to anon, authenticated using (true) with check (true);
create policy "Allow full access to tasks" on public.tasks for all to anon, authenticated using (true) with check (true);
create policy "Allow full access to leads" on public.leads for all to anon, authenticated using (true) with check (true);
create policy "Allow full access to payments" on public.payments for all to anon, authenticated using (true) with check (true);
create policy "Allow full access to content_items" on public.content_items for all to anon, authenticated using (true) with check (true);
create policy "Allow full access to audit_logs" on public.audit_logs for all to anon, authenticated using (true) with check (true);

-- Seed Initial Businesses
insert into public.businesses (id, name, short_name, sector, tagline, status, accent_color, badge_class, dot_class, headcount, monthly_revenue, monthly_expense, gross_margin_pct, active_leads, payments_collected_mtd, context_labels)
values
  ('all', 'All Businesses (Group)', 'Group Portfolio', 'Portfolio', 'Consolidated Founder Command across 4 Operating Companies', 'Active', 'slate', 'bg-slate-900 text-white border-slate-800', 'bg-slate-900', 68, 486500, 318200, 64.2, 142, 441800, '{"leadEntity":"Cross-Portfolio Leads","productEntity":"SKUs & SaaS Modules","gtmFocus":"Multi-Market Expansion","marketingChannel":"Omnichannel Attribution","revenueMetric":"Consolidated Revenue"}'::jsonb),
  ('aurelia', 'Aurelia Botanics', 'Aurelia', 'FMCG', 'D2C & Modern Trade Botanical Personal Care', 'Active', 'emerald', 'bg-emerald-50 text-emerald-700 border-emerald-200', 'bg-emerald-500', 24, 194000, 129500, 58.4, 46, 178400, '{"leadEntity":"Retail Distributors & Modern Trade","productEntity":"Formulations, SKUs & Batch Specs","gtmFocus":"Tier-1 Retail & Quick-Commerce Rollout","marketingChannel":"Meta Ads, Amazon DSP & Trade Spend","revenueMetric":"Gross Merchandise & Wholesale"}'::jsonb),
  ('kinetix', 'Kinetix AI', 'Kinetix AI', 'B2B SaaS', 'Enterprise Workflow & Revenue Intelligence', 'Active', 'indigo', 'bg-indigo-50 text-indigo-700 border-indigo-200', 'bg-indigo-500', 19, 148000, 86400, 83.5, 38, 139500, '{"leadEntity":"Enterprise & Mid-Market Accounts","productEntity":"AI Modules, Seats & API Quotas","gtmFocus":"Outbound ABM & Solution Partner Co-Sell","marketingChannel":"LinkedIn ABM, Search & Webinars","revenueMetric":"Net New ARR & Expansion"}'::jsonb),
  ('pulseflow', 'PulseFlow Cloud', 'PulseFlow', 'DevTools', 'High-Throughput Event Streaming & Edge APIs', 'Active', 'sky', 'bg-sky-50 text-sky-700 border-sky-200', 'bg-sky-500', 12, 82500, 51300, 79.1, 34, 74900, '{"leadEntity":"Developer Orgs & Usage Upgrades","productEntity":"SDKs, Edge Endpoints & SLA Tiers","gtmFocus":"PLG Self-Serve & DevRel Community","marketingChannel":"GitHub Sponsors, Docs SEO & Dev Ads","revenueMetric":"Usage-Based MRR"}'::jsonb),
  ('verdant', 'Verdant Foods', 'Verdant', 'FMCG', 'Cold-Chain Functional Beverages & Pantry', 'Active', 'amber', 'bg-amber-50 text-amber-800 border-amber-200', 'bg-amber-500', 13, 62000, 51000, 41.8, 24, 49000, '{"leadEntity":"HoReCa Chains & Regional Grocers","productEntity":"Cold-Chain SKUs, Shelf Life & MOQ","gtmFocus":"Regional Hub & Cold-Chain Distribution","marketingChannel":"Trade Expos, Geo-Ads & Sampling","revenueMetric":"Net Wholesale & Case Volume"}'::jsonb)
on conflict (id) do nothing;

-- Seed Roles
insert into public.roles (id, title, level, scope, allowed_modules, can_view_financials, can_delegate_tasks, can_switch_all_businesses)
values
  ('founder', 'Founder & Group CEO', 'L1 · Group Executive', 'Full control across all 4 businesses, P&L, Payments & RBAC', '["overview","my_day","product_research","product_vault","gtm","leads","content_planning","marketing_calendar","payments","pnl","team_hierarchy","admin"]'::jsonb, true, true, true),
  ('bu_head', 'Business Unit Head (GM)', 'L2 · Company Leadership', 'Full operational & P&L access for assigned business unit', '["overview","my_day","product_research","product_vault","gtm","leads","content_planning","marketing_calendar","payments","pnl","team_hierarchy"]'::jsonb, true, true, false),
  ('growth_lead', 'Growth & Marketing Lead', 'L3 · Functional Lead', 'Leads, GTM & Content Planning (P&L masked)', '["overview","my_day","gtm","leads","content_planning","marketing_calendar"]'::jsonb, false, true, false),
  ('product_lead', 'Product & R&D Lead', 'L3 · Functional Lead', 'Product Research, Product Data Vault & GTM Launch Readiness', '["overview","my_day","product_research","product_vault","gtm"]'::jsonb, false, true, false),
  ('ops_rep', 'Sales & Ops Specialist', 'L4 · Individual Contributor', 'Daily Tasks & Assigned Leads Pipeline', '["my_day","leads"]'::jsonb, false, false, false)
on conflict (id) do nothing;

-- Seed Team Members
insert into public.team_members (id, name, email, role_title, role_id, business_id, reports_to, level, active_tasks, status)
values
  ('u1', 'Founder (You)', 'founder@strataos.io', 'Founder & Group CEO', 'founder', 'all', null, 1, 6, 'Active'),
  ('u2', 'Meera Nair', 'meera@aureliabotanics.com', 'BU Head · Aurelia Botanics', 'bu_head', 'aurelia', 'u1', 2, 9, 'Active'),
  ('u3', 'Arjun Mehta', 'arjun@kinetix.ai', 'BU Head · Kinetix AI', 'bu_head', 'kinetix', 'u1', 2, 7, 'Active'),
  ('u4', 'Siddharth Roy', 'sid@pulseflow.dev', 'Product & DevRel Lead · PulseFlow', 'product_lead', 'pulseflow', 'u1', 2, 5, 'Active'),
  ('u5', 'Vikram Rao', 'vikram@verdantfoods.com', 'Ops & Cold-Chain Head · Verdant', 'bu_head', 'verdant', 'u1', 2, 8, 'Active'),
  ('u6', 'Riya Kapoor', 'riya@aureliabotanics.com', 'Growth & Performance Lead', 'growth_lead', 'aurelia', 'u2', 3, 11, 'Active'),
  ('u7', 'Kabir Verma', 'kabir@kinetix.ai', 'Enterprise AE', 'ops_rep', 'kinetix', 'u3', 3, 6, 'Active')
on conflict (id) do nothing;

-- Enable Supabase Realtime for two-way live sync
alter publication supabase_realtime add table
  public.businesses,
  public.roles,
  public.team_members,
  public.tasks,
  public.leads,
  public.payments,
  public.content_items,
  public.audit_logs;
