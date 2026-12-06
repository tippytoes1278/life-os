# Life OS

A personal productivity web app — PWA (works on mobile + desktop)

## Stack

- **Frontend:** React (Vite)
- **Backend:** Node.js + Express (runs as a Vercel function via frontend/api/index.js; `npm run dev` in backend/ for local)
- **Database:** Supabase
- **Styling:** Tailwind CSS

## Phase 1 — Local State ✅ COMPLETE

1. ✅ Daily Check-in (mood, energy, wins of the day)
2. ✅ Habit Tracker (daily habits with streak tracking)
3. ✅ Fitness Log (workout sessions, body weight)
4. ✅ Weekly Review (auto-summary of the week)

All modules use localStorage. Bottom nav wires all four together.

## Phase 2 — Integrations

1. ✅ Supabase — real persistence, all 4 tables live
2. Cloudinary — photo uploads (fitness progress photos)
3. ✅ Claude API — AI-generated weekly review via POST /api/review/generate
4. ✅ Twilio — WhatsApp delivery of weekly review

## Hosting

- Vercel (frontend + /api function), project root `frontend/`. Railway retired Dec 2026.
- Secrets live in Vercel env vars: ANTHROPIC_API_KEY, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_URL, TWILIO_*, USER_WHATSAPP_NUMBER
- Daily cron hits /api/health to keep Supabase from pausing
- All "today" logic uses IST: backend/src/lib/time.js, frontend/src/lib/date.js

## Rules

- Mobile-first design
- Keep components under 150 lines
- One feature at a time, don't build everything at once
- Always ask before installing new dependencies
