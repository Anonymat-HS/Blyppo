<p align="center">
  <img src="public/logo.svg" alt="Blyppo logo" width="96" height="96" />
</p>

<h1 align="center">Blyppo</h1>

<p align="center">
  <b>Quiz yourself. Ace the exam.</b><br />
  Turn your course notes into AI-generated quizzes and spaced-repetition flashcards.
</p>

<p align="center">
  <a href="https://github.com/Anonymat-HS/Blyppo/actions/workflows/ci.yml"><img src="https://github.com/Anonymat-HS/Blyppo/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <img src="https://img.shields.io/badge/license-proprietary-7C5CFF" alt="License: proprietary" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Supabase-Postgres%20%2B%20Edge-3ECF8E?logo=supabase&logoColor=white" alt="Supabase" />
  <img src="https://img.shields.io/badge/UI-FR%20%7C%20EN-FFC83D" alt="French and English" />
</p>

<p align="center">
  <a href="https://blyppo.vercel.app"><b>Live app</b></a> ·
  <a href="#screenshots">Screenshots</a> ·
  <a href="#features">Features</a> ·
  <a href="#getting-started">Getting started</a> ·
  <a href="#security">Security</a>
</p>

<p align="center"><sub>A product of <b>H.S</b></sub></p>

<p align="center">
  <img src="docs/screenshots/landing.png" alt="Blyppo landing page" width="900" />
</p>

---

## Why Blyppo

Re-reading and highlighting *feel* productive, but they are weak for long-term memory. What makes knowledge stick is **pulling the answer out of your own head** (active recall), again and again, **spaced over time**.

Blyppo automates the boring part, writing the questions:

1. **Upload** a course: PDF, Word (.docx), PowerPoint (.pptx), OpenDocument (.odt/.odp), EPUB, TXT or Markdown.
2. **Blyppo writes** a varied quiz and a flashcard deck **from your own material**, not from the internet.
3. **Practise**: answer before you see the solution, review what you missed, and let flashcards come back right before you forget them.

It started as a personal need, revising networking, Java and API coursework as a first-year CS student, and is built to grow into a tool for any student or institution.

<a id="screenshots"></a>

## Screenshots

> The UI is in French by default (an FR / EN switch is always one click away). Screenshots use demo data.

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/dashboard.png" alt="Dashboard" /><br /><b>Dashboard</b>: streak, quick play, every course one click away</td>
    <td width="50%"><img src="docs/screenshots/quiz-multiple.png" alt="Multiple-answer question" /><br /><b>Several right answers</b>: tick them all, then validate</td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/quiz-passage.png" alt="Reading passage" /><br /><b>Reading passage</b>: a short text or case study, then questions on it</td>
    <td><img src="docs/screenshots/quiz-order.png" alt="Put in order" /><br /><b>Put in order</b>: tap the items in sequence (phone-friendly)</td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/quiz-cloze.png" alt="Fill in the blank" /><br /><b>Fill in the blank</b>: typed answers forgive case, accents and small typos</td>
    <td><img src="docs/screenshots/quiz-results.png" alt="Results" /><br /><b>Results</b>: score, replay, retry your misses or ask for new questions</td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/flashcards.png" alt="Flashcards" /><br /><b>Flashcards</b>: 3D flip and spaced-repetition rating</td>
    <td><img src="docs/screenshots/progress.png" alt="Progress" /><br /><b>Progress</b>: streak, scores over time, per-course breakdown</td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/quiz-mixed.png" alt="Mixed quiz" /><br /><b>Mixed quiz</b>: one session across several courses</td>
    <td>
      <p align="center">
        <img src="docs/screenshots/mobile-landing.png" alt="Mobile landing" width="45%" />
        <img src="docs/screenshots/mobile-quiz.png" alt="Mobile quiz" width="45%" />
      </p>
      <b>Mobile</b>: every screen works at phone width
    </td>
  </tr>
</table>

<a id="features"></a>

## Features

### Six question types, mixed by the AI

| Type | How you answer | Grading |
|---|---|---|
| Single answer | tap one of 4 options (or press `1`-`4` / `A`-`D`) | — |
| **Several right answers** | tick 2-3 of 4-5 options, then validate | all-or-nothing |
| True / False | two big buttons | — |
| Short answer | type it | lenient: case, accents, punctuation, a leading article ignored, 1-2 typos forgiven on words; numbers exact |
| Fill in the blank | type the missing word in the sentence | same as short answer |
| Put in order | tap the items in sequence | exact order |

Plus **reading passages**: a short text or case study followed by 2-3 questions, always played together.

Diagrams embedded in **PPTX/ODP** decks are kept as private course images: the quiz shows the figure with the question and asks about what is visible in it (at most 3 images per course).

