# AGENTS.md — single source of truth (Claude Code, Antigravity, any other agent)

Personal Bangladesh government-job exam prep app (Next.js 15 + Prisma/SQLite in `app/`).
This file holds **everything** an agent needs: rules, current state, next steps, project reference, data state, and the user's history.
No other file needs to be read first. (`HANDOFF.md` is only a pointer to this file.)

## 0. PROTOCOL FOR EVERY AGENT (do this every session)
1. **Start:** read this whole file. Send the user the message in §8.
2. **While working:** after each meaningful step, update §1 (state) and §2 (next steps) in this file.
3. **Before stopping / when the user says they are switching agents:** update §1, §2, §4 (data), and append the user's latest prompts to §7 (verbatim). Never leave this file stale — the next agent (maybe a different tool) has only this file.
4. Keep this file the only place for handoff info; do not create parallel handoff files.

## Hard rules
- `npm run seed` in `app/` **wipes all data** — never run without the user's explicit OK.
- Stop only processes you started. Port 3000 on this machine belongs to another program; use `npm run dev -- -p 3456`.
- Stop the dev server before `npx prisma generate` (Windows file-lock EPERM otherwise).
- Do not present AI-drafted questions or notes as verified; they are marked `ai-draft` / "unreviewed".
- Don't commit/push unless the user asks.

---
## 1. WHERE WE STOPPED (exact state)

**Last real task:** the user asked for learning material ("analyze each and every topic of those exam syllabus and give me learning material by subject and then topic wise"). Eight research/writing agents ran in parallel; the user then said "stop there now", so they were **killed mid-run**. Partial output is in `E:\ppp\data\learning\<subject>\` (see §4).

**User's last questions (answered in chat, no code written):**
1. "if i run the project i see those new data which is for learning?" → **No.** Notes are only Markdown files; the app has no `/learn` section yet.
2. "is the /learn seems like a learning platform where i can go through the topic just like udemy…?" → plan was a lighter study-guide; I **proposed a Udemy-style course layout** (course per exam → sections=subjects → lessons, curriculum sidebar, progress %, "continue where you left off", Prev/Next, section quizzes; later: search, personal notes, study plan). No video. **The user has NOT chosen yet. Ask, or default to Udemy-style.**
3. "if i am continuing from here with antigravity agent then what is the procedure???" → handoff file.
4. "save every context and the last prompt" → this file; latest: "each and everything also store in agents.md which already created because when i am using claude and when i am using antigravity dont know" → everything is now consolidated here.

**Update (2026-12-13):** user said "yes gather the data one by one" (= go Udemy-style + write missing subjects sequentially). **Bangla notes 01–09 now written** in `data/learning/bangla/`. `/learn` NOT built yet. Computer notes 01–06 also written. Mental ability notes 01–06 written too. Geography notes 01–07 written too. Ethics notes 01–05 written too — **all subjects now have draft notes**. Science (9) and intl-affairs (7) gaps filled. Next: review/spot-check (⚠ items — esp. time-sensitive: Ganges treaty expiry Dec 2026, LDC graduation, cyber law, COP dates), then /learn extras (search, personal notes, study plan) and importing the topic questions as per-lesson quizzes.

**/learn BUILT (2026-12-13), file-based (no DB change, no prisma generate needed):** `app/src/lib/learn.ts` reads `data/learning/<subject>/NN-*.md` on every request; pages `app/src/app/learn/page.tsx` + `learn/[subject]/[slug]/page.tsx`; `components/LessonProgress.tsx` keeps progress in browser localStorage (not DB). `marked` added as a real dependency. Nav has a Learn tab. New notes appear automatically. **Added 2026-12-13:** lesson search (`/learn?q=...`, server-side substring over title+body, snippet results) and per-lesson personal notes (`components/LessonNote.tsx`, localStorage key `learn-note:<id>`). Still to do: study plan (30/60/90 days), flashcards, in-lesson quiz beyond the link to topic practice, DB-backed progress/notes (currently browser-only).

**Nothing is half-edited in the code.** App compiles (`npx tsc --noEmit` clean at last code change) and runs. Unfinished: learning content + `/learn` feature.

**Housekeeping possibly undone** (user rejected the cleanup command; don't assume it happened):
- Test attempts may remain in the DB (show in Dashboard history) — `db.attempt.deleteMany()` if the user wants clean history.
- `E:\ppp\data\shots\` (mobile screenshots + `cdp.mjs`, `cdp2.mjs`, `ids.txt`) may exist — safe to delete.
- A dev server may still run on port **3456** (started by Claude). Stop before `prisma generate`.

---
## 2. WHAT TO DO NEXT (recommended order)
1. **Confirm with the user:** Udemy-style course layout vs simple reader. Also confirm defaults that were *assumed, not answered*: lesson language = **Bangla only**, depth = **short revision notes (~5 min/lesson)**, study-plan lengths **30/60/90 days**.
2. **Build `/learn`** (existing notes should appear immediately):
   - Prisma: `Lesson(id, topicId, title, order, minutes, bodyMarkdown, source, reviewed)`, `LessonProgress(lessonId, status, completedAt)`, optional `LessonQuestion` link; `npx prisma db push` (stop dev server first if `generate` fails).
   - Importer `scripts/importLessons.ts` (+ optional `/import` UI): reads `data/learning/**/NN-*.md`. Front matter: `subject`, `topic` (must equal an existing `Topic.nameEn`), `topicBn`, `exams: [bcs, bank, ntrca, grade]`, `importance`, `minutes`. Body: `# title`, then `## পাঠ N: …` lessons (split on these), plus `## মনে রাখার কৌশল`, `## পরীক্ষায় ফাঁদ ও সাধারণ ভুল`, `## সম্ভাব্য প্রশ্ন` (math/mental: `## অনুশীলনের জন্য প্রশ্ন`), `## উৎস`. Skip `_syllabus*.md` (reference only).
   - Pages: `/learn` (courses) → course overview (sections, % complete) → lesson reader with curriculum sidebar (drawer on mobile), Prev/Next, "Mark complete & continue", quick check (3–5 questions via `Question.topicId`), "Continue learning" on home. Markdown via `marked`/`react-markdown`; style tables.
   - Mark every lesson **"unreviewed AI draft"** in the UI.
