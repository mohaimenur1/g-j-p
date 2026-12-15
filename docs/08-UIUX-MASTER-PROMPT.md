# MASTER PROMPT: Improve the UI/UX and Learning Experience of My Bangladesh Govt-Job Exam-Prep Website

(Converted on 2026-12-15 from the user's "Korean-learning website" master prompt. Korean/language-skill parts were replaced with exam-prep equivalents. Give this whole file to Claude Code or Antigravity as the prompt.)

---

## 1. Project overview

I already have a working exam-prep website (Next.js 15 App Router + TypeScript, Tailwind v4, Prisma 6 + SQLite, no auth) in `E:\ppp\app`. Read `E:\ppp\AGENTS.md` first — it is the single source of truth (rules, state, data, history).

I want you to **analyze and improve its existing UI/UX, learning experience, visual design and interactions**. This is an improvement of the existing website. **Do not build a new application or redesign from scratch.**

Inspiration (combine, do not copy; create one original, cohesive identity):
1. **Duolingo** – learning path, streak, daily goal, progress, motivating but controlled gamification, completion celebrations.
2. **Busuu** – structured courses, levels, clear objectives, professional dashboard, "what next" guidance.
3. **Memrise / Anki** – flashcards, spaced repetition, memory tricks, short sessions.
4. **A real exam simulator** (timed MCQ with palette, negative marking, review) – exam-day realism and clear feedback with explanations.

## 2. Product vision and learning philosophy

Purpose: help me **pass BCS Preliminary, Bank (MCQ), NTRCA and Grade 11–20 exams**. I am a single user, personal use only. Language: Bangla first, English toggle. Prefer short plain explanations, honest labelling of what is verified and what is not (all notes/questions are `ai-draft`, unreviewed).

Priorities (replace the language-skill priorities of the original):

| Priority | Skill / feature | Notes |
|---|---|---|
| Primary | **Learning notes** (`/learn`) | topic-wise lessons with how-to-solve, memory tricks, traps |
| Primary | **Practice & quizzes** | instant feedback, explanations, end-of-lesson quiz |
| Primary | **Mock / timed exams** | exam-like pattern, negative marking, review |
| Primary | **Retention** | review queue (missed questions), spaced repetition, flashcards |
| Supporting | Weak-topic analytics, bookmarks, reports | dashboard |
| Optional | Personal notes per lesson, flashcards authoring | **must never block progress** |

Optional-feature rules (analogue of the "writing is optional" rule): personal notes, search and any extra activity must never be required to complete a lesson, unlock the next lesson, or count toward a mandatory daily goal. Only the lesson quiz (≥70%) completes a lesson, with the existing manual "mark complete" fallback kept.

Not applicable here: listening/speaking/audio/microphone. Do not add them.

## 3. Hybrid design direction

- Friendly and motivating (Duolingo): lesson path, rounded cards, streak, daily goal, subtle celebration on passing a quiz/stage.
- Structured and professional (Busuu): subject → stage → lesson hierarchy, clear objectives, always show "where am I / what next".
- Memorable (Memrise): flashcards for facts that are pure memory (author↔work, year↔event, acronyms), spaced repetition.
- Exam-real (simulator): calm, distraction-free exam screen; palette; clear result analytics.

Avoid excessive gamification, clutter, unnecessary animation libraries.

## 4. What already exists (analyse, do not rebuild)

- `/learn` Udemy-style course (file-based notes in `data/learning/<subject>/`, 94+ lessons, 11 subjects), search, per-lesson personal notes, topic-wise subject pages `/learn/<subject>`, lesson quiz (≥70% completes), stage card (3 stages per subject), stage tests `/learn/<subject>/test/<1-3>`, weekly test `/learn/weekly`.
- Practice by topic, timed topic exam, timed mock exam by blueprint, result page, dashboard (history, trend, weakest topics), saved/bookmarks/reports, CSV import.
- Bangla/English toggle, dark mode with semantic colour tokens only, mobile-first layout (bottom tab bar).
- Progress/quiz/notes/stage badges live in browser `localStorage` (not DB).

## 5. Core modules to improve

1. **Home / Dashboard**: current stage per subject, "continue learning", daily goal, streak, weekly activity, recommended next lesson/test, weakest topics. One clear next action; do not show everything.
2. **Learn**: course overview → subject page → lesson reader. Clear objective, estimated time, curriculum sidebar/drawer, progress, completion state, Prev/Next.
3. **Lesson page**: notes → how to solve → memory tricks → traps → questions → quiz → my notes. Consider tabs/collapsible sections for long lessons.
4. **Practice & exams**: consistent look, clearer feedback, explanation-first review.
5. **Retention**: review queue from missed questions (already stored in `learn-missed`), flashcards, spaced repetition.
6. **Progress**: lesson / stage / subject completion, quiz scores, stage badges, streak, weekly summary.

## 6. Visual design system

One consistent language. Use only the existing **semantic tokens** (`bg-surface`, `bg-surface2`, `text-fg`, `text-muted`, `border-line`, `bg-brand`, `bg-brand-soft`, `text-on-brand`, `bg-warn-soft`, `bg-bad-soft`…) — never raw `slate-*`/`emerald-*` (breaks dark mode). Respect the existing brand colour; no new competing colours. Bangla typography (Noto Sans Bengali): comfortable line-height and spacing, tables readable on mobile. Standardise buttons, cards, progress bars, lesson indicators, tabs, badges, empty/loading/error states, focus and disabled states.

## 7. Responsive and accessibility

Desktop, laptop, tablet, mobile (mobile is first-class). No horizontal overflow (check long Bangla tables), touch targets ≥ 44px, keyboard navigation, visible focus, sufficient contrast in light and dark, semantic elements.

## 8. Technical preservation rules

Keep: Next.js 15 App Router, Tailwind v4, Prisma/SQLite schema, existing routes and API contracts, file-based lessons, dark-mode tokens, Bangla/English i18n (`src/lib/i18n.ts`), existing components (`LessonProgress`, `LessonQuiz`, `LearnTest`, `PracticeSession`, `ExamPlayer`, …). Do not: add dependencies without asking, change DB schema without approval, rebuild working features, remove functionality, run `npm run seed` (wipes all data), commit/push unless asked, kill processes you did not start (port 3000 is another program; app runs on 3456). Do not invent backend progress features: progress is in localStorage today; **DB-backed progress/streaks would need schema changes — identify and ask for approval first.**

## 9. Mandatory workflow

### Phase 1 — Inspect, analyse, plan ONLY
Inspect the project (structure, routing, styling, components, existing learning flows, dashboard, progress persistence, responsive behaviour, accessibility). Do **not** modify, create or delete files, install anything, change routes/APIs/DB, or commit. Run only safe read-only commands.

Deliver a report with:
1. Architecture overview. 2. Design-system overview. 3. Page/module assessment. 4. UI/UX problems. 5. Learning-experience problems. 6. Reusable components. 7. Components to improve. 8. New components needed. 9. Visual direction. 10. Page-by-page proposals. 11. Learning-flow proposals. 12. Responsive improvements. 13. Accessibility improvements. 14. Dependencies and risks. 15. Effort estimate. 16. Phased roadmap. 17. Success criteria per phase.
For every proposed change: what is wrong/missing, why it matters, what to change, which page/component, whether a new component is needed, how it improves preparation.

**Stop and wait for my explicit approval.**

### Phase 2 — Implement (only after approval)
Incrementally, following the approved roadmap; reuse existing components; keep all existing behaviour; test each phase (type-check, load every affected route, check mobile 360/390/768 px and dark mode); fix regressions before continuing. After each phase report: completed changes, modified/new components, features preserved, tests performed, issues, remaining tasks. Update `AGENTS.md` (§1, §2, §4, §7) after each phase.

## 10. Suggested priority order for the roadmap

1. **Foundation** – design-system audit, spacing/typography, buttons/cards/navigation, responsive fixes.
2. **Core learning** – dashboard, course/subject/lesson pages, lesson quiz and stage UI.
3. **Retention** – review queue, flashcards, spaced repetition.
4. **Motivation & progress** – daily goal, streak, weekly summary, achievements, learning history.
5. **Final polish** – animations, accessibility, loading/empty/error states, cross-device testing, performance.

(Suggested order only — not permission to start implementing.)

## 11. Final expected experience

A professionally designed, consistent exam-prep platform: structured like Busuu, motivating like Duolingo, memorable like Memrise, realistic like an exam simulator — built on the existing architecture, mobile-first, Bangla-first, honest about unverified content, and genuinely useful for passing BCS / Bank / NTRCA / Grade 11–20 exams.

**Final instruction:** start by understanding the existing website, then present the analysis and roadmap. Do not change anything until I approve.
