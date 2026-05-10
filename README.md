# AUR Legislative Tracker

> Public dashboard tracking Aurora Innovation (AUR) autonomous trucking legislation, fleet growth, and stock — built for the Reddit investing community.

**Live:** https://aur-tracker.vercel.app

---

## What it tracks

| Signal | Source | Update frequency |
|---|---|---|
| AUR stock price + change | Yahoo Finance | Every 60s |
| Fleet size (USDOT 3441156) | FMCSA Query Central | Daily 8am UTC |
| Legislative milestones | Manual + Congress.gov | Real-time |
| Bill status (H.R. 4661, H.R. 7390) | Congress.gov API | Every 6h |
| AV language in bills | Claude AI bill scanner | On bill update |
| News (FreightWaves, TechCrunch, etc.) | RSS + Claude scoring | Every 6h |

---

## Pages

- **Home** — Stock hero, fleet counter (109 trucks → 200 goal), top milestones, featured news, community notes
- **Legislation** — Full timeline + bill status cards with AI analysis
- **People** — Key stakeholders with bull/bear/neutral stance filter
- **News** — 50 most recent AI-scored articles
- **Admin** — Password-gated milestone overrides, manual news entry, audit log

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite + Tailwind CSS |
| Routing | React Router v6 |
| Database | Supabase (Postgres + RLS) |
| Backend pipelines | Supabase Edge Functions (Deno/TypeScript) |
| Scheduling | pg_cron |
| AI | Anthropic Claude (`claude-sonnet-4-20250514`) |
| Hosting | Vercel |
| Stock proxy | Vercel serverless (CORS bypass for Yahoo Finance) |

---

## Edge Functions

| Function | Schedule | Purpose |
|---|---|---|
| `congress-tracker` | `0 */6 * * *` | Polls Congress.gov for bill updates |
| `av-language-scanner` | Triggered by congress-tracker | Claude reads bill text for AV provisions |
| `news-aggregator` | `0 */6 * * *` | Fetches RSS feeds, scores with Claude 1–10 |
| `fmcsa-tracker` | `0 8 * * *` | Daily fleet snapshot for USDOT 3441156 |

---

## Local Development

```bash
cp .env.example .env
# fill in .env values

npm install
npm run dev
# http://localhost:3000
```

### Environment Variables

```env
VITE_SUPABASE_URL=          # Supabase project URL
VITE_SUPABASE_ANON_KEY=     # Supabase anon key (public)
SUPABASE_SERVICE_ROLE_KEY=  # Service role key (edge functions only — never expose)
CONGRESS_API_KEY=           # Free at api.congress.gov
ANTHROPIC_API_KEY=          # Anthropic console
FMCSA_API_KEY=              # FMCSA Query Central
VITE_ADMIN_PASSWORD=        # Admin panel gate
VITE_APP_TITLE=AUR Legislative Tracker
```

---

## Database Schema

| Table | Description |
|---|---|
| `milestones` | Legislative timeline events with status + category |
| `bills` | H.R. 4661 + H.R. 7390 with AI-generated summaries |
| `people` | Key stakeholders (Congress, Aurora execs, analysts) |
| `news_items` | AI-scored articles with tags + relevance score |
| `community_notes` | Upvotable anonymous notes |
| `fleet_snapshots` | Daily FMCSA truck count history |
| `admin_logs` | Full audit trail for all pipeline runs |

Public read access on all tables. Writes require service role (edge functions) or admin password.

---

## Deployment

```bash
npx vercel --prod
# Set all VITE_* vars in Vercel dashboard → Settings → Environment Variables
```

---

*Not financial advice. Data may be delayed. AV legislation status subject to change.*