3. **Finish missing learning content**, one subject at a time (Bangla first), reviewing each before the next (user said "do it one by one"). See §4.
4. Later: `/plan` study plan, flashcards, search, personal notes (`docs/06-LEARNING-PLAN.md`).
5. Replace guessed exam patterns for Bank/NTRCA/Grade in `prisma/seed.ts` when the user supplies real circulars (only BCS is reliable). **Seed wipes data** — afterwards re-run `npm run import -- data/questions/<file>.csv` for every CSV, or rewrite seed to keep questions.

---
## 3. THE PROJECT
Personal (single-user, never published) app to prepare for Bangladesh govt exams: **BCS Preliminary, Bank (MCQ), NTRCA registration, Grade 11–20 non-cadre**. Copyright not a concern (private/local, user said so) but every question keeps a `source` field.

### Run
```
cd E:\ppp\app
npm install                 # first time
npx prisma db push          # prisma/dev.db already exists
npm run dev -- -p 3456
```
App: http://localhost:3456 · `npm run seed` (wipes everything!) · `npm run import -- file.csv`.

### Stack
Next.js 15 (App Router, TS) · Tailwind v4 · Prisma 6 + SQLite · no auth. Next 15: `params`/`searchParams` are Promises. Font: Noto Sans Bengali.

### Structure
```
E:\ppp\
  AGENTS.md (this), HANDOFF.md (pointer)
  docs\01..06 (.md + .pdf)       plan, data sources, tech stack, exam coverage, open-data plan, learning plan
  data\questions\*.csv           1,089 AI-drafted questions (ALREADY imported into DB)
  data\learning\<subject>\       AI-drafted learning notes (NOT in the app yet)
  app\
    prisma\schema.prisma         ExamFamily, ExamType, ExamBlueprint, Subject, Topic, Question, Attempt, AttemptQuestion, Bookmark, QuestionReport
    prisma\seed.ts               subjects/topics, 4 exam types + blueprints
    src\lib\                     db.ts, i18n.ts (bn/en dictionary, cookie `lang`, tr/nm/num helpers), scoring.ts, buildExam.ts, importQuestions.ts
    src\app\                     / , exam/[family], practice/[subject]/[topic], attempt/[id], result/[id], dashboard, saved, import, api/{attempts,bookmarks,reports,practice}
    src\components\              ExamPlayer, PracticeSession, QuestionTools, NavLinks, ThemeToggle, LangToggle, ImportForm
    src\app\globals.css          design tokens (light + dark)
    scripts\import.ts            CSV importer CLI
    public\question-template.csv CSV template
```

