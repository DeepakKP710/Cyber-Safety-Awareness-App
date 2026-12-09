# Cyber Raksha — Cyber Safety & Digital Fraud Awareness App

A mobile-first Progressive Web App (PWA) built for a college community project to educate **students** and **senior citizens** in India about common online scams and safe digital practices.

Works **100% offline and without login** (guest mode). Signing in adds optional cloud progress sync and community scam reporting powered by **Supabase (Auth + Postgres)**.

## Features
- **Student / Senior Mode**: Persistent toggle in `localStorage` (and synced to `profiles.preferred_mode` when signed in). Senior mode increases font size, touch targets, and contrast, and prioritizes KYC, OTP, Digital Arrest, and Lottery scams. Student mode prioritizes fake jobs/internships, UPI, loan apps, and phishing.
- **Home**: Cyber Safety Score (0–100) with breakdown, `1930` / `cybercrime.gov.in` emergency box, mode-tailored safety tips, expandable Scam Library (9 categories), and **Community Alerts** (scam reporting form, approved reports feed, and 30-day trending categories).
- **Practice (Scam Simulator)**: 20 realistic SMS, WhatsApp, Email, and Call scenarios (including genuine ones). Users pick **Scam** or **Safe** and see highlighted red flags and explanations.
- **Check (Scam Analyzer)**: 100% on-device analyzer using shared regex/keyword rules. Pasted messages are never uploaded. Shows Risk Level (`Low`, `Medium`, `High`), matched category, highlighted red flags, recommended actions, and a disclaimer that Low does not guarantee safety.
- **Profile & Sync (`/profile`)**: Email/password sign up, log in, log out, display name editing, and cloud sync status.
- **Offline & Installable PWA**: Powered by `vite-plugin-pwa` with precaching and web app manifest.

## Tech Stack
- React 19 + TypeScript + Vite
- Tailwind CSS v4 (`@tailwindcss/vite`)
- React Router (`react-router-dom`)
- `@supabase/supabase-js` (optional cloud sync & community)
- `lucide-react` icons
- `vite-plugin-pwa`

## Architecture
```
src/
├── data/
│   ├── scams.json          # Single scam taxonomy & weighted detection rules (9 categories)
│   ├── scenarios.json      # 20 Practice scenarios (scam + genuine)
│   └── safetyTips.json     # Mode-specific quick safety tips
├── lib/
│   └── supabase.ts         # Supabase client (falls back cleanly to guest mode if env missing)
├── services/
│   ├── scamAnalyzer.ts     # On-device rule engine
│   ├── storage.ts          # localStorage persistence, merge helper, & Cyber Safety Score formula
│   ├── sync.ts             # Supabase cloud progress fetch/upsert
│   └── community.ts        # Approved scam reports, trending 30d calculation, report submission
├── context/
│   ├── AuthContext.tsx     # Supabase Auth session & profile management
│   └── AppContext.tsx      # Local-first progress state + login merge + offline retry sync
├── components/
│   ├── Layout.tsx          # Mobile-first shell, mode toggle, profile link, bottom navigation
│   └── CommunitySection.tsx# Scam report form, 30-day trends, and approved reports list
└── pages/
    ├── HomePage.tsx        # Score, emergency box, tips, scam library, Community
    ├── PracticePage.tsx    # 20-scenario simulator
    ├── CheckPage.tsx       # On-device message & link analyzer
    └── ProfilePage.tsx     # Sign up, login, profile editor, logout
supabase/
└── schema.sql              # Tables, RLS policies, signup trigger, and approved_scam_reports view
```

## Cyber Safety Score Formula (0–100)
Defined in `src/services/storage.ts`:
- **Practice Accuracy (up to 50 pts)**: `(correctAnswers / totalAnswered) * 50`
- **Categories Learned (up to 35 pts)**: `(learnedCategories / 9) * 35`
- **Scam Checker Usage (up to 15 pts)**: `min(checkerUsageCount, 3) * 5`

## Sync Behavior
- **Guest / Offline**: All progress is stored locally in `localStorage`.
- **On Login**: Local and cloud progress are merged without data loss (union of learned categories, union of practice answers keeping correct ones, higher checker count) and saved back to Supabase.
- **Offline Edits**: Changes save locally immediately and queue for retry when the browser fires the `online` event.
- **On Logout**: Local progress is cleared from the device while cloud progress remains preserved in Supabase.

## Local & Supabase Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and fill in your Supabase Project URL and Publishable/Anon key (never use `service_role`):
   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-publishable-or-anon-key
   ```
   *(If omitted, the app runs cleanly in guest mode.)*
3. In your **Supabase Dashboard → SQL Editor**, paste and run [`supabase/schema.sql`](supabase/schema.sql).
4. In **Supabase Dashboard → Authentication → URL Configuration**:
   - Set **Site URL** to your production Vercel URL (e.g. `https://your-app.vercel.app`) or `http://localhost:5173` during local dev.
   - Add Redirect URLs: `http://localhost:5173/**` and `https://your-app.vercel.app/**`.
5. Run locally:
   ```bash
   npm run dev
   ```

## Production Build & Vercel Deployment
1. `vercel.json` is included so direct refreshes on `/practice`, `/check`, or `/profile` rewrite to `index.html`.
2. Push your branch/repo to GitHub and import into [vercel.com](https://vercel.com).
3. In Vercel **Project Settings → Environment Variables**, add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Vercel auto-detects Vite (`npm run build`, output directory `dist`). Deploy!
