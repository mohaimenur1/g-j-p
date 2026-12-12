# Tech Stack, Architecture & Structure

## 1. Recommended stack
| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js 15 (App Router) + TypeScript** | UI + API in one codebase; SSR for SEO on topic pages |
| Styling | Tailwind CSS | Fast, mobile-first |
| Database | **PostgreSQL** (SQLite for local dev) | Reliable, relational data fits exams well |
| ORM | Prisma 6 | Typed queries, migrations |
| Auth | bcrypt + signed-cookie sessions (jose) → Auth.js later (Google login) | Simple MVP; upgrade path |
| Validation | Zod | Safe API inputs |
| Bangla font | Noto Sans Bengali / Hind Siliguri | Correct conjunct rendering |
| Hosting | Vercel (app) + Neon or Supabase (Postgres) | Cheap start, auto-scaling |
| Files/Images | Cloudflare R2 or Supabase Storage | Question images, PDFs |
| Email | Resend or Brevo | Verification, password reset |
| Analytics/Errors | Plausible/PostHog + Sentry | Know what users do & crash reports |
| Payments (later) | bKash / Nagad / SSLCommerz | Local payment methods |
| CI | GitHub Actions | Lint, typecheck, test |

**Alternatives:** Laravel + MySQL (if you know PHP and want cheap shared hosting); MERN (if team is JS-only);
Flutter/React Native later for a mobile app consuming the same API.

## 2. Architecture
```
 Browser / Mobile (PWA)
        │  HTTPS
        ▼
 Next.js (Vercel)
   ├─ Server Components  → pages (topics, results)
   ├─ Client Components  → Exam player (timer, palette)
   └─ Route Handlers /api → auth, attempts, answers, submit, admin
        │
        ├─ lib/ : scoring engine, exam builder, session, i18n
        ▼
 PostgreSQL (Neon/Supabase)      Object storage (images/PDFs)
```
**Security principle:** correct answers & explanations are **never sent** to the browser until the attempt is submitted
(or, in practice mode, only after the user answers that question). Timer is enforced **server-side** (`endsAt`).

## 3. Data model
```
User(id, name, email, passwordHash, role, createdAt)
ExamFamily(id, slug, nameBn, nameEn)            -- BCS | BANK | NTRCA | GRADE
Subject(id, slug, nameBn, nameEn, kind)          -- GENERAL | SPECIALISED
Topic(id, subjectId, slug, nameBn, nameEn)
Question(id, topicId, text, optionA-D, correct, explanation, difficulty, source, status, lastReviewed)
ExamType(id, familyId, slug, nameBn, nameEn, durationMin, totalMarks, negativeMark, passMark, grade?, level?)
QuestionFamily(questionId, familyId)             -- one question can serve many families
ExamBlueprint(id, examTypeId, subjectId, count)
Attempt(id, userId, mode, examTypeId?, durationSec, negativeMark, startedAt, submittedAt, score)
AttemptQuestion(id, attemptId, questionId, order, selected, flagged, timeSpentSec)
Bookmark(userId, questionId)
QuestionReport(id, questionId, userId, message, status)     -- Phase 2
```

## 4. Core flows
**Start exam:** POST /api/attempts → server picks questions by blueprint (random within subject, avoid recently seen) →
creates Attempt + AttemptQuestions → returns attempt id.
**Take exam:** GET attempt (questions w/o answers, saved selections, remaining seconds) → PUT answer on each change (autosave) →
auto-submit when time ends.
**Submit:** POST submit → score = correct − negative × wrong → lock attempt.
**Result:** GET result (only if submitted) → breakdown per subject/topic + review.

## 5. API (MVP)
| Route | Purpose |
|---|---|
| POST /api/auth/register · login · logout | Session |
| POST /api/attempts | Start attempt |
| GET /api/attempts/:id | Load attempt |
| PUT /api/attempts/:id/answer | Save answer/flag |
| POST /api/attempts/:id/submit | Score & lock |
| GET /api/attempts/:id/result | Results + review |
| (Phase 2) POST /api/admin/questions/import | CSV bulk import |

## 6. Folder structure
```
app/
  prisma/            schema.prisma, seed.ts
  src/
    app/
      page.tsx                landing
      (auth)/login, register
      dashboard/
      practice/               subjects → topics
      exams/                  exam list
      attempt/[id]/           exam player
      result/[id]/            result + review
      admin/                  (Phase 2)
      api/...
    components/               ExamPlayer, QuestionPalette, Timer, ...
    lib/                      db.ts, auth.ts, scoring.ts, buildExam.ts, i18n.ts
docs/                         these documents
```

## 7. Non-functional requirements
- **Performance:** exam page < 150 KB JS; works on 3G; autosave retries offline.
- **Security:** hashed passwords, rate-limit login, CSRF-safe cookies (SameSite), input validation, admin role checks.
- **Reliability:** daily DB backups; exam state stored server-side so refresh/crash loses nothing.
- **Accessibility:** large tap targets, readable Bangla fonts, dark mode.
- **Scale target (MVP):** ~5,000 concurrent exam takers — indexed queries, cached subject/topic lists.
- **Privacy:** minimal personal data; comply with Bangladesh data-protection expectations; clear privacy policy.

## 8. Testing
Unit tests for scoring/exam builder; integration tests for attempt API; Playwright e2e for "take exam → result";
manual test on low-end Android + Chrome.

## 9. Deployment
Git → GitHub → Vercel preview per PR; production on main; Prisma migrations on deploy; env secrets in Vercel.

## 10. Current repo status
A Next.js + Tailwind + Prisma scaffold exists in `E:\ppp\app` (schema drafted, no features built yet).
Per your request, **no further coding until the plan is approved.**
