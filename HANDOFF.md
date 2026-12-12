# HANDOFF — BD Govt Job Prep app  (read this first)

Written at the end of a long session with Claude Code so that another agent (e.g. Antigravity) can continue without the chat history.
**Start here → section 1 (where we stopped) → section 2 (what to do next).** Everything else is reference.

---
## 1. WHERE WE STOPPED (the exact state)

**Last real task:** the user asked for learning material ("analyze each and every topic of those exam syllabus and give me learning material by subject and then topic wise"). Eight research/writing agents were run in parallel; the user then said "stop there now", so they were **killed mid-run**. Partial output sits in `E:\ppp\data\learning\<subject>\` (details in §4).

**Last questions the user asked (answered in chat, no code written for them):**
1. "if i run the project i see those new data which is for learning?" → **No.** Notes are only Markdown files; the app has no `/learn` section yet.
2. "is the /learn seems like a learning platform where i can go through the topic just like udemy and other platform?" → I explained the plan was a lighter study-guide (reader + progress + quick check) and **proposed a Udemy-style course layout** (course per exam → sections=subjects → lessons, curriculum sidebar, progress %, "continue where you left off", Prev/Next, section quizzes, later: search, personal notes, study plan). No video support. **The user has NOT answered which version they want. Ask them (or default to the Udemy-style version, since they asked about it).**
3. "if i am continuing from here with antigravity agent then what is the procedure???" → this handoff.
4. Final request: "save every context and the last prompt as well" → this file.

**Nothing is half-edited in the code.** The app compiles (`npx tsc --noEmit` was clean at the last code change) and runs. The only unfinished work is the learning content and the `/learn` feature.

**Housekeeping left undone** (the user rejected the cleanup command mid-way, so do not assume it happened):
- A few **test attempts may still be in the DB** (they show in Dashboard history) — delete with Prisma (`db.attempt.deleteMany()`) if the user wants a clean history.
- Folder `E:\ppp\data\shots\` (mobile test screenshots + `cdp.mjs`, `cdp2.mjs`, `ids.txt`) may still exist — safe to delete.
- The dev server may still be running in the background on port **3456** (started by Claude). Stop it before running `prisma generate` (Windows EPERM on the query-engine DLL).

---
## 2. WHAT TO DO NEXT (recommended order)

1. **Confirm with the user:** Udemy-style course layout vs simple reader (see §1.2). Also confirm defaults that were *assumed, not answered*: lesson language = **Bangla only**, depth = **short revision notes (~5 min/lesson)**, study-plan lengths **30/60/90 days**.
2. **Build the `/learn` feature** (the notes that exist should appear immediately):
   - Prisma: `Lesson(id, topicId, title, order, minutes, bodyMarkdown, source, reviewed)`, `LessonProgress(lessonId, status, completedAt)`, optional `LessonQuestion` link table; run `npx prisma db push` (stop dev server first if `generate` fails).
   - Importer `scripts/importLessons.ts` (+ optional `/import` UI): reads `data/learning/**/NN-*.md`. Each file has YAML-like front matter: `subject`, `topic` (must equal an existing `Topic.nameEn`), `topicBn`, `exams: [bcs, bank, ntrca, grade]`, `importance`, `minutes`. Body: `# title`, then `## পাঠ N: …` lessons (split on these), plus sections `## মনে রাখার কৌশল`, `## পরীক্ষায় ফাঁদ ও সাধারণ ভুল`, `## সম্ভাব্য প্রশ্ন` (or `## অনুশীলনের জন্য প্রশ্ন` for math/mental), `## উৎস`. Skip `_syllabus*.md` (use them for reference/syllabus view).
   - Pages: `/learn` (courses/exams) → course overview (sections, % complete) → lesson reader with curriculum sidebar (drawer on mobile), Prev/Next, "Mark complete & continue", quick check (3–5 questions from the topic via `Question.topicId`), "Continue learning" on home. Markdown rendering: `marked` or `react-markdown`; style tables (they are used heavily).
   - Mark every lesson **"unreviewed AI draft"** in the UI.
