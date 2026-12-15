# Tutor-style preparation plan (adapted from the user's "Korean tutor" prompt)

The user supplied a long prompt for a language tutor (staged curriculum, lesson structure, quizzes, progress tracking, advance only on mastery). This file converts it to **this project** (Bangladesh govt-job exam prep: BCS, Bank, NTRCA, Grade 11–20). The app cannot hold a live conversation, so the structure lives in `/learn`; a live "tutor" session can happen in chat with Claude.

## Mapping
| Prompt idea | In this project |
|---|---|
| Stages 1–6 | **3 stages per subject**, lessons split by order: Stage 1 Foundations, Stage 2 Core, Stage 3 Exam-ready (`STAGES`, `stageIndex()` in `app/src/lib/learn.ts`) |
| "Which stage am I in?" | Stage card on `/learn/<subject>`: current stage = first stage with unfinished lessons |
| Lesson structure (review → objectives → new content → practice → quiz → feedback → homework) | Lesson page: notes → **সমাধানের কৌশল** (how to solve) → মনে রাখার কৌশল → ফাঁদ → সম্ভাব্য প্রশ্ন → **end-of-lesson quiz** → my notes |
| Advance only when understanding is shown | Quiz ≥ **70%** (`PASS_PCT`) marks the lesson complete; best score is kept and shown in the list. Manual "Mark complete" stays as a fallback |
| Weekly short test / stage test | **Step 3 (not built)** |
| Spaced repetition / revisit weak areas | **Step 4 (not built)** — wrong quiz answers → review queue |
| Progress report after each lesson | **Step 5 (not built)** — result summary + next target |
| Listening / speaking / reading / writing | Not applicable to these subjects (only English could use reading/writing practice later) |
| Live corrections, role-play | Only in chat with Claude, not in the app |

## Steps (one by one)
1. **DONE** Lesson quiz + mastery (≥70% completes the lesson) + per-subject stage card.
2. **DONE** After the quiz: score, correct count, missed questions with your answer vs correct answer + explanation, tip to re-read the "how to solve" section, next-lesson link; misses saved for step 4.
3. **DONE** Weekly test (`/learn/weekly`) and stage test (`/learn/<subject>/test/<1-3>`): timed, answers hidden until submit, >=70% passes; stage "passed" badge in the stage card.
4. Review queue (spaced repetition) from wrongly answered questions.
5. Study plan (30/60/90 days) tying lessons to dates.

## Caveats
- Quiz questions come from the **topic** (several lessons share one topic, e.g. Bangla Grammar ×5), so a quiz is not specific to one lesson.
- Progress, quiz scores and notes are in the browser's localStorage (per browser/device).
- Questions are AI drafts, not fact-checked.
