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
2. ✅ Progress photos: private Supabase storage (Cloudinary retired Jan 2027)
3. ✅ Claude API — AI-generated weekly review via POST /api/review/generate
4. ✅ Twilio — WhatsApp delivery of weekly review

## Hosting

- Vercel (frontend + /api function), project root `frontend/`. Railway retired Dec 2026.
- Secrets live in Vercel env vars: ANTHROPIC_API_KEY, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_URL, TWILIO_*, USER_WHATSAPP_NUMBER
- Crons (UTC): /api/cron/morning 23:30 (≈5am IST: writes the day's story chapter, push + WhatsApp; keeps Supabase awake), /api/cron/evening 15:30 (≈9pm IST shutdown nudge)
- Updates: frontend/src/lib/update.js registers the service worker, looks for a new version and reloads when no dialog is open. Full-screen moments must keep `role="dialog"` so they aren't cut off. public/push-sw.js reloads versions older than this.
- Web push is zero-dependency (backend/src/lib/push.js, empty push → SW fetches /api/story/notification). VAPID keys derive from SUPABASE_SERVICE_ROLE_KEY (override with VAPID_PRIVATE_KEY).

## Access and personal answers

- The repo is public. Never commit personal answers, health details, anyone's plan or keys.
- The personal plan (meals, portions, sessions and their order, lighter weeks, food-point protein, story background) is one private row per person in personal_plan, read by backend/src/lib/plan.js and GET /api/plan. components/PlanGate.jsx loads it before App, so the files in frontend/src/data can read it as they load: never import those files from main.jsx, AccountGate or PlanGate. No row = an empty plan with no food targets. To change someone's meals or training, update the row, not the code.
- Accounts (Jan 2027): email + password (Supabase Auth, signed in by the backend, one httpOnly cookie: lib/session.js). Nobody can sign up alone: the owner makes a one-time link in the You tab. The first account is made from the old passcode (`app_lock`, lib/lock.js) and takes over all earlier logs.
- Every personal table has `user_id uuid default auth.uid()`, row-level security and the `own_rows` policy (migration 021). New tables must copy that, and upserts need `user_id` in `onConflict`.
- backend/src/lib/supabase.js: `supabase` acts as the signed-in person (rows and files are theirs only), so queries need no user filter. `admin` sees everyone: only for accounts, the crons' sign-in and the health check. Anything kept in the server's memory must be keyed by `currentUser().id`.
- Files: private buckets `avatar` and `progress`, one folder per person, added by the wrapper in supabase.js.
- `members`: who may use the app, WhatsApp on/off (one number, the owner's), and pictures_left for Jack (0 for new people, null = no limit, checked in avatar/gemini.js).
- Sign-out wipes localStorage (frontend/src/lib/account.js), so drafts never reach the next person on that phone. The browser never talks to Supabase: it calls /api through `api()`.
- Get-to-know-you questions: modules/get-to-know/questions.js. Answers sit in user_profile and reach the story, weekly review, meal scan and crons through backend/src/lib/profile.js. Edit them from the You tab.

## Setting yourself up (Jan 2027)

- New people are set up by Jack: modules/setup/ (six short screens, then the plan, one yes). Everyone types their own age first. Someone who already had a plan in personal_plan (the owner) keeps the eight questions and is never offered this.
- Server: backend/src/lib/setup/. limits.js holds the fixed rules (calorie floor, pace, healthy weight, under 18, health, allergies) and runs on every draft, chat change and approval, so neither the AI nor the person can get round it. Never loosen it to make a plan fit. foods.js, library.js and moves.js are the only food and exercises a plan may use, and amounts and macros are worked out here, never by the AI.
- jack.js asks Claude for the plan. If the answer breaks a rule twice, the library fills in, so there is always a safe plan.
- Draft first (plan_drafts), live only on approval, old versions in plan_history for undo (migration 023, after 022). Changes from the chat are drafts too: modules/jack/ChangeCard.jsx.
- `plan.setup.noNumbers` (under 18 or a health condition): no calories, macros, weight or body fat on any screen. Check `quiet()` from lib/plan.js when you add a screen that shows one. `plan.setup.hold` is what waits for a doctor or a parent.
- `plan.area` is the person's own third area with three daily steps (area_logs). It takes the place of Business for them: points, Today label, story.
- lib/plan.js is read once at load, so a new plan restarts the app: `restartWith(plan)`.
- Tests: `node test/setup.test.js` and `node test/jack.test.js` in backend/.

## Life OS 2.0 — The Story

- Avatar "Jack" with three tracks (Gym, Business, Lifestyle). Daily process points 0–3 per track: backend/src/lib/story/score.js
- Level = all-time points (never drops). Form = last 14 days weighted (rises and falls). No streaks anywhere — by design.
- One chapter per IST day, written by Claude from yesterday's real data: backend/src/lib/story/narrator.js (the story rules live there; each person's background is personal_plan.story)
- Chapter unlocks if last night's evening check-in was ≤ 21:45 IST, or after today's morning check-in (always a way back in)
- Plan doc: "Life OS 2.0 — Built for Ayush" (Claude Docs). Next sprints: modes (Normal/Sprint/Storm), WhatsApp logging, the Plate + decision journal, CEO dashboard
- All "today" logic uses IST: backend/src/lib/time.js, frontend/src/lib/date.js

## Look and screens: "Body" (Jan 2027)

- Jack's body is the dashboard. Today = `modules/body/Stage.jsx`: a label and tiny chart for each part of him, tap one and the camera flies there and `PartPanel.jsx` opens (mood, muscles, food, habits, moves, lights out). Positions live in `modules/body/parts.js` as fractions of his picture; the numbers come from `modules/body/model.js` (last 7 days, from the logs).
- Train: the chosen exercise's muscle glows (TrainHero). Fuel: Jack fills with colour as protein is logged (FillJack). Food logic shared by both tabs: `modules/diet/useFuel.js`.
- Lots of information, few words, small type: base 13px, labels 11 to 12px, numbers up to 21px (`num`). Inputs stay at 16px so phones don't zoom. Small charts are in `components/Charts.jsx`.
- Jack's picture: `components/Jack.jsx`. Built-in 3D man in `public/jack/` (made from a text description) until there are renders; renders are cut off their plain background by `lib/cutout.js`.
- Tabs: Today, Train, Jack (centre: coach chat + chapter), Fuel, You. Check-ins are one question per screen (modules/daily-checkin/CheckinFlow.jsx); big actions end on components/Celebration.jsx.
- Colours are CSS variables in frontend/src/index.css, so `zinc-*` flips by itself at night (50 = ink, 950 = ground). One accent, `acc` (#FF4A1C, always with `text-ink` on it). `tint` is a raised panel, `card` a well inside one, `deep` the dark fill. Classes: `chunk chunk-acc`, `panel`, `row`, `field`, `tick`, `quiet`.
- His look: StyleCompare.jsx draws realistic and cartoon from the same photos (once per set of photos), POST /api/avatar/style keeps one (avatar_profile.style). The 16 body pictures are on hold: the server can make them, no button does.
- His back and sides: TurnReview.jsx draws them from master.png and the round photos as turn_back/left/right_new.png (left and right are his own). POST /api/avatar/turn copies them to turn_<side>.png once he says yes, and only then GET /api/avatar returns `turn: { back, left, right }` (otherwise null). A new front picture makes them out of date.
- Photos of him: `modules/camera/` (pose cards → live camera with an outline, back camera first; poses and outlines in poses.js). Used by AvatarStudio (day1.jpg, face1-3.jpg and round_back/left/right/flex.jpg in the `avatar` bucket) and pages/Progress.jsx (front, side, back).
- Jack chat: POST /api/story/chat (backend/src/controllers/chatController.js). Nothing is stored on the server; the day's messages stay on the device. Keep its safety rules when editing the prompt.
- Water: water_logs, a plain count with no target. Never set calorie or water targets for him automatically.
- Weigh-in without a check-in: POST /api/checkins/weight updates this morning's check-in, or adds a row with log_type 'weight'.
- Meal portions and swaps: frontend/src/data/mealDetails.js and `swap` on a meal in personal_plan. Build-then-cut map: lib/phase.js, from the get-to-know answers.

## Jack grows (Jan 2027)

- His body follows the logs: modules/grow/model.js works out weight, lean mass and fat from GET /api/body (backend/src/routes/body.js). The scale sets the weight, sessions with food and sleep build lean mass, fat is what is left; days with no logs count as half. Rates are cautious on purpose. A measured body fat shifts the line.
- Screens in the Jack tab: Grow, Plan (try habits, changes nothing real) and Weekly (photo beside Jack, tape in body_checks, what he has learned). `useGrow()` is the shared state. Size changes show at true size or ×3, always labelled. Never shame a body or a missed week.
- The pump (modules/grow/pump.js) shows between sets, on the finish screen and for about two hours after.
- Drawing: lib/jack/ bends the picture itself and wraps it round a rounded figure to turn it; one hidden WebGL canvas draws every Jack. Don't bring back a separate 3D body. back.webp and headside.webp are stand-ins. Someone's own picture bends, and turns once GET /api/avatar gives `turn` (back, left, right): lib/jack/views.js morphs between the four pictures row by row, and he settles on the nearest one. lib/jack/pose.js says where the shoulders, waist, arms and legs sit on a cartoon and on a realistic picture; bends, pump and labels are set on the built-in man and moved with `place()`. A picture drawn with other proportions needs its lines measured again there.
- Nobody's goal, dates or body numbers go in this code: they come from user_profile, avatar_profile (body_fat is their starting estimate) and personal_plan.
- Photo review (Weekly): backend/src/lib/body/. measure.js decides what is a real change with plain sums (a difference counts as clear at twice its own error), look.js has the AI compare two photo sets twice without knowing which is newer and keeps only what it finds both times, review.js lets Jack word it. Saved in body_reviews, three runs a set at most. The photo sentence (bigger, smaller, leaner, softer) is written by photoLine() in look.js, never by the AI, which once turned it round. Weigh-ins more than 5% apart in one week are not compared. Raise VERSION in review.js when old reviews can't be relied on. Body fat is always a range at least 7 points wide, never one number and never "up" or "down". He suggests only: a yes is stored and changes no plan. Nobody under 18 is reviewed. Photos taken for Jack (front, left, back) are copied into progress photos by lib/body/jackPhotos.js.

## Training plan (Jan 2027)

- Sessions are done in order on any day; nothing is tied to weekdays except days the gym is closed. Sessions, order and closed days come from personal_plan (`sessions`, `rotation`). backend/src/lib/rotation.js works out what is next from fitness_logs, GET /api/fitness/next serves it, and frontend/src/lib/schedule.js shares it (`useSchedule`).
- A finished session is recognised by its label in fitness_logs.notes, so renaming a session in the plan cuts it off from its past logs.
- Food targets follow the session really logged that day: todayTargets() in nutritionTargets.js, kcalTarget() in physique.js.

## Guided workout (Jan 2027)

- Session.jsx runs it: list, warm-up, one exercise at a time, rest dock. State and the phone draft live in useSession.js; planSession.js turns logs into today's sets and weights.
- data/exerciseGuide.js holds every exercise's tip, muscle, video, weight step and swaps. No swap may be a barbell bench, an overhead press or a knee bend past 90°. A new exercise in anyone's plan needs an entry there and a drawing.
- Demos are our own drawings: demo/poses.js (two key positions each) and demo/draw.js. "Real video" links to YouTube. Don't copy other apps' videos.
- Lighter first weeks: lib/ramp.js, from personal_plan.ramp. Weights come from the logs, never from code.
- "How did it feel?" saves as workout_exercises.feel, 1 Easy to 5 Max.

## Practice day and Help (Jan 2027)

- modules/tour/: five steps (Today, Fuel, Train, Jack, Night) on made-up data; it never calls the server. Opens once after someone's first plan starts (`/?tour=1`), from a card on Today for new people, and from Help. sample.jsx takes meal and exercise names from the person's own plan, leaves out a part that is on hold, and hides weights when `quiet()`. Change a step when its real screen changes.
- modules/help/: in the You tab. Questions and who sees them: questions.js. Keep them true when a feature changes.
- Send a message: support_messages (migration 026), POST /api/support, ten a day each. The owner gets a push (`untold()` in routes/support.js, used by GET /api/story/notification) and a list at the top of You, and replies by email. Nothing from anyone's logs or chats goes along.

## Built-in data (frontend/public/data, see SOURCES.md)

- exercises.json (index) + exercise-how.json (instructions): free-exercise-db, public domain. Picker: modules/fitness-log/ExercisePicker.jsx
- Food search: lib/food.js (foods, amounts, search; plain functions), hooks/useFoodDb.js, modules/diet/FoodSearch.jsx. It covers recipes.json (our dishes as ingredients in grams, macros added up in the app, so someone can later change a recipe and keep their own), brands.json (Indian pack labels, Open Food Facts, ODbL: keep the credit line and the separate file), foods.json (basics + INDB dishes, not cleared for a paid app), my_foods (what the person added, migration 025) and past meals. Built by frontend/scripts/food/build.py. Test: `node scripts/food/food.test.mjs` in frontend/.
- A logged meal is one diet_logs row made of one or more foods (MealForm, MealItem): each has an amount in g, ml or servings. A single past or planned meal keeps its exact name, because the plan's tick matches on it. A photo of a pack looks up its label first and is only estimated if there is none.
- Workouts: drop sets = workout_sets.kind 'drop' (never count for PBs/last-session); supersets = superset_group letter

## Rules

- Mobile-first design
- Keep components under 150 lines
- One feature at a time, don't build everything at once
- Always ask before installing new dependencies
