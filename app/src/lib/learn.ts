import fs from "node:fs";
import path from "node:path";

// Notes live outside the app: E:\ppp\data\learning\<subject>\NN-*.md
const ROOT = path.join(process.cwd(), "..", "data", "learning");

export const SUBJECTS: Record<string, { bn: string; en: string; order: number }> = {
  bangla: { bn: "বাংলা ভাষা ও সাহিত্য", en: "Bangla Language & Literature", order: 1 },
  english: { bn: "ইংরেজি", en: "English", order: 2 },
  math: { bn: "গণিত", en: "Mathematics", order: 3 },
  "mental": { bn: "মানসিক দক্ষতা", en: "Mental Ability", order: 4 },
  "bd-affairs": { bn: "বাংলাদেশ বিষয়াবলি", en: "Bangladesh Affairs", order: 5 },
  "intl-affairs": { bn: "আন্তর্জাতিক বিষয়াবলি", en: "International Affairs", order: 6 },
  geography: { bn: "ভূগোল ও পরিবেশ", en: "Geography & Environment", order: 7 },
  science: { bn: "সাধারণ বিজ্ঞান", en: "General Science", order: 8 },
  computer: { bn: "কম্পিউটার ও ICT", en: "Computer & ICT", order: 9 },
  ethics: { bn: "নৈতিকতা ও সুশাসন", en: "Ethics & Good Governance", order: 10 },
  banking: { bn: "ব্যাংকিং ও অর্থনীতি", en: "Banking & Economics", order: 11 },
};

export type Lesson = {
  subject: string;
  slug: string; // file name without .md
  id: string; // subject/slug
  topic: string; // Topic.nameEn
  title: string;
  titleBn: string;
  exams: string[];
  importance: string;
  minutes: number;
  body: string; // markdown without front matter and without the H1
};

function parse(subject: string, file: string): Lesson | null {
  const raw = fs.readFileSync(path.join(ROOT, subject, file), "utf8").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) return null;
  const fm: Record<string, string> = {};
  for (const line of m[1].split("\n")) {
    const i = line.indexOf(":");
    if (i > 0) fm[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  let body = m[2].trim();
  let title = fm.topicBn || file;
  const h1 = body.match(/^#\s+(.+)\n?/);
  if (h1) { title = h1[1].trim(); body = body.slice(h1[0].length).trim(); }
  const exams = (fm.exams ?? "").replace(/[\[\]]/g, "").split(",").map((s) => s.trim()).filter(Boolean);
  const slug = file.replace(/\.md$/, "");
  return {
    subject, slug, id: `${subject}/${slug}`, topic: fm.topic ?? "", title, titleBn: fm.topicBn ?? title,
    exams, importance: fm.importance ?? "", minutes: Number(fm.minutes) || 5, body,
  };
}

/** Reads every note from disk on each call (small, local, always fresh). */
export function loadLessons(): Lesson[] {
  if (!fs.existsSync(ROOT)) return [];
  const out: Lesson[] = [];
  for (const subject of fs.readdirSync(ROOT)) {
    const dir = path.join(ROOT, subject);
    if (!fs.statSync(dir).isDirectory()) continue;
    for (const f of fs.readdirSync(dir).sort()) {
      if (!/^\d.*\.md$/.test(f)) continue; // skips _syllabus*.md
      const l = parse(subject, f);
      if (l) out.push(l);
    }
  }
  return out;
}

export function groupBySubject(lessons: Lesson[]) {
  const map = new Map<string, Lesson[]>();
  for (const l of lessons) map.set(l.subject, [...(map.get(l.subject) ?? []), l]);
  return [...map.entries()]
    .sort((a, b) => (SUBJECTS[a[0]]?.order ?? 99) - (SUBJECTS[b[0]]?.order ?? 99))
    .map(([subject, items]) => ({ subject, items }));
}

export const EXAMS = [
  { slug: "all", bn: "সব", en: "All" },
  { slug: "bcs", bn: "বিসিএস", en: "BCS" },
  { slug: "bank", bn: "ব্যাংক", en: "Bank" },
  { slug: "ntrca", bn: "এনটিআরসিএ", en: "NTRCA" },
  { slug: "grade", bn: "গ্রেড ১১–২০", en: "Grade 11–20" },
];

/** Split a lesson body into its '## ' sections (heading -> markdown). */
export function sectionsOf(body: string): { heading: string; md: string }[] {
  const out: { heading: string; md: string }[] = [];
  let cur: { heading: string; md: string } | null = null;
  for (const line of body.split('\n')) {
    const m = line.match(/^##\s+(.+)$/);
    if (m) { cur = { heading: m[1].trim(), md: '' }; out.push(cur); }
    else if (cur) cur.md += line + '\n';
  }
  return out;
}

export const STAGES = [
  { n: 1, bn: 'ধাপ ১: ভিত্তি', en: 'Stage 1: Foundations' },
  { n: 2, bn: 'ধাপ ২: মূল প্রস্তুতি', en: 'Stage 2: Core' },
  { n: 3, bn: 'ধাপ ৩: পরীক্ষা-প্রস্তুতি', en: 'Stage 3: Exam-ready' },
];
/** Lessons of a subject are split into 3 stages by order (index 0-based of n lessons). */
export function stageIndex(i: number, n: number) { return Math.min(2, Math.floor((i * 3) / Math.max(1, n))); }
export const PASS_PCT = 70;
