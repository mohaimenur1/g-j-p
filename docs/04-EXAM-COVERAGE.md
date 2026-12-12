# Exam Coverage — BCS, Bank, NTRCA, Grade 11–20

> Exam patterns (marks, duration, negative marking, syllabus) **change between circulars and between organisations**.
> Numbers below are *typical/indicative* and must be confirmed on each official circular before they go into the platform.
> The platform stores patterns in the database (editable by admin), so a change never needs a code deploy.

## 1. The four exam families
| Family | Who sits it | Typical stages | Official body (verify) |
|---|---|---|---|
| **BCS** (cadre) | Graduates seeking Class-1 cadre posts | MCQ Preliminary → Written → Viva | BPSC |
| **Bank** | Graduates; per-bank recruitment (Bangladesh Bank, state-owned banks, Krishi Bank etc.) | MCQ → Written (some) → Viva | Each bank / Bangladesh Bank |
| **NTRCA** | Teacher candidates for non-government schools/colleges/madrasas | Registration exam: MCQ → Written → Viva, by level | NTRCA |
| **Grade 11–20** (non-cadre) | Mostly SSC/HSC/Degree holders applying to ministries, departments, DPE, police, railway, etc. | MCQ and/or written → Viva; sometimes practical (typing/computer) for clerical posts | Each organisation, usually applying via Teletalk |

**Grade note:** Bangladesh's national pay scale has 20 grades. Grades 11–16 are non-cadre officer/staff posts (clerks, assistants, etc.);
grades 17–20 are support staff posts. Higher grade number = simpler exam and lower qualification. Each circular states its own grade and pattern.

## 2. Subjects needed per family
| Subject / area | BCS | Bank | NTRCA | Grade 11–20 |
|---|:-:|:-:|:-:|:-:|
| Bangla language & literature | ✔ | ✔ (varies) | ✔ | ✔ |
| English language | ✔ | ✔ | ✔ | ✔ |
| Bangladesh affairs | ✔ | ✔ | ✔ | ✔ |
| International affairs | ✔ | ✔ | ✔ | ✔ (light) |
| General science | ✔ | ✔ | ✔ | ✔ |
| Computer & IT | ✔ | ✔ | ✔ | ✔ |
| Geography, environment & disaster | ✔ | – | ✔ | ✔ (light) |
| Mathematical reasoning / arithmetic | ✔ | ✔ (heavy) | ✔ | ✔ |
| Mental ability / analytical reasoning | ✔ | ✔ | ✔ | ✔ |
| Ethics, values & good governance | ✔ | – | – | – |
| Banking, finance & economics | – | ✔ | – | – |
| **Subject-specific content** (e.g. Physics, Bangla, ICT, Islamic studies, by NTRCA level/subject) | – | – | ✔ (core) | – |
| Typing / practical computer skills | – | – | – | ✔ (some posts) |

## 3. What this means for the build
### Data model additions
- `ExamFamily` (BCS, BANK, NTRCA, GRADE) → has many `ExamType` (e.g. "BCS Preliminary", "Bangladesh Bank AD", "NTRCA Level-3 Secondary", "Grade 16 – Office Assistant").
- `ExamType` carries: duration, total marks, negative mark, pass mark, **grade** (for GRADE family), **level/subject** (for NTRCA).
- `Question` ↔ `ExamFamily` many-to-many tag, so one good Bangla grammar question serves all four families.
- `Subject` gets a `kind`: GENERAL (shared) or SPECIALISED (NTRCA subject content, banking).
- `ExamBlueprint` stays per `ExamType` → subject → count, with optional difficulty mix.

### Product structure
- Home → choose your exam: **BCS · Bank · NTRCA · Grade 11–20**
- Each family page: syllabus, pattern, practice by topic, mock tests, previous papers, circular links.
- NTRCA adds a **level + subject picker** before practice.
- Grade 11–20 adds a **grade picker** (e.g. 11–13, 14–16, 17–20) mapping to difficulty and subject weights.

### Content volume (the real workload)
| Family | Minimum viable questions (launch) |
|---|---|
| BCS | 1,500 (10 subjects × ~150) |
| Bank | 1,000 (heavy math, English, banking) |
| NTRCA | 1,500+ (general + subject-specific per level — the largest set) |
| Grade 11–20 | 800 (mostly shared with the above, plus easier difficulty) |
Because general subjects are shared via tagging, real unique content is roughly **3,000–4,000 questions** for a credible launch.

## 4. Recommended launch order
1. **Grade 11–20 + BCS general subjects** first (shared content, biggest audience, largest pool of past papers).
2. **Bank** second (adds math/English drill and banking topics).
3. **NTRCA** third (needs the most subject-specific content and a level/subject picker).
Launching all four at once is possible but multiplies content effort by ~3×; a staged launch gets real user feedback earlier.

## 5. Where to confirm each pattern
BCS → BPSC circular · Bank → that bank's circular · NTRCA → NTRCA circular/syllabus · Grade 11–20 → the hiring organisation's circular (usually linked from its Teletalk portal).
See `02-DATA-SOURCES-PREVIOUS-EXAMS` for details on finding these.
