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
- **Commits must be authored only by the user (their git identity). Never add a `Co-Authored-By: Claude` trailer or any AI attribution to commits/PRs** (user instruction 2026-12-15; it made Claude show as a GitHub contributor).

---
## 1. WHERE WE STOPPED (exact state)

**Current state (2026-12-16):** /learn is built, all notes have solving tricks, AND **all 26 Bangla lessons (`data/learning/bangla/01`–`10`) are now updated & verified** from the user's 18 Biddabari BCS Bangla Lecture Sheet PDFs (`R:\gem-p\Bangla Lecture Sheet PDF\`). Also created & imported `data/questions/bangla-lecture-sheets.csv` (+79 verified MCQs, `source = biddabari-lecture-sheet`, 0 errors). Other 10 subjects remain `ai-draft`.

**Older notes (history):** earlier the user asked for learning material; 8 agents were killed mid-run, then everything was finished one subject at a time.

**Update (2026-12-13):** user said "yes gather the data one by one" (= go Udemy-style + write missing subjects sequentially). **Bangla notes 01–09 now written** in `data/learning/bangla/`. `/learn` NOT built yet. Computer notes 01–06 also written. Mental ability notes 01–06 written too. Geography notes 01–07 written too. Ethics notes 01–05 written too — **all subjects now have draft notes**. Science (9) and intl-affairs (7) gaps filled. Next: review/spot-check (⚠ items — esp. time-sensitive: Ganges treaty expiry Dec 2026, LDC graduation, cyber law, COP dates), then /learn extras (search, personal notes, study plan) and importing the topic questions as per-lesson quizzes.

**/learn BUILT (2026-12-13), file-based (no DB change, no prisma generate needed):** `app/src/lib/learn.ts` reads `data/learning/<subject>/NN-*.md` on every request; pages `app/src/app/learn/page.tsx` + `learn/[subject]/[slug]/page.tsx`; `components/LessonProgress.tsx` keeps progress in browser localStorage (not DB). `marked` added as a real dependency. Nav has a Learn tab. New notes appear automatically. **Added 2026-12-13:** lesson search (`/learn?q=...`, server-side substring over title+body, snippet results) and per-lesson personal notes (`components/LessonNote.tsx`, localStorage key `learn-note:<id>`). **2026-12-13:** added bangla/10 (Bangladesh literature & awards). **2026-12-13 (latest):** user asked "topic wise give me the lesson preparation, also add the tricks to memorise and how to solve each and every thing" → built topic-wise page `/learn/<subject>` (app/src/app/learn/[subject]/page.tsx; per-lesson accordions: how to solve / memory tricks / traps, extracted from `## সমাধানের কৌশল`, `## শর্টকাট ও কৌশল`, `## মনে রাখার কৌশল`, `## পরীক্ষায় ফাঁদ…`) and launched 8 background agents appending a `## সমাধানের কৌশল` section to every lesson file (DONE for all 93 lessons; agents flagged for spot-check: english 02/06/10, bangla 09 metre, ⚠ items; check: `grep -L "সমাধানের কৌশল" data/learning/*/[0-9]*.md`). **User-supplied source material** goes in `data/sources/<subject>/` (md + img/); first one: bangla/01-sahitya-jug-bibhag (screenshot copy of E:\ppp\download.png), merged into bangla/08 lesson 1. Still to do: study plan (30/60/90 days), flashcards, in-lesson quiz beyond the link to topic practice, DB-backed progress/notes (currently browser-only).

**Nothing is half-edited in the code.** App compiles (`npx tsc --noEmit` clean at last code change) and runs. Unfinished: learning content + `/learn` feature.