3. **Finish the missing learning content**, one subject at a time (Bangla first), reviewing each before the next (the user asked to "do it one by one"). See §4 for what is missing and the exact note format.
4. Study plan page `/plan`, flashcards, search, personal notes (later phases; see `docs/06-LEARNING-PLAN.md`).
5. Replace guessed **exam patterns** for Bank / NTRCA / Grade in `prisma/seed.ts` once the user supplies the real circular details (only BCS is reasonably reliable). **Careful: `npm run seed` wipes all data** (questions, attempts, bookmarks) — afterwards re-run `npm run import -- data/questions/<file>.csv` for every CSV, or better, rewrite the seed to not delete questions.

---
## 3. THE PROJECT

Personal (single-user, never published) web app to prepare for Bangladesh government job exams: **BCS Preliminary, Bank (MCQ), NTRCA registration, Grade 11–20 non-cadre posts**. Copyright is not a concern because it is private and local (user said so), but every question keeps a `source` field.

### Run
```
cd E:\ppp\app
npm install                 # first time
npx prisma db push          # DB file prisma/dev.db already exists
npm run dev -- -p 3456      # port 3000 is occupied by another program on this PC
```
App: http://localhost:3456 · Scripts: `npm run seed` (wipes everything!), `npm run import -- file.csv`.

### Stack
Next.js 15 (App Router, TS) · Tailwind v4 · Prisma 6 + SQLite · no auth. In Next 15 `params`/`searchParams` are Promises. Fonts: Noto Sans Bengali.

### Structure
```
E:\ppp\
  HANDOFF.md, AGENTS.md          this file + pointer
  docs\01..06 (.md + .pdf)       plan, data sources, tech stack, exam coverage, open-data plan, learning plan
  data\questions\*.csv           1,089 AI-drafted questions (ALREADY imported into the DB)
  data\learning\<subject>\       AI-drafted learning notes (NOT in the app yet)
  app\                           the Next.js project
    prisma\schema.prisma         ExamFamily, ExamType, ExamBlueprint, Subject, Topic, Question, Attempt, AttemptQuestion, Bookmark, QuestionReport
    prisma\seed.ts               subjects/topics, 4 exam types + blueprints
    src\lib\                     db.ts, i18n.ts (bn/en dictionary, cookie `lang`, tr/nm/num helpers), scoring.ts, buildExam.ts, importQuestions.ts
    src\app\                     / , exam/[family], practice/[subject]/[topic], attempt/[id], result/[id], dashboard, saved, import, api/{attempts,bookmarks,reports,practice}
    src\components\              ExamPlayer, PracticeSession, QuestionTools, NavLinks, ThemeToggle, LangToggle, ImportForm
    src\app\globals.css          design tokens (light + dark)
    scripts\import.ts            CSV importer CLI
    public\question-template.csv CSV template
```

### What works (all tested via scripted requests; screenshots checked for home/exam/result/mobile)
- Home → exam family (BCS, Bank, NTRCA, Grade 11–20) → exam patterns + subjects.
- Topic practice: instant feedback, explanations, bookmark/report buttons, **saved as an attempt** (shows in history/weak topics).
- Timed **mock exam** (blueprint-based, duration scaled down when the pool is smaller than the blueprint) and timed **topic exam** (≤20 q, 36 s each, 0.25 negative). Server-side timer, autosave, auto-submit, palette, mark-for-review; **answers are never sent to the browser until submit**.
- Scoring: marks/question = `totalMarks ÷ blueprint total`; score = `correct×marks − wrong×negativeMark`. Result page: score, time, accuracy, per-subject table, filtered answer review.
- Dashboard (history, trend bars, weakest topics), Saved page (bookmarks + error reports), CSV import page.
- Bangla/English toggle (cookie), **dark mode** (`.dark` class, inline script prevents flash), mobile-first layout: bottom tab bar, exam palette as bottom sheet + sticky Submit bar. Checked at 360/390/768 px: no horizontal overflow.

