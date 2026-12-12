import { db } from "./db";

/** Minimal RFC-4180 CSV parser: quotes, escaped quotes, newlines inside quotes, BOM. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], cell = "", inQ = false;
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQ) {
      if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else inQ = false; }
      else cell += c;
    } else if (c === '"') inQ = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      if (row.some((x) => x.trim() !== "")) rows.push(row);
      row = [];
    } else cell += c;
  }
  row.push(cell);
  if (row.some((x) => x.trim() !== "")) rows.push(row);
  return rows;
}

export type ImportReport = { added: number; duplicates: number; topicsCreated: number; errors: { line: number; message: string }[] };

const norm = (s: string) => s.trim().toLowerCase();
const REQUIRED = ["subject", "topic", "question", "optiona", "optionb", "optionc", "optiond", "correct"];

function parseCorrect(v: string): number {
  const s = v.trim().toUpperCase();
  if ("ABCD".includes(s) && s.length === 1) return "ABCD".indexOf(s);
  if (["1", "2", "3", "4"].includes(s)) return Number(s) - 1;
  return -1;
}

/**
 * Columns (header row required, any order):
 *   subject, topic, question, optionA, optionB, optionC, optionD, correct (A-D or 1-4),
 *   explanation (opt), difficulty 1-3 (opt), source (opt)
 * `subject` must already exist (match by slug / Bangla / English name).
 * `topic` is matched the same way; if it does not exist it is created (optional `topicBn` column = Bangla name).
 */
export async function importQuestions(csv: string): Promise<ImportReport> {
  const report: ImportReport = { added: 0, duplicates: 0, topicsCreated: 0, errors: [] };
  const rows = parseCsv(csv);
  if (rows.length < 2) { report.errors.push({ line: 1, message: "File is empty or has no data rows" }); return report; }

  const header = rows[0].map(norm);
  const missing = REQUIRED.filter((c) => !header.includes(c));
  if (missing.length) { report.errors.push({ line: 1, message: `Missing columns: ${missing.join(", ")}` }); return report; }
  const col = (r: string[], name: string) => (r[header.indexOf(name)] ?? "").trim();

  const subjects = await db.subject.findMany({ include: { topics: true } });
  const findSubject = (v: string) => subjects.find((s) => [s.slug, s.nameBn, s.nameEn].some((x) => norm(x) === norm(v)));

  for (let i = 1; i < rows.length; i++) {
    const r = rows[i], line = i + 1;
    const err = (message: string) => report.errors.push({ line, message });

    const text = col(r, "question");
    const opts = ["optiona", "optionb", "optionc", "optiond"].map((c) => col(r, c));
    const correct = parseCorrect(col(r, "correct"));
    const subject = findSubject(col(r, "subject"));
    if (!text) { err("question is empty"); continue; }
    if (opts.some((o) => !o)) { err("one or more options are empty"); continue; }
    if (correct < 0) { err(`correct must be A-D or 1-4, got "${col(r, "correct")}"`); continue; }
    if (!subject) { err(`unknown subject "${col(r, "subject")}" (use slug or name)`); continue; }

    const topicName = col(r, "topic");
    let topic = subject.topics.find((t) => [t.slug, t.nameBn, t.nameEn].some((x) => norm(x) === norm(topicName)));
    if (!topic) {
      if (!topicName) { err("topic is empty"); continue; }
      const base = `${subject.slug}-${topicName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "topic"}`;
      let slug = base, n = 2;
      while (await db.topic.findUnique({ where: { slug } })) slug = `${base}-${n++}`;
      topic = await db.topic.create({ data: { slug, nameBn: col(r, "topicbn") || topicName, nameEn: topicName, subjectId: subject.id } });
      subject.topics.push(topic);
      report.topicsCreated++;
    }

    const exists = await db.question.findFirst({ where: { topicId: topic.id, text } });
    if (exists) { report.duplicates++; continue; }

    const d = Number(col(r, "difficulty"));
    await db.question.create({
      data: {
        topicId: topic.id, text,
        optionA: opts[0], optionB: opts[1], optionC: opts[2], optionD: opts[3],
        correct,
        explanation: col(r, "explanation") || null,
        difficulty: [1, 2, 3].includes(d) ? d : 2,
        source: col(r, "source") || "import",
      },
    });
    report.added++;
  }
  return report;
}