**Housekeeping possibly undone** (user rejected the cleanup command; don't assume it happened):
- Test attempts may remain in the DB (show in Dashboard history) — `db.attempt.deleteMany()` if the user wants clean history.
- `E:\ppp\data\shots\` (mobile screenshots + `cdp.mjs`, `cdp2.mjs`, `ids.txt`) may exist — safe to delete.
- A dev server may still run on port **3456** (started by Claude). Stop before `prisma generate`.

---
## 2. WHAT TO DO NEXT (recommended order)
**Tutor plan (docs/07-TUTOR-PLAN.md):** user pasted a Korean-tutor prompt and asked to adapt it. Step 1 DONE 2026-12-15: end-of-lesson quiz (components/LessonQuiz.tsx; 5 random topic questions, >=70% = lesson complete, best score in localStorage `learn-quiz`) + stage card (3 stages per subject, `STAGES`/`stageIndex` in lib/learn.ts, StageCard in LessonProgress.tsx). Step 2 DONE 2026-12-15: quiz result screen lists missed questions (your answer vs correct + explanation), tip to re-read সমাধানের কৌশল, next-lesson link when passed; misses saved to localStorage `learn-missed` (id -> question+lessonId) for step 4. Step 3 DONE 2026-12-15: stage test `/learn/<subject>/test/<1-3>` (15 q, 45 s each, no feedback until submit, >=70% = stage passed, badge in StageCard, key localStorage `learn-stage-pass`) and weekly test `/learn/weekly` (20 q from lessons completed in last 7 days via `learn-done-at`, else all completed); server action app/learn/actions.ts buildTest; components/LearnTest.tsx; labels lib/testLabels.ts; misses go to `learn-missed`. Next:, 4 review queue, 5 study plan.
**Lesson splitting (2026-12-15):** user said one lesson has too much content (e.g. লোকসাহিত্য) and wants big topics as separate completable lessons. Bangla literature split into 08a–08g (incl. new folk-literature 08f, 08g) and 09a–09j; originals archived in data/_archive/bangla/. Same split can be applied to other big lessons on request (ids change, so old localStorage progress for those lessons is lost).
**UI/UX master prompt (2026-12-15):** user pasted a Korean-website UI/UX master prompt and asked to convert it for this project → `docs/08-UIUX-MASTER-PROMPT.md` (Phase 1 = analysis report only, wait for approval; Phase 2 = implement). NOT executed yet — wait for the user to say go.
**UI polish (2026-12-15, user: "make the ui/ux more friendly and industry standard, keep every formation same"):** visual-only CSS layer appended to app/src/app/globals.css (card shadows/hover lift, button press states, focus rings, form focus, accordion chevrons, soft page-in animation, 44px touch targets on coarse pointers, lesson reading comfort: table zebra/images/links). No markup or layout changed. Checked 360/390/768 px: no horizontal overflow on /, /learn, subject, lesson, tests, practice, dashboard. Uncommitted.
**Bangla fact-check (2026-12-15):** agents reviewed bangla/07a,08*,09*,10 (+ grammar 01–07 still running at time of writing) mostly from knowledge with few web searches; fixed: 10 (কাঁদতে আসিনি… = মাহবুব উল আলম চৌধুরী, দুই সৈনিক = শওকত ওসমান), 09b first-original-play hedged, 09e জীবনস্মৃতি/ছিন্নপত্র relabelled. ✓ সূত্রে মিলেছে = at least one web source; plain ⚠ = still unverified. Question review report: data/questions/_review-bangla.md (127/132 OK, 5 ambiguous, no wrong keys; NOT applied to DB).
**FACT-CHECK PASS (2026-12-15) — all 11 subjects (109 lessons), uncommitted:** agents web-checked lessons; ~71 files carry a last line in ## উৎস: `যাচাই ২০২৬-১২-১৫: <sites>`. ✓ সূত্রে মিলেছে = at least one web source found (NOT textbook-confirmed); plain ⚠ = unverified/disputed. The shared 200-call WebSearch budget ran out mid-way, so coverage is partial: weakest = bd-affairs/07 (Liberation War 1971 details), bd-affairs/22-23, science 02/05/06/07/09, geography 02-04, english vocab tables (sampled only), most intl-affairs/05. Time-sensitive 2026 facts rest on news reports only (Ganges treaty expired 12 Dec 2026; LDC graduation deferred to 24 Nov 2029; Rooppur unit 1 grid trial 17 Nov 2026; Bangladesh Bank rates; Cyber Protection Act 2026; FY2026-27 budget) — re-check before relying. Real errors fixed include ORS recipe (science/08), Bangla Bank effective 16 Dec 1971, কাঁদতে আসিনি = মাহবুব উল আলম চৌধুরী, Bohr/Rutherford, earthquake zones, Ramsar sites. Open: 5 ambiguous Bangla questions in data/questions/_review-bangla.md (DB not changed; ask user before editing DB). Next: finish unchecked parts when search budget refills / textbook check.
**Already DONE (do not redo):** Udemy-style `/learn` (file-based, no DB tables; progress + personal notes in browser localStorage), lesson search, topic-wise page `/learn/<subject>` with How-to-solve / Memory-tricks / Traps panels, notes for all 11 subjects (94 lessons incl. bangla/07a) each with a `## সমাধানের কৌশল` section.
1. **Ask the user which next:** (a) 30/60/90-day study plan `/plan`, (b) fact-check pass on ⚠ items (esp. english 02/06/10, bangla 09 metre, time-sensitive: Ganges treaty, LDC graduation, cyber law, COP dates), (c) flashcards, (d) in-lesson quiz, (e) DB-backed progress/notes, (f) NTRCA subject-specific content (needs level + subject from the user).
2. User-supplied images/PDFs: save under `data/sources/<subject>/`, then merge into the right lesson (or add a new lesson file; `07a-`-style names sort between numbered files; images go in `app/public/learn-img/`).
3. Replace guessed exam patterns for Bank/NTRCA/Grade in `prisma/seed.ts` when the user supplies real circulars (only BCS is reliable). **Seed wipes data** — afterwards re-run `npm run import -- data/questions/<file>.csv` for every CSV.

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
  data\learning\<subject>\       AI-drafted learning notes (shown in the app at /learn, read from disk on every request)
  data\sources\<subject>\        user-supplied reference material (md + img), not shown in the app
  app\
    prisma\schema.prisma         ExamFamily, ExamType, ExamBlueprint, Subject, Topic, Question, Attempt, AttemptQuestion, Bookmark, QuestionReport
    prisma\seed.ts               subjects/topics, 4 exam types + blueprints
    src\lib\                     db.ts, i18n.ts (bn/en dictionary, cookie `lang`, tr/nm/num helpers), scoring.ts, buildExam.ts, importQuestions.ts
    src\app\                     / , learn, learn/[subject], learn/[subject]/[slug], exam/[family], practice/[subject]/[topic], attempt/[id], result/[id], dashboard, saved, import, api/{attempts,bookmarks,reports,practice}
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
### Questions (in DB): 1,243 total (1,089 `source = ai-draft` unreviewed + 154 `source = biddabari-lecture-sheet` verified from user's Bangla PDFs; bangla now has 286 total)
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
| bangla | **26** (01–07 grammar/vocab, 07a যুগবিভাগ, 08a–08g ancient/medieval/folk literature, 09a–09j modern literature & ছন্দ, 10 Bangladesh literature & awards; originals 08/09 archived in data/_archive/bangla/) | **VERIFIED (2026-12-16)** against all 18 Biddabari Bangla Lecture Sheet PDFs (`R:\gem-p\Bangla Lecture Sheet PDF\`) |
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
25. (2026-12-15) "i need to focus on preparation. lesson wise progress. less wise complement. implement that like that way" + pasted Korean-tutor prompt: "convert it as this project and then implement that one by one, tell me which stage it now"
24. (2026-12-13) "do it next" ×N; "data collecting to the next"; "now i can get prepare from that lesson"; "topic wise give me the lesson preparation also add the tricks to memorise and how to solve each and every thing"
22. (earlier) **PROMPT (verbatim):** "each and everything also store in agents.md which already created because when i am using claude and when i am using antigravity dont know"
26. (2026-12-16) `"R:\gem-p\Bangla Lecture Sheet PDF" then from there pic the bangla and implement it with the proper way and valid the data for lesson and practise` → Extracted all 18 PDFs visually from page screenshots, updated all 26 `data/learning/bangla/*.md` lessons, created & imported `data/questions/bangla-lecture-sheets.csv` (+79 verified MCQs).

---
## 8. FIRST MESSAGE TO SEND THE USER WHEN YOU START
"I've read AGENTS.md. The /learn section is built (94 lessons across 11 subjects, with search, personal notes, topic-wise pages and solving/memory tricks). Everything is an unreviewed AI draft. What next: a 30/60/90-day study plan, a fact-check pass on the ⚠ items, flashcards, or more source material from you?"
