# Cyber Raksha — Cyber Safety & Digital Fraud Awareness App

A mobile-first Progressive Web App (PWA) built for a college community project to educate **students** and **senior citizens** in India about common online scams and safe digital practices.

## Features
- **Student / Senior Mode**: Persistent toggle in `localStorage`. Senior mode increases font size, touch targets, and contrast, and prioritizes KYC, OTP, Digital Arrest, and Lottery scams. Student mode prioritizes fake jobs/internships, UPI, loan apps, and phishing.
- **Home**: Cyber Safety Score (0–100) with breakdown, 1930 / `cybercrime.gov.in` emergency box, mode-tailored safety tips, expandable Scam Library (9 categories), and a **Community (Coming Soon)** card.
- **Practice (Scam Simulator)**: 20 realistic SMS, WhatsApp, Email, and Call scenarios (including genuine ones). Users pick **Scam** or **Safe** and see highlighted red flags and explanations.
- **Check (Scam Analyzer)**: 100% on-device analyzer using shared regex/keyword rules. Shows Risk Level (`Low`, `Medium`, `High`), matched category, highlighted red flags, recommended actions, and a clear disclaimer that Low does not guarantee safety.
- **Offline & Installable PWA**: Powered by `vite-plugin-pwa` with precaching and web app manifest.

## Tech Stack
- React 19 + TypeScript + Vite
- Tailwind CSS v4 (`@tailwindcss/vite`)
- React Router (`react-router-dom`)
- `lucide-react` icons
- `vite-plugin-pwa`

## Architecture
```
src/
├── data/
│   ├── scams.json          # Single scam taxonomy & weighted detection rules (9 categories)
│   ├── scenarios.json      # 20 Practice scenarios (scam + genuine)
│   └── safetyTips.json     # Mode-specific quick safety tips
├── services/
│   ├── scamAnalyzer.ts     # On-device rule engine (modular for future backend)
│   └── storage.ts          # localStorage persistence & Cyber Safety Score formula
├── context/
│   └── AppContext.tsx      # Global state for mode, progress, and score
├── components/
│   └── Layout.tsx          # Mobile-first shell, mode toggle, bottom navigation
└── pages/
    ├── HomePage.tsx        # Score, emergency box, tips, scam library, Community card
    ├── PracticePage.tsx    # 20-scenario simulator
    └── CheckPage.tsx       # On-device message & link analyzer
```

## Cyber Safety Score Formula (0–100)
Defined in `src/services/storage.ts`:
- **Practice Accuracy (up to 50 pts)**: `(correctAnswers / totalAnswered) * 50`
- **Categories Learned (up to 35 pts)**: `(learnedCategories / 9) * 35`
- **Scam Checker Usage (up to 15 pts)**: `min(checkerUsageCount, 3) * 5`

## Local Setup
```bash
npm install
npm run dev
```

## Production Build
```bash
npm run build
npm run preview
```

## Deploy to Vercel
1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Go to [vercel.com](https://vercel.com) and click **Add New Project**.
3. Import your repository. Vercel auto-detects **Vite** (`npm run build`, output directory `dist`).
4. Click **Deploy**.
   - Alternatively, using Vercel CLI: `npm i -g vercel && vercel --prod`.