### Conventions
- All UI strings through `src/lib/i18n.ts`. Bangla is default. Numbers via `num()`.
- Colours: **only semantic tokens** (`bg-surface`, `bg-surface2`, `text-fg`, `text-muted`, `border-line`, `bg-brand`, `text-brand-ink`, `bg-brand-soft`, `text-on-brand`, `bg-ok`, `bg-bad-soft`, `text-bad`, `bg-danger`, `bg-warn-solid`…). Never raw `slate-*`/`emerald-*` (would break dark mode). Careful with sed renames: an earlier sed turned `bg-emerald-500` into `bg-brand-soft0` by accident (fixed).
- Don't alter port 3000 / other programs; stop only processes you started.

---
## 4. DATA STATE

### Questions (in the DB): 1,089, all `source = ai-draft` — NOT fact-checked, math hand-solved only
bangla 132 · bd-affairs 165 · english 115 · intl-affairs 109 · science 110 · math 106 · computer 84 · geography 83 · banking 75 · mental 70 · ethics 40.
The CSV source files are in `data/questions/` (header: `subject,topic,topicBn,question,optionA,optionB,optionC,optionD,correct,explanation,difficulty,source`; importer also accepts a plain `topic`, creates missing topics, skips exact-duplicate text). Weak/duplicate questions identified by agents were already removed from the DB.
Facts the drafting agents flagged as uncertain were reported in chat only (e.g. Constitution article numbers 59/75/137, smallest district = Meherpur?, Bangladesh Bank Order year, OIC dates, Tazingdong height, Grameen Bank dates, Nasiruddin/Saogat 1918, etc.) — worth spot-checking.

### Learning notes (files only): written before the agents were killed
| Subject | notes | status |
|---|---|---|
| english | 11 + syllabus | decent coverage, ~12k words |
| bd-affairs | 15 + 2 syllabus (history/gov half and geo/economy/culture half) | good; the geo/economy half was cut off — last file may be truncated |
| math | 9 + syllabus | good, check worked examples |
| banking | 8 + syllabus | decent |
| science | 5 + syllabus | partial |
| intl-affairs | 4 + syllabus | partial; run was cut off |
| bangla | **0** | missing entirely (do first) |
| computer, ethics, geography, mental | **0** (only short `_syllabus.md`) | missing |
~45,000 words total. **None reviewed.** Before importing, open the last file of each interrupted subject and drop/finish it if truncated. Syllabus analysis files cite official sources where reachable; some official pages could not be fetched (agents noted this).

Note format to keep for new notes (importer depends on it): front matter `---` with `subject, topic, topicBn, exams, importance, minutes`; `# Bangla title`; lessons `## পাঠ N: …`; then `## মনে রাখার কৌশল`, `## পরীক্ষায় ফাঁদ ও সাধারণ ভুল`, `## সম্ভাব্য প্রশ্ন` (math/mental: `## শর্টকাট ও কৌশল`, `## অনুশীলনের জন্য প্রশ্ন`), `## উৎস`. Facts not verified are marked inline `⚠ যাচাই করুন`. `topic:` must exactly match an existing `Topic.nameEn` (e.g. "Bangla Literature", "Bangla Grammar", "Bangla Vocabulary & Idioms", "English Grammar", "English Vocabulary", "English Literature", "History & Liberation War", "Constitution & Government", "Geography & Environment of Bangladesh", "Economy & Development", "Culture & General Knowledge", "Organisations & General", "Countries & Capitals", "World History & Events", "Bangladesh & the World", "Geography", "Environment & Disaster", "Physics", "Chemistry", "Biology & Health", "Inventions & Scientists", "Computer Basics", "Internet & Networking", "Programming & Databases", "ICT in Bangladesh & Security", "Arithmetic", "Algebra & Geometry", "Number Theory & Data", "Series & Analogy", "Logical Reasoning", "Good Governance", "Banking Basics", "Bangladesh Banking System", "Economics Basics"). Verify against the DB — topics created by the importer may differ slightly.

