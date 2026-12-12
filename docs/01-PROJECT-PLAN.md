# BD Govt Job Prep Platform — Project Plan

## 1. Vision
A website where candidates for Bangladesh government jobs (BCS, Bank, Primary/Secondary teacher, NTRCA, etc.) can
**prepare topic-wise** and **test themselves in real-exam conditions** (timed, negative marking, same subject mix),
then see exactly where they are weak.

## 1a. Exam scope (confirmed)
Launch scope covers four families: **BCS, Bank, NTRCA, and Grade 11–20 non-cadre jobs**. See `04-EXAM-COVERAGE` for patterns, subject matrix, content volume and launch order.

## 2. Target users
| Role | Needs |
|---|---|
| Candidate | Practice by topic, timed mock exams, score analysis, answer review with explanation, progress tracking |
| Admin / content editor | Add/import questions, build exams, review quality, publish |

## 3. How a real exam is mirrored
Each **Exam Type** is defined by: duration, total marks, negative marking and a **blueprint** (questions per subject).

Example — BCS Preliminary (verify the latest circular before publishing numbers):
- 200 MCQ, 200 marks, 2 hours, 0.5 negative mark per wrong answer
- Subjects: Bangla Language & Literature, English Language & Literature, Bangladesh Affairs, International Affairs,
  Geography/Environment/Disaster Management, General Science, Computer & IT, Mathematical Reasoning, Mental Ability,
  Ethics/Values & Good Governance

### Practice modes
1. **Topic practice** — untimed, instant answer + explanation (learning mode)
2. **Topic exam** — timed, result at the end
3. **Full mock** — generated from the blueprint, full duration, negative marking, rank/percentile
4. **Previous-year paper** — fixed paper (e.g. "43rd BCS Preliminary")

## 4. Feature roadmap
### Phase 1 — MVP (4–6 weeks solo)
- Subject → Topic browsing; topic practice; timed exams; negative marking
- Question palette, mark-for-review, auto-submit at timeout, resume after refresh
- Result page: score, correct/wrong/skipped, per-subject breakdown, full review with explanations
- Bangla + English UI, mobile-first
- Register/login, dashboard with attempt history
### Phase 2
- Admin panel + CSV bulk import, question review workflow
- Bookmarks, weak-topic recommendations, leaderboard/percentile, daily quiz, streaks
### Phase 3
- Job circular feed (links to official notices), PDF notes/model tests
- Premium plans with bKash/Nagad payment, PWA/offline, Android app, AI-generated explanations (human-reviewed)

## 5. Milestones
| Week | Deliverable |
|---|---|
| 0 | Content plan, 300–500 seed questions collected, design wireframes |
| 1 | Project setup, DB schema, auth, seed data |
| 2 | Subject/topic browsing, practice mode |
| 3 | Exam player (timer, palette, flag, autosave) |
| 4 | Scoring, results, review, dashboard |
| 5 | Admin import, polish, Bangla fonts, mobile testing |
| 6 | Beta with 20–50 real candidates, feedback, deploy |

## 6. Risks
| Risk | Mitigation |
|---|---|
| **Question content quality/volume** (biggest risk) | Start with a small, verified set; reviewer workflow; user "report error" button |
| Copyright of guide-book/coaching content | Use official papers + own-authored questions (see Data Sources doc) |
| Cheating / answer leaks | Answer keys never sent to browser before submit |
| Slow on cheap phones / weak internet | Small bundles, SSR, autosave, PWA later |
| Outdated exam patterns | Keep blueprints in DB (editable), re-check every circular |

## 7. Success metrics
Weekly active candidates, mock exams completed per user, average score improvement across attempts,
question error-report rate, 7-day retention.

## 8. Monetisation (later)
Free core practice; premium = unlimited full mocks, detailed analytics, leaderboards, PDF notes.
