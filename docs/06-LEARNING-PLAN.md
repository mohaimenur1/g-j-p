# Learning Layer Plan — Learn before you practise

> Status: **plan only, nothing built yet.** Decisions marked *(assumed)* are my defaults because the four questions were not answered; change any of them.

## 1. Goal
Add a **study step before practice**: subject → topic → short lessons → quick check → practice → timed test → mock exam.

```
Learn  →  Quick check  →  Practice  →  Topic test  →  Mock exam
(notes)   (3–5 MCQs)      (all Qs)     (timed)        (full)
```
Today the app has Practice, Topic exams and Mock exams. The missing layer is **Learn**.

## 2. What the learner sees
- **/learn:** choose exam (BCS, Bank, NTRCA, Grade) → subject → topic. Each topic lists its lessons and a progress state: *not started / learning / strong*.
- **Lesson reader:** a 5–10 minute note with key facts, tables, timelines, memory tricks and "common exam traps". Buttons: *Mark as done*, *Take quick check*. Works on phone, supports dark mode.
- **Quick check:** 3–5 questions from the existing question bank, tagged to the lesson.
- **Study plan (/plan):** pick exam + number of days + hours per day → a daily to-do list weighted by the exam blueprint, weak topics first once results exist.
- **Dashboard:** adds *mastery per topic* = lesson progress + practice accuracy.

## 3. Lesson style by subject
| Subject type | Lesson style |
|---|---|
| Bangladesh affairs, International, Geography | Fact sheets, timelines, tables, must-memorise lists |
| Bangla, English | Rules with examples, then exception lists |
| Math, Mental ability | Formula sheet, one worked example per method, shortcuts |
| Science, Computer | Concept summary, definitions, units/symbols tables |
| Banking, Ethics | Glossary, how institutions connect, key laws |

Scale: ~45 topics × 3–6 lessons = **150–250 lessons**.

## 4. Data model additions
```
Lesson(id, topicId, title, order, minutes, bodyMarkdown, source)
LessonProgress(lessonId, status, completedAt)
LessonQuestion(lessonId, questionId)        -- quick check + link from a question's explanation back to its lesson
StudyPlan(id, examTypeId, days, hoursPerDay, startDate)
StudyPlanItem(planId, day, topicId, lessonId?, done)
Flashcard(id, topicId, front, back)         -- phase 6
```

## 5. Content production
Same method as the question bank: parallel agents, one group of subjects each, writing lessons from knowledge and checking uncertain facts on the web; each lesson stores its `source`. Lessons are written as Markdown files and loaded by an importer (like the CSV importer).
**Risk:** AI-written notes can contain wrong facts. Spot-check Bangladesh-affairs dates, constitutional articles, and any number.

## 6. Build order
| Step | Deliverable |
|---|---|
| 1 | DB tables, lesson importer, `/learn` pages, lesson reader |
| 2 | **Pilot lessons** for 3 subjects (Bangladesh affairs, Bangla, English) to test the format |
| 3 | Quick checks, progress tracking, mastery on the dashboard |
| 4 | Lessons for the remaining 8 subjects |
| 5 | Study plan generator |
| 6 | Flashcards + spaced revision; lesson links in answer explanations |

## 7. Decisions
| # | Question | Default *(assumed)* |
|---|---|---|
| 1 | Lesson language | Bangla only, matching the questions |
| 2 | Depth | Short revision notes (~5 min per lesson) |
| 3 | Plan lengths | 30 / 60 / 90 days |
| 4 | First round | 3-subject pilot, then the rest |
