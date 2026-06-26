-- ═══════════════════════════════════════════════════════════
--  YEDDA DOT COLLECTOR — Supabase Schema
--  Run this in: Supabase Dashboard → SQL Editor → New query
-- ═══════════════════════════════════════════════════════════

create table if not exists dots (
  id          text        primary key,
  date        date        not null,
  emp_id      text        not null,
  emp_nick    text        not null,
  emp_full    text        not null,
  pos         text        not null,
  team        text        not null,
  rater       text        not null,
  attribute   text        not null default 'Overall',
  score       integer     not null check (score between -2 and 2),
  evidence    text        not null default '',
  context     text                 default '',
  is_fact     boolean              default true,
  month       text        not null,
  ts          bigint      not null,
  created_at  timestamptz          default now()
);

-- Indexes for the most common queries
create index if not exists dots_month_idx  on dots (month);
create index if not exists dots_emp_id_idx on dots (emp_id);
create index if not exists dots_rater_idx  on dots (rater);
create index if not exists dots_ts_idx     on dots (ts);

-- Row Level Security (internal tool: anyone with anon key can read/insert)
-- Engineers can tighten this when real SSO is added.
alter table dots enable row level security;

create policy "public_read"   on dots for select using (true);
create policy "public_insert" on dots for insert with check (true);

-- Enable Realtime so the leaderboard updates live across all devices
alter publication supabase_realtime add table dots;
