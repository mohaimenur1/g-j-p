# Open Data Collection Plan — Subject → Topic

> **Status:** planning document. Licences listed are *candidates to verify* on each source's own page before use.
> This is not legal advice; get a Bangladesh lawyer's review before launch, especially before charging money.

## 1. Principle
Copyright protects **expression** (exact question wording, explanations, compiled books), not **facts**.
So: collect **facts** from open/public sources → **write our own MCQs and explanations** → human-verify → store source + licence.

## 2. Licence policy
| Licence | Use? | Condition |
|---|---|---|
| Public domain / CC0 | ✔ | None (still record source) |
| CC BY | ✔ | Attribute the source |
| CC BY-SA | ✔ with care | Attribute; derived text may need to stay share-alike → prefer using only the *facts*, in our own words |
| CC BY-NC / NC-SA (e.g. Khan Academy) | ✘ | Non-commercial only; we may monetise later |
| ND (no derivatives) | ✘ | Cannot adapt |
| No licence stated / "all rights reserved" | ✘ | Get written permission or skip |
| Government publications | Check | Read the site's reuse/copyright notice; facts and statistics are generally safe to restate |

**Every question stores:** `source`, `sourceUrl`, `licence`, `author` (writer), `reviewer`, `status`, `lastReviewed`.

## 3. Topic tree (draft, from typical syllabi — confirm against each official syllabus)
### Shared general subjects (used by BCS, Bank, NTRCA, Grade 11–20)
| Subject | Topics |
|---|---|
| Bangla language | Grammar (sandhi, samas, pratyay, karak, bibhakti), vocabulary (synonym, antonym, one-word), idioms & proverbs, spelling, translation, comprehension |
| Bangla literature | Medieval (Charyapada, Mangalkavya, Vaishnava), Modern poets & writers, Tagore, Nazrul, novels, drama, literary awards |
| English language | Grammar (tense, voice, narration, preposition, article), vocabulary, idioms, comprehension, translation |
| English literature | Major authors & works, literary terms, periods |
| Bangladesh affairs | History (pre-1947, Language Movement, 1971 Liberation War), Constitution, government & institutions, economy, geography, culture, current affairs |
| International affairs | World organisations, important treaties, countries & capitals, world geography, current affairs, conflicts |
| Geography, environment, disaster | Bangladesh & world geography, climate change, disasters, environment treaties |
| General science | Physics, chemistry, biology basics, everyday science, inventions |
| Computer & IT | Hardware/software, internet, networks, security, ICT in Bangladesh |
| Math reasoning | Arithmetic, percentages, ratio, profit/loss, algebra, geometry, data interpretation |
| Mental ability | Series, analogy, coding-decoding, puzzles, direction, logic |
| Ethics & good governance | Ethics, values, governance concepts, e-governance, SDGs |

### Family-specific
| Family | Extra topics |
|---|---|
| Bank | Banking basics, Bangladesh Bank & monetary policy, financial terms, accounting basics, economy, English/math emphasis |
| NTRCA | Subject content by level (Bangla, English, math, science, ICT, social science, Islamic studies, etc.), teaching & education basics |
| Grade 11–20 | Easier-difficulty general subjects, Bangladesh basics, simple math/English; typing/computer tasks for some posts |

## 4. Source map per subject (verify every licence)
| Subject | Candidate open sources | Notes |
|---|---|---|
| Bangla literature | Bangla Wikisource, Bangla Wikipedia | Older works may be public domain depending on author's death date — check |
| Bangla grammar | Bangla Wikipedia; our own authored rules | Grammar rules are facts; write own examples |
| English language | Wiktionary, Project Gutenberg, Wikipedia | Mostly PD / CC BY-SA |
| Bangladesh affairs | Wikipedia; bdlaws.minlaw.gov.bd (laws, Constitution); BBS statistics; national web portal | Check government reuse terms |
| International affairs | Wikipedia, Wikidata (CC0), UN & World Bank open data | World Bank data is open (CC BY) |
| Science | OpenStax (CC BY), CK-12, Wikipedia | Avoid NC sources |
| Geography/environment | Wikidata, NASA/USGS, UN data, Wikipedia | Generally open |
| Computer & IT | OpenStax, Wikipedia, official docs | Generally open |
| Math & mental ability | **Self-generated** by script + authored | No copyright issue; verify answers programmatically |
| Education/NTRCA subjects | NCTB textbooks (syllabus alignment), OpenStax | Check NCTB reuse terms; use syllabus topics, write own questions |
| Banking & economy | Bangladesh Bank publications, Wikipedia, World Bank | Check Bangladesh Bank reuse notice |
| Existing question datasets | Kaggle, Hugging Face, GitHub | Only if licence is explicit and compatible |

## 5. Collection pipeline
```
1 Syllabus → topic tree (DB)
2 Per topic: gather facts from approved open sources (log URL + licence)
3 Draft MCQs (human or AI-assisted) in our own words, 1 fact → 1 question, 4 options, 1 correct
4 Write a short explanation + cite the fact's source
5 Reviewer #1 verifies answer against 2 independent references
6 Status: DRAFT → REVIEWED → PUBLISHED
7 Publish; users can "report a problem"; fix wrong keys fast
8 Quarterly re-review for current-affairs topics
```
**Quality rules:** one unambiguous correct answer; plausible distractors; no trick wording; Bangla spelling checked;
difficulty tagged 1–3; question not copied from any copyrighted paper.

## 6. Using past papers safely
Use past papers **only** to learn: topic weightage, difficulty, style. Do not copy their text or a publisher's explanations.
If you do want specific official papers published as-is ("43rd BCS Preliminary"), confirm the exam body permits it or obtain written permission.

## 7. Targets
| Phase | Target |
|---|---|
| Week 0–2 | Topic tree finalised; source & licence register created |
| Week 2–6 | ~500 verified questions (Grade 11–20 + BCS general) |
| Launch | ~1,500–2,000 verified, growing to 3,000–4,000 across all families |
Roles: 1 content lead, 3–5 subject writers (paid per verified question), 1–2 reviewers.

## 8. Tools (planned, not built yet)
CSV template for bulk import; source/licence register spreadsheet; script-generated math questions; admin review queue.

CSV columns:
`family, subject, topic, question, optionA, optionB, optionC, optionD, correct, explanation, difficulty, source, sourceUrl, licence, author, reviewer, status`

## 9. Open items to confirm
1. Licence/reuse text of each source (record the date checked).
2. Whether NCTB and Bangladesh Bank allow derived use.
3. Final syllabi per exam (BPSC, NTRCA, each bank, each Grade 11–20 circular).
4. Legal review before monetising.
