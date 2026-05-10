-- AUR Legislative Tracker: Initial Schema
-- Migration 001

-- ─── milestones ────────────────────────────────────────────────────────────
create table if not exists milestones (
  id            uuid primary key default gen_random_uuid(),
  title         text not null,
  description   text,
  status        text not null default 'pending'
                  check (status in ('pending','active','complete','warning','critical')),
  target_date   text,
  completed_date date,
  auto_trigger  text,
  sort_order    int not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ─── bills ─────────────────────────────────────────────────────────────────
create table if not exists bills (
  id                      uuid primary key default gen_random_uuid(),
  name                    text not null,
  bill_number             text not null,
  congress_id             text,
  status                  text,
  last_action             text,
  last_action_date        date,
  av_language_found       boolean default false,
  av_language_summary     text,
  av_language_confidence  text check (av_language_confidence in ('high','medium','low')),
  av_relevant_sections    text[] default '{}',
  congress_url            text,
  last_checked            timestamptz,
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now()
);

-- ─── people ────────────────────────────────────────────────────────────────
create table if not exists people (
  id               uuid primary key default gen_random_uuid(),
  name             text not null,
  role             text,
  organization     text,
  stance           text default 'neutral'
                     check (stance in ('bull','bear','neutral')),
  twitter_handle   text,
  notes            text,
  avatar_initials  text,
  sort_order       int not null default 0
);

-- ─── news_items ────────────────────────────────────────────────────────────
create table if not exists news_items (
  id                  uuid primary key default gen_random_uuid(),
  headline            text not null,
  source              text,
  url                 text unique,
  summary             text,
  published_at        timestamptz,
  tags                text[] default '{}',
  is_featured         boolean default false,
  ai_relevance_score  int check (ai_relevance_score between 1 and 10),
  created_at          timestamptz not null default now()
);

-- ─── community_notes ───────────────────────────────────────────────────────
create table if not exists community_notes (
  id         uuid primary key default gen_random_uuid(),
  content    text not null,
  author     text default 'Anonymous',
  upvotes    int not null default 0,
  is_pinned  boolean default false,
  created_at timestamptz not null default now()
);

-- ─── admin_logs ────────────────────────────────────────────────────────────
create table if not exists admin_logs (
  id           uuid primary key default gen_random_uuid(),
  action       text not null,
  entity_type  text,
  entity_id    uuid,
  details      jsonb default '{}',
  triggered_by text default 'system',
  created_at   timestamptz not null default now()
);

-- ─── updated_at trigger ────────────────────────────────────────────────────
create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger milestones_updated_at before update on milestones
  for each row execute function update_updated_at();

create trigger bills_updated_at before update on bills
  for each row execute function update_updated_at();

-- ─── Row Level Security ────────────────────────────────────────────────────
alter table milestones      enable row level security;
alter table bills           enable row level security;
alter table people          enable row level security;
alter table news_items      enable row level security;
alter table community_notes enable row level security;
alter table admin_logs      enable row level security;

-- Public read on all tables
create policy "public read milestones"      on milestones      for select using (true);
create policy "public read bills"           on bills           for select using (true);
create policy "public read people"          on people          for select using (true);
create policy "public read news_items"      on news_items      for select using (true);
create policy "public read community_notes" on community_notes for select using (true);
create policy "public read admin_logs"      on admin_logs      for select using (true);

-- Public upvote on community_notes
create policy "public upvote notes" on community_notes
  for update using (true) with check (true);

-- Service role full access (bypasses RLS automatically for service_role)

-- ─── Seed: Milestones ──────────────────────────────────────────────────────
insert into milestones (title, description, status, target_date, sort_order) values
  ('AUR Q1 2026 Earnings Call',
   'Aurora Innovation reports Q1 2026 earnings. Key metrics: truck count, miles driven, revenue per mile, path to commercialization update.',
   'active', 'May 6, 2026', 1),

  ('House T&I Committee Markup',
   'House Transportation & Infrastructure Committee marks up the highway reauthorization bill. AV provisions expected to be debated. Previously scheduled April 29 — delayed.',
   'active', 'May 2026 (delayed from April 29)', 2),

  ('AV Language Confirmed in House Bill',
   'Congressional bill text published and analyzed. Looking for federal AV preemption, FMCSA directives, CDL exemption language, and Aurora-favorable provisions.',
   'pending', null, 3),

  ('Senate EPW Committee Markup',
   'Senate Environment & Public Works Committee markup of companion highway bill. Key vote for AV-friendly federal framework.',
   'pending', 'Summer 2026', 4),

  ('House/Senate Conference Committee',
   'Both chambers reconcile differences in highway bill. Final AV language negotiated here.',
   'pending', 'Aug–Sept 2026', 5),

  ('IIJA Expires — Hard Deadline',
   'Infrastructure Investment and Jobs Act expires Sept 30, 2026. Congress must pass new highway bill or extension. Creates urgency.',
   'warning', 'Sept 30, 2026', 6),

  ('Highway Bill Signed Into Law',
   'President signs new highway reauthorization. If AV language survives, Aurora gets federal preemption framework removing state patchwork barriers.',
   'pending', 'Late 2026 / Q1 2027', 7),

  ('NHTSA/FMCSA Regulatory Updates',
   'Post-legislation, NHTSA and FMCSA issue final rules implementing AV provisions. Defines operational requirements for driverless commercial vehicles.',
   'pending', '2027', 8),

  ('Aurora 200+ Truck Fleet Target',
   'Aurora''s stated goal to scale to 200+ commercial trucks by end of 2026. Current ~20 trucks on the Dallas-Houston corridor.',
   'active', 'End of 2026', 9),

  ('Aurora/Hirschbach 500 Truck MOU Final',
   'Convert Memorandum of Understanding with Hirschbach Motor Lines into binding commercial agreement for 500-truck deployment.',
   'pending', 'End of 2026', 10);

-- ─── Seed: Bills ───────────────────────────────────────────────────────────
insert into bills (name, bill_number, congress_id, status, last_action, last_action_date, congress_url) values
  ('AMERICA DRIVES Act',
   'H.R. 4661',
   '119/hr/4661',
   'Introduced',
   'Referred to the House Committee on Transportation and Infrastructure',
   '2025-07-15',
   'https://www.congress.gov/bill/119th-congress/house-bill/4661'),

  ('SELF DRIVE Act of 2026',
   'H.R. 7390',
   '119/hr/7390',
   'In Committee',
   'Referred to the Subcommittee on Highways and Transit',
   '2026-02-10',
   'https://www.congress.gov/bill/119th-congress/house-bill/7390');

-- ─── Seed: People ──────────────────────────────────────────────────────────
insert into people (name, role, organization, stance, twitter_handle, notes, avatar_initials, sort_order) values
  ('Sam Graves',
   'Chair, House T&I Committee',
   'U.S. House of Representatives (R-MO)',
   'neutral',
   'SamGraves',
   'Controls markup schedule. Has not explicitly backed AV provisions but key to getting highway bill to floor.',
   'SG', 1),

  ('Shelley Moore Capito',
   'Chair, Senate EPW Committee',
   'U.S. Senate (R-WV)',
   'neutral',
   'SenCapito',
   'Leads Senate-side highway bill. Coal-country background — watching for truck-driver job concerns.',
   'SC', 2),

  ('Vince Fong',
   'Sponsor, AMERICA DRIVES Act',
   'U.S. House of Representatives (R-CA)',
   'bull',
   'RepVinceFong',
   'Primary author of H.R. 4661. Represents Central Valley freight corridor. Strong AV advocate.',
   'VF', 3),

  ('Sean Duffy',
   'Secretary of Transportation',
   'U.S. Department of Transportation',
   'bull',
   null,
   'Trump DOT pick. Has signaled support for AV deregulation and reducing federal barriers to autonomous trucking.',
   'SD', 4),

  ('Jeff Farrah',
   'CEO',
   'Autonomous Vehicle Industry Association (AVIA)',
   'bull',
   null,
   'Industry lobbying voice. AVIA represents Aurora, Waymo, and others. Pushing hard for federal preemption framework.',
   'JF', 5),

  ('Todd Spencer',
   'President',
   'Owner-Operator Independent Drivers Association (OOIDA)',
   'bear',
   null,
   'Represents 150,000+ truckers. Opposes CDL exemptions and federal preemption. Major opponent of AV-friendly bill language.',
   'TS', 6),

  ('Chris Urmson',
   'CEO & Co-founder',
   'Aurora Innovation',
   'bull',
   'curmson',
   'Former Google self-driving car lead. Needs highway bill to remove state-by-state regulatory patchwork blocking national scale-up.',
   'CU', 7),

  ('Richard Stocking',
   'CEO',
   'Hirschbach Motor Lines',
   'bull',
   null,
   'Signed 500-truck MOU with Aurora. Has publicly vouched for Aurora''s tech reliability and commercial viability.',
   'RS', 8);

-- ─── Seed: Community Notes ─────────────────────────────────────────────────
insert into community_notes (content, author, upvotes, is_pinned) values
  ('This tracker is updated every 6 hours via automated pipelines pulling Congress.gov and news feeds. Bill text is analyzed by Claude AI for AV-specific language. Nothing here is financial advice.',
   'Mod', 42, true),

  ('Key thesis: Aurora needs federal preemption to scale beyond the TX corridor without fighting 50 state regulators. The highway bill is the vehicle (pun intended). IIJA expiry Sept 30 is the hard deadline that forces Congress''s hand.',
   'u/AURlonghold', 31, true),

  ('Watch the H.R. 7390 sponsors — Latta (R) + Dingell (D) bipartisan support is the signal this has legs. When was the last time a tech bill had that?',
   'u/FreightWatcher', 18, false);