### What works (tested via scripted requests; screenshots checked for home/exam/result/mobile)
- Home → exam family → exam patterns + subjects.
- Topic practice: instant feedback, explanations, bookmark/report, **saved as an attempt**.
- Timed **mock exam** (blueprint-based; duration scaled when pool is smaller) and timed **topic exam** (≤20 q, 36 s each, 0.25 negative). Server-side timer, autosave, auto-submit, palette, mark-for-review; **answers never sent to browser until submit**.
- Scoring: marks/question = `totalMarks ÷ blueprint total`; score = `correct×marks − wrong×negativeMark`. Result page: score, time, accuracy, per-subject table, filtered review.
- Dashboard (history, trend, weakest topics), Saved page (bookmarks + reports), CSV import page.
- Bangla/English toggle (cookie), **dark mode** (`.dark` class, inline script prevents flash), mobile-first (bottom tab bar, exam palette as bottom sheet + sticky Submit). Checked 360/390/768 px.

### Conventions
- All UI strings via `src/lib/i18n.ts`. Bangla default. Numbers via `num()`.
- Colours: **only semantic tokens** (`bg-surface`, `bg-surface2`, `text-fg`, `text-muted`, `border-line`, `bg-brand`, `text-brand-ink`, `bg-brand-soft`, `text-on-brand`, `bg-ok`, `bg-bad-soft`, `text-bad`, `bg-danger`, `bg-warn-solid`…). Never raw `slate-*`/`emerald-*` (breaks dark mode). Beware sed renames (an earlier one produced `bg-brand-soft0`; fixed).

---
## 4. DATA STATE
### Questions (in DB): 1,089, all `source = ai-draft` — NOT fact-checked
bangla 132 · bd-affairs 165 · english 115 · intl-affairs 109 · science 110 · math 106 · computer 84 · geography 83 · banking 75 · mental 70 · ethics 40.
CSV header: `subject,topic,topicBn,question,optionA,optionB,optionC,optionD,correct,explanation,difficulty,source`; importer also accepts plain `topic`, creates missing topics, skips exact-duplicate text.
Facts flagged uncertain by drafting agents (spot-check): Constitution article numbers 59/75/137, smallest district (Meherpur?), Bangladesh Bank Order year, OIC dates, Tazingdong height, Grameen Bank dates, Nasiruddin/Saogat 1918, etc.

### Learning notes (files only)
| Subject | notes | status |
|---|---|---|
| english | 11 + syllabus | decent, ~12k words |
| bd-affairs | 15 + 2 syllabus | good; geo/economy half cut off — last file may be truncated |
| math | 9 + syllabus | good, check worked examples |
| banking | 8 + syllabus | decent |
| science | **9** + syllabus | physics ×3, chemistry ×2, then 2026-12-13: cell/plant/genetics, human body, nutrition/disease/health, inventions & scientists (topics `Physics`,`Chemistry`,`Biology & Health`,`Inventions & Scientists`) |
| intl-affairs | **7** + syllabus | UN, agencies/courts, regional bodies, countries/capitals (not truncated — checked) + 2026-12-13: world history, Bangladesh & the world, Nobel/days/indexes |
| bangla | **9** (01–09, ai-draft, unreviewed) | written this session; Grammar ×5, Vocabulary ×2, Literature ×2 — needs spot-check |
| computer | **6** (01–06, ai-draft) | written 2026-12-13: history/generations, hardware/number systems/logic, software/OS/Office, networking, programming/DB, ICT-Bangladesh/security/emerging |
| mental | **6** (01–06, ai-draft) | written 2026-12-13: series, analogy/coding, direction/blood/ranking, syllogism, clock/calendar, counting/cube/dice. Worked examples numerically checked |
| geography | **7** (01–07, ai-draft) | written 2026-12-13: solar system/earth, structure/rocks/landforms, atmosphere/climate, oceans/continents/records (world), environment/pollution, treaties + BD law, disasters + BD management. Topics: `Geography` ×4, `Environment & Disaster` ×3. Bangladesh geography itself lives in bd-affairs/20–23 |
| ethics | **5** (01–05, ai-draft; all topic `Good Governance`) | written 2026-12-13: ethics/values, corruption+ACC, governance/e-gov/RTI, public administration/local govt/conduct rules, SDG+human rights. **All 11 subjects now have notes.** |
~45,000 words total, **none reviewed**. Before importing, open the last file of each interrupted subject and drop/finish it if truncated.

