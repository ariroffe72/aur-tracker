# AUR Legislative Tracker

> Public dashboard tracking Aurora Innovation (AUR) autonomous trucking legislation and stock — built for the Reddit investing community.

## Tech Stack

- **Frontend**: React + Vite + Tailwind CSS
- **Database**: Supabase (Postgres) with Row Level Security
- **Hosting**: Vercel
- **Data pipelines**: Supabase Edge Functions (Deno)
- **AI analysis**: Anthropic Claude API (bill text scanner + news scoring)

## Features

- 📊 **Live AUR stock price** — refreshes every 60 seconds via Yahoo Finance
- 🗓️ **Legislative timeline** — 10 milestone cards with live status
- 📋 **Bill status cards** — H.R. 4661 & H.R. 7390 with Congress.gov sync
- 🤖 **AI bill scanner** — Claude analyzes bill text for AV language automatically
- 📰 **News feed** — FreightWaves + Reuters, filtered + scored by Claude AI
- 👥 **Key people** — Bull/bear/neutral stance on AV legislation
- 💬 **Community notes** — Anonymous upvoting (stored in localStorage)
- 🔒 **Admin panel** — Password-protected status overrides + log viewer

## Environment Variables

Copy `.env.example` to `.env` and fill in:

```env
VITE_SUPABASE_URL=          # Supabase project URL
VITE_SUPABASE_ANON_KEY=     # Supabase anon key (public)
SUPABASE_SERVICE_ROLE_KEY=  # Supabase service role key (edge functions only)
CONGRESS_API_KEY=           # congress.gov API key (free at api.congress.gov)
ANTHROPIC_API_KEY=          # Anthropic Claude API key
ADMIN_PASSWORD=             # Admin panel password
VITE_ADMIN_PASSWORD=        # Same value — exposed to frontend for gate check
VITE_APP_TITLE=AUR Legislative Tracker
```

## Local Development

```bash
npm install
npm run dev
# Open http://localhost:3000
```

## Deployment (Vercel)

```bash
npm install -g vercel
vercel --prod
```

Add all env vars in Vercel dashboard under **Settings → Environment Variables**.

## Supabase Edge Functions

Deploy all four pipelines:

```bash
npx supabase login
npx supabase link --project-ref mgtzqoloqtkgefkqoluf

# Set secrets
npx supabase secrets set CONGRESS_API_KEY=your_key
npx supabase secrets set ANTHROPIC_API_KEY=your_key
npx supabase secrets set SUPABASE_SERVICE_ROLE_KEY=your_key

# Deploy functions
npx supabase functions deploy congress-tracker
npx supabase functions deploy av-language-scanner
npx supabase functions deploy news-aggregator
npx supabase functions deploy milestone-updater
```

### Scheduling (Supabase Dashboard → Edge Functions → Schedules)

| Function | Cron | Description |
|---|---|---|
| `congress-tracker` | `0 */6 * * *` | Every 6 hours — polls Congress.gov |
| `news-aggregator`  | `0 */6 * * *` | Every 6 hours — scrapes RSS feeds |

`av-language-scanner` and `milestone-updater` are triggered automatically by `congress-tracker`.

## Database Schema

| Table | Description |
|---|---|
| `milestones` | Legislative timeline cards |
| `bills` | H.R. 4661 + H.R. 7390 status + AI analysis |
| `people` | Key stakeholders with bull/bear/neutral stance |
| `news_items` | AI-scored news articles |
| `community_notes` | Upvotable community commentary |
| `admin_logs` | Audit trail for all pipeline runs |

All tables have **public read** RLS policies. Writes require service role (edge functions) or admin password.

## Admin Panel

Navigate to `/admin` — enter `VITE_ADMIN_PASSWORD`.

Features:
- Override any milestone status
- Manually add news items
- View full admin log feed

## Data Sources

- **Congress.gov API** — bill status, actions, text versions
- **Yahoo Finance** — AUR real-time stock price
- **FreightWaves RSS** — freight industry news
- **Reuters Technology RSS** — broad tech news
- **Claude AI** — bill text analysis + news relevance scoring

---

*Not financial advice. Data may be delayed. AV legislation status subject to change.*