---
## 5. KNOWN CAVEATS
- Exam patterns for **Bank (100 marks/60 min/0.25), NTRCA (100/60/0.5), Grade (100/60/0.25)** in `seed.ts` are *guesses*; BCS (200/120 min/0.5, split 35/35/30/20/10/15/15/15/15/10) is the well-known one. Always verify against the real circular.
- Subject-specific NTRCA content (by level/subject) does not exist at all yet; the plan (`docs/04`) says NTRCA needs the most extra content.
- The exam-family "N questions" counts on the home page count questions in the family's blueprint subjects.
- `package.json#prisma` config is deprecated in Prisma 6 (warning only).
- `marked` is installed with `--no-save` in `app/node_modules` (used only for building the PDFs); reinstall if needed (`npm i --no-save marked`). PDFs were produced by rendering Markdown→HTML→headless Chrome.

---
## 6. CONVERSATION LOG — what the user asked, in order (their words, lightly trimmed)
1. "first of all i try to build a bangaldesh government job preparation website, where people can prepare and test themselves to cover up topic wise exams just like the real exam. i need a plan first, then according to it i need to start building so give me the plan, structure, architecture and all kind of necessary things"
2. (interrupt) "first off all give me the plan in a .md file with all kind of stack and how to find out the previous exam data from the internet and all — give me those as pdf for understanding those. also give me .md file for all of those. dont coding the project right now"
3. "bcs, bank, ntrc and 11th - 20 grade" (answer to the exam-scope question)
4. "data collecting from the subject wise topic; if copy write issue then open source data collecting which is subject wise topic related. what you understand tell me" → then "yes" to writing the open-data plan.
5. "because this is personal project not publicly published so not to worry"
6. "is it enough for start to building the app?" → "yes running that with step by step" → then "go to step 2", "yes step 4", "do it step 5", "yes" (step 6), "do it" (step 7: CSV import).
7. "everything" (build all remaining improvement items: saved practice, timed topic exam, bookmarks, report-wrong-answer; real exam patterns were NOT done because they can't be verified).
8. "can i run the project now?" → answered with run instructions.
9. "i need to now gather lots of data for practise and exam question" → chosen: method **"Both"** (AI-drafted + web-checked), volume **~1,000** questions. Six agents wrote them; imported (1,089).
10. (mid-task) "change the ui/ux; add standard ui/ux friendly design; with dark mode" → implemented (§3).
11. "full application is mobile friendly????? mobile first or not or in tablet ???" → tested at 360/390/768, added exam bottom bar + palette sheet, enlarged tap targets.
12. (interrupted a cleanup command) "now focus on preparing the subject wise topic for learning — how to do it here??? what is the plan — what now it implement it exam preparation but before that preparation / course to prepare — give me the plan" → plan written to `docs/06-LEARNING-PLAN.md` (+ PDF) after "yes".
13. "analyze each and every topic of those exam syllabus and give me learning material by subject and then from that topic wise" → 8 parallel agents launched.
14. "how much time it will take to finish???" → estimated 15–25 min.
15. "do it one by one" → (I said I'd deliver each subject's result one at a time, offered to restart sequentially.)
16. "stop there now" → **all 8 agents stopped.**
17. "how much data it gain???" → ~45,000 words, 52 lesson notes + 10 syllabus files.
18. "if i run the project i see those new data which is for learning?" → No (not built).
19. "is the /learn seems like a learning platform … udemy …?" → explained; awaiting the user's choice.
20. "if i am continuing from here with antigravity agent then what is the procedure???"
21. **LAST PROMPT (verbatim):** "what you are doing to also doing for antigravity agent, means when i shift from here to antigravity then that agent can understand what is the last step to start working. save every context and the last prompt as well"

User preferences observed: wants step-by-step progress, short plain explanations, honest answers about what is/isn't verified; decisive ("yes", "do it"); prefers dark-mode-capable, mobile-friendly UI; does not want coding while still in planning (said so in prompt 2); personal use only.

---
## 7. FIRST MESSAGE TO SEND THE USER WHEN YOU START
"I've read HANDOFF.md. Last time we stopped with the learning notes partly written (English, Bangladesh affairs, Math, Banking mostly done; Bangla, Computer, Ethics, Geography, Mental ability missing) and the /learn section not built. Do you want the Udemy-style course layout (course → sections → lessons with sidebar and progress) or the simple reader? Then I'll build it and load the existing notes."