Note format (importer depends on it): front matter `---` with `subject, topic, topicBn, exams, importance, minutes`; `# Bangla title`; lessons `## পাঠ N: …`; then `## মনে রাখার কৌশল`, `## পরীক্ষায় ফাঁদ ও সাধারণ ভুল`, `## সম্ভাব্য প্রশ্ন` (math/mental: `## শর্টকাট ও কৌশল`, `## অনুশীলনের জন্য প্রশ্ন`), `## উৎস`. Unverified facts marked inline `⚠ যাচাই করুন`. `topic:` must exactly match an existing `Topic.nameEn`, e.g.: Bangla Literature, Bangla Grammar, Bangla Vocabulary & Idioms, English Grammar, English Vocabulary, English Literature, History & Liberation War, Constitution & Government, Geography & Environment of Bangladesh, Economy & Development, Culture & General Knowledge, Organisations & General, Countries & Capitals, World History & Events, Bangladesh & the World, Geography, Environment & Disaster, Physics, Chemistry, Biology & Health, Inventions & Scientists, Computer Basics, Internet & Networking, Programming & Databases, ICT in Bangladesh & Security, Arithmetic, Algebra & Geometry, Number Theory & Data, Series & Analogy, Logical Reasoning, Good Governance, Banking Basics, Bangladesh Banking System, Economics Basics. Verify against the DB.

---
## 5. KNOWN CAVEATS
- Exam patterns for **Bank (100 marks/60 min/0.25), NTRCA (100/60/0.5), Grade (100/60/0.25)** are *guesses*; BCS (200/120 min/0.5, split 35/35/30/20/10/15/15/15/15/10) is the well-known one. Verify against real circulars.
- NTRCA subject-specific content (by level/subject) doesn't exist; `docs/04` says NTRCA needs the most extra content.
- Home page "N questions" counts questions in the family's blueprint subjects.
- `package.json#prisma` config deprecated in Prisma 6 (warning only).
- `marked` installed with `--no-save` in `app/node_modules` (only for building PDFs); reinstall via `npm i --no-save marked`. PDFs: Markdown→HTML→headless Chrome.

---
## 6. USER PREFERENCES
Wants step-by-step progress, short plain explanations, honest answers about what is/isn't verified; decisive ("yes", "do it"); prefers dark-mode-capable, mobile-friendly UI; does not want coding while still in planning; personal use only; switches between Claude Code and Antigravity, so everything must live in this file.

---
## 7. CONVERSATION LOG (user's words, lightly trimmed, in order)
1. "first of all i try to build a bangaldesh government job preparation website, where people can prepare and test themselves to cover up topic wise exams just like the real exam. i need a plan first, then according to it i need to start building so give me the plan, structure, architecture and all kind of necessary things"
2. "first off all give me the plan in a .md file with all kind of stack and how to find out the previous exam data from the internet and all — give me those as pdf for understanding those. also give me .md file for all of those. dont coding the project right now"
3. "bcs, bank, ntrc and 11th - 20 grade"
4. "data collecting from the subject wise topic; if copy write issue then open source data collecting which is subject wise topic related. what you understand tell me" → "yes" (open-data plan)
5. "because this is personal project not publicly published so not to worry"
6. "is it enough for start to building the app?" → "yes running that with step by step" → "go to step 2", "yes step 4", "do it step 5", "yes", "do it" (CSV import)
7. "everything" (all remaining improvements; real exam patterns skipped — unverifiable)
8. "can i run the project now?"
9. "i need to now gather lots of data for practise and exam question" → method "Both" (AI-drafted + web-checked), ~1,000 questions → imported 1,089
10. "change the ui/ux; add standard ui/ux friendly design; with dark mode"
11. "full application is mobile friendly????? mobile first or not or in tablet ???"
12. "now focus on preparing the subject wise topic for learning — how to do it here??? what is the plan…" → `docs/06-LEARNING-PLAN.md`
13. "analyze each and every topic of those exam syllabus and give me learning material by subject and then from that topic wise" → 8 agents
14. "how much time it will take to finish???" · 15. "do it one by one" · 16. "stop there now" · 17. "how much data it gain???" (~45k words, 52 notes + 10 syllabus files)
18. "if i run the project i see those new data which is for learning?" · 19. "is the /learn seems like a learning platform … udemy …?"
20. "if i am continuing from here with antigravity agent then what is the procedure???"
21. "what you are doing to also doing for antigravity agent, means when i shift from here to antigravity then that agent can understand what is the last step to start working. save every context and the last prompt as well"
23. (2026-12-13) "Where was I last?" → "yes gather the data one by one"
22. (earlier) **PROMPT (verbatim):** "each and everything also store in agents.md which already created because when i am using claude and when i am using antigravity dont know"

---
## 8. FIRST MESSAGE TO SEND THE USER WHEN YOU START
"I've read AGENTS.md. Last time we stopped with the learning notes partly written (English, Bangladesh affairs, Math, Banking mostly done; Bangla, Computer, Ethics, Geography, Mental ability missing) and the /learn section not built. Do you want the Udemy-style course layout (course → sections → lessons with sidebar and progress) or the simple reader? Then I'll build it and load the existing notes."
