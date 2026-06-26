import { useState } from 'react'
import { isConfigured } from '../lib/supabase.js'

const SCHEMA_SQL = `-- Run in: Supabase Dashboard → SQL Editor → New query

create table if not exists dots (
  id         text        primary key,
  date       date        not null,
  emp_id     text        not null,
  emp_nick   text        not null,
  emp_full   text        not null,
  pos        text        not null,
  team       text        not null,
  rater      text        not null,
  attribute  text        not null default 'Overall',
  score      integer     not null check (score between -2 and 2),
  evidence   text        not null default '',
  context    text                 default '',
  is_fact    boolean              default true,
  month      text        not null,
  ts         bigint      not null,
  created_at timestamptz          default now()
);

alter table dots enable row level security;
create policy "public_read"   on dots for select using (true);
create policy "public_insert" on dots for insert with check (true);
alter publication supabase_realtime add table dots;`.trim()

export default function Setup() {
  const [copied, setCopied] = useState(false)

  const copy = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true); setTimeout(() => setCopied(false), 2500)
    })
  }

  return (
    <div className="screen">
      <div className="screenhead">
        <h1>Setup Guide</h1>
        <p className="lede">Follow these steps once. After that, every dot is stored in a shared database that your whole team can access from any device.</p>
      </div>

      <div className={'sheetstatus ' + (isConfigured ? 'ok' : 'warn')}>
        <span className="ssicon">{isConfigured ? '✓' : '!'}</span>
        <div>
          <div className="sshead">{isConfigured ? 'Database connected' : 'Not connected yet'}</div>
          <div className="sssub">{isConfigured
            ? 'Supabase is live. Dots are saved to the shared database in real time.'
            : 'Complete the steps below, then add the two environment variables to Vercel.'
          }</div>
        </div>
      </div>

      <div className="setupsteps">

        <div className="step">
          <div className="stepnum">1</div>
          <div className="stepcontent">
            <div className="steptitle">Create a Supabase project</div>
            <div className="stepbody">
              Go to <b>supabase.com</b> → sign in with Google → click <b>New project</b>.<br />
              Name it "yedda-dots", choose any region, set a database password (save it somewhere), click <b>Create new project</b>.<br />
              Wait ~2 minutes for it to finish.
            </div>
          </div>
        </div>

        <div className="step">
          <div className="stepnum">2</div>
          <div className="stepcontent">
            <div className="steptitle">Run the database schema</div>
            <div className="stepbody">
              In your new Supabase project: go to <b>SQL Editor → New query</b>.<br />
              Paste the code below and click <b>Run</b>. This creates the dots table.
            </div>
            <div className="codebox">
              <pre>{SCHEMA_SQL}</pre>
              <button className="btn primary sm copybtn" onClick={() => copy(SCHEMA_SQL)}>
                {copied ? 'Copied ✓' : 'Copy SQL'}
              </button>
            </div>
          </div>
        </div>

        <div className="step">
          <div className="stepnum">3</div>
          <div className="stepcontent">
            <div className="steptitle">Get your API keys</div>
            <div className="stepbody">
              In Supabase: go to <b>Project Settings → API</b>.<br />
              Copy two values:<br />
              • <b>Project URL</b> (looks like <code>https://abc123.supabase.co</code>)<br />
              • <b>anon / public key</b> (long string starting with <code>eyJ</code>)
            </div>
          </div>
        </div>

        <div className="step">
          <div className="stepnum">4</div>
          <div className="stepcontent">
            <div className="steptitle">Add the keys to Vercel</div>
            <div className="stepbody">
              In your Vercel project: go to <b>Settings → Environment Variables</b>. Add:<br />
              • <code>VITE_SUPABASE_URL</code> = your Project URL<br />
              • <code>VITE_SUPABASE_ANON_KEY</code> = your anon key<br />
              Then go to <b>Deployments → Redeploy</b> so the new variables take effect.
            </div>
          </div>
        </div>

        <div className="step">
          <div className="stepnum">5</div>
          <div className="stepcontent">
            <div className="steptitle">View dots in Supabase (for non-tech tracking)</div>
            <div className="stepbody">
              Go to your Supabase project → <b>Table Editor → dots</b>.<br />
              Every submitted dot appears here as a row. You can filter, sort, and export to CSV.<br />
              Share the Supabase project with Danielle or anyone who needs to see the data — they just need a Supabase account invite.
            </div>
          </div>
        </div>

      </div>

      <div className="setupnote">
        Supabase free tier handles up to 50,000 rows and 2 GB storage — more than enough for Yedda. The Table Editor is the non-tech-friendly view; real-time updates mean the leaderboard on this app also stays live across all devices automatically.
      </div>
    </div>
  )
}
