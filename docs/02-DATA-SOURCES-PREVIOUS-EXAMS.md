# Finding Previous Exam Data (Question Papers) — Guide

> **Important:** Search results gathered while preparing this document were thin and mostly aggregator sites.
> Treat every URL below as a **starting point to verify yourself**; websites change, and I could not confirm
> which official sites currently host downloadable past papers.
> Do not assume "public on the internet" means "free to republish".

## 1. Official sources (most trustworthy)
| Body | Website (verify) | What to look for |
|---|---|---|
| Bangladesh Public Service Commission (BPSC) — BCS & non-cadre | bpsc.gov.bd | Circulars, syllabus, exam pattern, results, sometimes question archives |
| Directorate of Primary Education (DPE) | dpe.gov.bd | Primary teacher circulars, syllabus, notices |
| NTRCA | ntrca.gov.bd | Non-govt teacher registration exam circulars, syllabus, results |
| Teletalk job portals | alljobs.teletalk.com.bd and per-organisation `*.teletalk.com.bd` | Official application portals, circular PDFs, admit-card/result notices |
| Bangladesh Bank & other banks | bb.org.bd, each bank's career page | Circulars and exam pattern |
| Ministry/Department sites | e.g. mopa.gov.bd, teachers.gov.bd | Circulars, syllabus PDFs |

**Use official sites for:** exam pattern, marks, duration, negative marking, syllabus — these define your blueprints.

## 2. Secondary sources (for question content — check rights)
- **Newspaper job pages** (Prothom Alo, bdnews24, etc.) — circulars and sometimes paper analysis.
- **Job-circular aggregators** (e.g. bdgovtjob.net, ezjobsbangla.com) — convenient but often wrong dates; always confirm on the official notice.
- **Coaching centres / book publishers** (BCS guide books, online academies) — contain solved past papers with explanations, but are **copyrighted**.
- **Facebook/YouTube prep groups and Telegram** — unreliable, frequently contain wrong answer keys.
- **University libraries / past candidates** — scanned papers; ask permission.

## 3. Legal & ethical rules (read before copying anything)
1. The *questions of a public exam* may be public record, but **solutions, explanations, and compiled collections by publishers are copyrighted**.
2. Do not scrape or republish a coaching site's solved question bank.
3. Safe approach: (a) take the official question text from the exam body or a PDF you have the right to use,
   (b) **write your own answer explanations**, (c) credit the source (e.g. "43rd BCS Preliminary").
4. Where unsure, **contact the publisher/owner and get written permission** or a licence.
5. Consider consulting a Bangladesh lawyer before launch, especially before charging money.

## 4. Practical workflow to build the question bank
1. **Collect** — download official PDFs/photos of past papers into a `raw/` folder, one folder per exam & year.
2. **Digitise** — if scanned: OCR (Tesseract with `ben` language data, or Google Drive/Docs OCR). Bangla OCR is imperfect → manual proofreading required.
3. **Structure** into a CSV with columns:
   `exam, year, subject, topic, question, optionA, optionB, optionC, optionD, correct(A-D), explanation, difficulty, source`
4. **Verify answers** — use at least two independent references; official answer keys where published; flag disputed ones.
5. **Tag** each question with subject → topic (e.g. Bangladesh Affairs → Liberation War).
6. **Review** — second person checks 100% of questions before publishing; mark status `DRAFT → REVIEWED → PUBLISHED`.
7. **Import** into the platform with the admin bulk-import tool.
8. **Feedback loop** — "Report a problem" button; fix wrong keys fast (wrong answers destroy trust).

## 5. Writing your own questions
- Hire/recruit subject-matter volunteers (recent BCS cadres, university students) and pay per verified question.
- Use past papers only as a **pattern guide** (style, difficulty, topic weight), and write fresh questions.
- Target at launch: ~50 questions per topic for the top ~10 topics = 500 questions minimum viable.
- AI can draft questions/explanations, but **every one must be human-verified** (facts about Bangladesh history, law, and current affairs are easy to get wrong).

## 6. Keeping data fresh
- Current Affairs/Bangladesh Affairs go stale: add `validUntil` / `lastReviewed` fields and review quarterly.
- Re-check every new circular for pattern changes (marks, negative marking, syllabus).

## 7. Suggested search queries (Google/Bing)
- `BCS preliminary question paper 4Xth pdf` / `বিসিএস প্রিলিমিনারি প্রশ্ন ও সমাধান`
- `site:bpsc.gov.bd question` , `site:bpsc.gov.bd syllabus`
- `প্রাথমিক সহকারী শিক্ষক নিয়োগ পরীক্ষা প্রশ্ন` , `site:dpe.gov.bd`
- `NTRCA গণবিজ্ঞপ্তি সিলেবাস` , `site:ntrca.gov.bd`
- `ব্যাংক নিয়োগ পরীক্ষা প্রশ্ন ব্যাংক` (check each bank's own site)