### Study
- **Fresh sessions**: each quiz picks 5, 10 or 20 questions, never-played first, then missed ones, in a new order
- **Mistake review** at the end of a quiz, and **"Retry my misses"** to replay only those
- **New questions on demand**: another set of questions or cards, different from the ones you have
- **Mixed quiz**: tick several courses and play one quiz across all of them
- **Flashcards** rated *Again / Hard / Good / Easy*: the rating schedules the next review
- **Keyboard first**: answer, validate and move on without the mouse

### Track
- **Streak**, average score, scores over time and per-course breakdown
- **Dashboard** with quick play, search, sort, rename and delete

### Care
- **Report** a wrong or unclear question or card in one click
- **Give feedback** from the account menu (rating + message), read by the team in Supabase

### Platform
- **French and English**, French by default
- **Plans and quotas** stored in the database (see [Plans and limits](#plans-and-limits))
- **Swappable LLM provider**: Groq (default), Gemini or Ollama
- Responsive dark UI, accessible labels, visible keyboard focus, respects `prefers-reduced-motion`

## Tech stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite 8, TypeScript, Tailwind CSS v4 |
| Icons / charts | Lucide React, Recharts |
| Routing | Hash-based (`#/quiz/<courseId>`), handled in `src/App.tsx`, no router dependency |
| Backend | Supabase Edge Functions (Deno) |
| Database & auth | Supabase (PostgreSQL + Row Level Security) |
| AI / LLM | Provider abstraction: Groq (`openai/gpt-oss-120b` for text, `qwen/qwen3.8-27b` for images), Gemini, Ollama |
| Document parsing | `unpdf` for PDF, `fflate` for Office/EPUB (ZIP + XML, plus embedded slide figures), both Deno-compatible |
| Quality | Vitest, ESLint, GitHub Actions CI |
| Hosting | Vercel (frontend), Supabase (backend) |

## How it works

1. **Upload**: the Upload page sends the file to the `extract-course` Edge Function, which extracts the text and any embedded PPTX/ODP figures and stores the course.
2. **Generate**: `generate-quiz` and `generate-flashcards` send a sample of the course text (and up to 3 figures for quizzes) to the LLM, validate its JSON output and save the questions and cards.
3. **Practise**: the Quiz and Flashcards pages read them back; every answer and rating is saved to the user's progress.
4. **Track**: the Progress page and the `useUserStats` hook turn that history into streaks, scores and activity charts.

Screens never query tables directly: all data access goes through the typed layer in `src/lib/api/`.

## Project structure

```
src/
  App.tsx                # Hash routing, auth flow, layout
  main.tsx               # React entry point
  index.css              # Global styles and Tailwind import
  pages/                 # One file per screen (Landing, auth, Dashboard, Upload, Quiz, Flashcards, Progress, Profile)
  components/
    layout/              # Sidebar, AvatarMenu
    ui/                  # Logo, AuthCard, ErrorState, SaveWarning, DeleteAccount
  hooks/                 # useUserStats
  lib/
    api/                 # Typed data-access layer (the only place that queries Supabase tables)
    supabase/            # Client, auth context (useAuth), Edge Function calls
    types.ts             # Shared TypeScript types
    utils/               # Pure helpers: quotes, streak stats, spaced repetition, quiz grading

supabase/
  schema.sql             # Full schema + RLS + indexes (fresh install)
  storage.sql            # Avatars bucket + policies
  migrations/            # SQL to upgrade a database created with an older schema
  functions/
    extract-course/      # PDF / Office / EPUB / text → text + embedded slide figures
    generate-quiz/       # LLM → quiz questions → DB
    generate-flashcards/ # LLM → flashcards → DB
    delete-account/      # Deletes the caller's account and data
    _shared/             # CORS/auth/error helpers, generation lock, plans, LLM layer
```

## Getting started

Requirements: Node.js 20+, npm, and the [Supabase CLI](https://supabase.com/docs/guides/cli).

```bash
git clone https://github.com/Anonymat-HS/Blyppo.git
cd Blyppo
npm ci
cp .env.example .env   # then fill in VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY
npm run dev            # http://localhost:8443
```

### Supabase setup

1. Create a project at [supabase.com](https://supabase.com).
2. In the SQL Editor, run `supabase/schema.sql`, then `supabase/storage.sql`.
   For an existing database, run the files in `supabase/migrations/` in order instead.
3. Deploy the Edge Functions with the CLI (they import `_shared/`, which the dashboard editor cannot bundle):
   ```bash
   supabase functions deploy extract-course generate-quiz generate-flashcards delete-account send-push --project-ref <ref>
   # Webhooks have no user JWT, so this one must be deployed without JWT verification.
   # Its shared secret is checked inside the function instead.
   supabase functions deploy notify-feedback --no-verify-jwt --project-ref <ref>
   ```
4. Set the secrets:
   ```bash
   supabase secrets set LLM_PROVIDER=groq GROQ_API_KEY=<your-key> ALLOWED_ORIGINS=http://localhost:8443 --project-ref <ref>
   ```

## Translations

The UI is in French (default) and English, with no i18n dependency (`src/lib/i18n/`).
Write the English text in the code and wrap it: `const { t } = useT()`, then `t("Play again")` or
`t("{n} questions", { n })`. Add the French version to the matching file in `src/lib/i18n/fr/`.
`npm test` fails if a `t("...")` text has no French entry or if a translation drops a `{placeholder}`.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the Vite dev server on port 8443 |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm test` | Vitest (unit tests on the pure logic: spaced repetition, stats, quiz grading, LLM parsing) |
| `npm run test:db` | Database security tests in a throwaway local Postgres (needs `initdb` / `pg_ctl` / `psql`) |

CI runs typecheck, lint, tests and build on every pull request.

## Environment variables

**Frontend** (`.env`, and the Vercel project settings)

| Variable | Description |
|----------|-------------|
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase anon / publishable key |

**Edge Functions** (`supabase secrets set ...`)

| Variable | Description |
|----------|-------------|
| `LLM_PROVIDER` | `groq` (default), `gemini` or `ollama` |
| `GROQ_API_KEY` | Groq API key (when using Groq) |
| `GROQ_MODEL` | Optional. Groq model id (default `openai/gpt-oss-120b`) |
| `GROQ_VISION_MODEL` | Optional. Groq model used when a course has images (default `qwen/qwen3.8-27b`) |
| `GEMINI_API_KEY` | Gemini API key (when using Gemini) |
| `OLLAMA_URL` | Ollama endpoint (when using Ollama) |
| `LLM_MAX_INPUT_WORDS` | Optional. Words of course text sent to the LLM (default 2200) |
| `ALLOWED_ORIGINS` | Required comma-separated app origins allowed to call the functions (e.g. `https://blyppo.vercel.app,http://localhost:8443`). Unset = the functions refuse requests instead of allowing every origin |
| `RESEND_API_KEY` | Resend API key with sending access, used for feedback emails |
| `FEEDBACK_TO_EMAIL` | Address receiving every report (the owner's) |
| `FEEDBACK_FROM_EMAIL` | Sender, e.g. `onboarding@resend.dev` with the Resend test sender |
| `FEEDBACK_WEBHOOK_SECRET` | Random value shared with the database webhook in the `x-webhook-secret` header |

### Feedback email webhook

Each INSERT into `public.feedback` fires a Supabase webhook on database events that calls
`notify-feedback`, which sends the report by email through Resend.

1. Dashboard → **Integrations → Webhooks → Create a webhook**.
2. Name it `feedback-email`, table `public.feedback`, event **Insert**.
3. URL: `https://<ref>.supabase.co/functions/v1/notify-feedback`.
4. Add the header `x-webhook-secret` with the value of `FEEDBACK_WEBHOOK_SECRET`.
5. Set the four secrets above and deploy the function with `--no-verify-jwt`.

The test sender `onboarding@resend.dev` only delivers to the Resend account address. To email a
different address, verify a domain in Resend and use one of its addresses as `FEEDBACK_FROM_EMAIL`.

## Reading reports and feedback

Reports and feedback land in the `feedback` table (migration `005_feedback.sql`). Users can only write
their own rows; read them in the Supabase dashboard (**Table editor → feedback**), newest first. The
webhook above also emails each report to the owner. A report keeps a `snapshot` of the question so it
stays readable if the course is deleted. Each user can send at most 30 messages a day.

## Web push notifications

Users opt in from **Profile → Notifications**. The browser subscription is stored in
`push_subscriptions` (migration `010_push_subscriptions.sql`), one row per device, and is deleted on
opt-out. `send-push` reads those rows with the service role; it never runs for someone who did not opt in.

| Secret | Value |
|---|---|
| `VAPID_KEYS` | JWK pair `{"publicKey":{...},"privateKey":{...}}` for the Web Push sender |
| `VAPID_SUBJECT` | Contact URL, e.g. `https://blyppo.vercel.app` |
| `PUSH_ADMIN_EMAILS` | Comma-separated emails allowed to broadcast (optional) |

Only the public half of the key pair is in the app (`src/lib/pushVapid.ts`). Generate a new pair with:

```bash
node -e 'const {webcrypto:w}=require("node:crypto");(async()=>{const p=await w.subtle.generateKey({name:"ECDSA",namedCurve:"P-256"},true,["sign","verify"]);const pub=await w.subtle.exportKey("jwk",p.publicKey);const priv=await w.subtle.exportKey("jwk",p.privateKey);const raw=Buffer.from(await w.subtle.exportKey("raw",p.publicKey)).toString("base64url");console.log("VAPID_KEYS="+JSON.stringify({publicKey:pub,privateKey:priv}));console.log("VAPID_PUBLIC_KEY="+raw)})()'
```

Paste the `VAPID_KEYS` line into `supabase secrets set VAPID_KEYS=<json>` (never in the repo), put the
`VAPID_PUBLIC_KEY` value into `src/lib/pushVapid.ts` and redeploy the frontend: an old key pair makes
every stored subscription invalid.

A signed-in user can only notify their own devices. Broadcasting to everyone requires `broadcast: true`
and an email listed in `PUSH_ADMIN_EMAILS`. Expired subscriptions (HTTP 404/410) are deleted on send.

**iPhone and iPad:** Web Push works only in the app installed on the home screen (iOS 16.4+). The
settings card explains this instead of failing silently. Native apps are out of scope.

## Security

- **Row Level Security** on every table: a user only reads their own data. Courses, questions, cards,
  plans and quotas are written by the Edge Functions only (service role).
- **Quotas** (daily uploads, LLM calls per hour) are counted in `usage_events` by `claim_usage()`, atomically
  and independently of the content, so deleting a course never gives quota back (migration `006_security.sql`).
- **Feedback**: the sender, the date and the target's ownership are set or checked by a trigger.
- **Avatars**: one file per user; nobody can list other users' folders.
- **Headers** (`vercel.json`): strict CSP pinned to the project's Supabase URL, HSTS, `X-Frame-Options`,
  `Permissions-Policy`, `Cross-Origin-Opener-Policy`.
- **Tests**: `npm run test:db` loads `schema.sql` into a throwaway local Postgres and replays attacks
  (`supabase/tests/security.test.sql`). It runs in CI on every pull request.

## Deployment

The frontend is deployed on Vercel from `main`; `vercel.json` adds the security headers (CSP, `X-Frame-Options`, ...). When the app is served from a new domain:

1. Add the domain to the `ALLOWED_ORIGINS` secret, otherwise the Edge Functions reject the calls (CORS).
2. In Supabase, go to **Authentication → URL Configuration** and set the **Site URL** and **Redirect URLs** to the domain, otherwise password-reset links point to the old one.

## Plans and limits

Upload size, daily course quota and generation sizes are per plan. They live in the `plans` table (`supabase/migrations/003_plans.sql`), so they change with an `UPDATE` and need no redeploy.

| Plan | Max file | Courses / 24 h | Questions / quiz | Cards / deck | Sets per course |
|---|---|---|---|---|---|
| `free` | 20 MB | 10 | 20 | 30 | 3 |
| `premium` | 50 MB | 50 | 30 | 60 | 10 |
| `business` | 100 MB | 200 | 40 | 80 | 25 |
| `bold` | 200 MB | 500 | 50 | 100 | 50 |

A *set* is one generation round: the upload creates set 1, and each **New questions** /
**More cards** click adds one (`plans.max_rounds`, migration `004_rounds.sql`). A new set
gets the existing questions to avoid and a different excerpt of long courses.

A user with no row in `user_plans` is on `free`. Assigning a plan is a service-role write (billing or an admin), never a client one:

```sql
insert into user_plans (user_id, plan)
select id, 'premium' from auth.users where email = 'user@example.com'
on conflict (user_id) do update set plan = excluded.plan, updated_at = now();
```

The seeded numbers are placeholders; adjust them with `update plans`. Limits are enforced server-side: the Upload page displays them, but the Edge Functions are the authority.

## Known limitations

- Scanned PDFs and photos are not supported yet (no OCR); diagrams embedded in PPTX/ODP slides are supported
- Legacy binary formats (.doc, .ppt) are refused; save them as .docx / .pptx
- 2200 words of course text are sent to the LLM per generation
- No payment integration yet: plans are assigned manually

## More context

- [`ROADMAP.md`](./ROADMAP.md): development progress tracker
- [`PROJECT.md`](./PROJECT.md): original architecture notes (partly outdated: it predates the move to Vite and Supabase Edge Functions)
- [`AGENTS.md`](./AGENTS.md): conventions for contributors and AI assistants

## License

Proprietary. Copyright (c) 2026 Herimihaja Steevy RASOAMIARAMANANA. All rights reserved.
No use, copy, modification or distribution without written permission. See [`LICENSE`](./LICENSE).
