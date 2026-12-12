import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getLang, nm, num, tr } from "@/lib/i18n";
import QuestionTools from "@/components/QuestionTools";
import { db } from "@/lib/db";
import { computeResult, loadAttempt } from "@/lib/scoring";

export const dynamic = "force-dynamic";
const LETTERS = ["A", "B", "C", "D"];
const fmt = (x: number, lang: "bn" | "en") => num(Number.isInteger(x) ? x : x.toFixed(2).replace(/\.?0+$/, ""), lang);

export default async function ResultPage({
  params, searchParams,
}: { params: Promise<{ id: string }>; searchParams: Promise<{ f?: string }> }) {
  const { id } = await params;
  const { f = "all" } = await searchParams;
  const lang = await getLang();
  const a = await loadAttempt(id);
  if (!a) notFound();
  if (!a.submittedAt) redirect(`/attempt/${id}`);

  const r = computeResult(a);
  const marked = new Set((await db.bookmark.findMany({ select: { questionId: true } })).map((b) => b.questionId));
  const toolKeys = ["bookmark", "bookmarked", "report", "reportPrompt", "reportSent"] as const;
  const toolLabels = Object.fromEntries(toolKeys.map((k) => [k, tr(k, lang)])) as Record<(typeof toolKeys)[number], string>;
  const secs = Math.round((a.submittedAt.getTime() - a.startedAt.getTime()) / 1000);
  const time = `${num(Math.floor(secs / 60), lang)}:${num(String(secs % 60).padStart(2, "0"), lang)}`;
  const attemptedN = r.correct + r.wrong;
  const accuracy = attemptedN ? Math.round((r.correct / attemptedN) * 100) : 0;

  const shown = r.rows.filter(({ aq, status }) =>
    f === "wrong" ? status === "wrong" : f === "skipped" ? status === "skipped" : f === "flagged" ? aq.flagged : true,
  );
  const filters = [["all", "fAll"], ["wrong", "fWrong"], ["skipped", "fSkipped"], ["flagged", "fFlagged"]] as const;

  return (
    <div>
      <h1 className="text-2xl font-bold">{tr("resultTitle", lang)} — {a.title}</h1>

      <div className="mt-5 grid gap-3 sm:grid-cols-4">
        <div className="rounded-xl border bg-surface p-4 sm:col-span-2">
          <div className="text-sm text-muted">{tr("scoreOf", lang)}</div>
          <div className="text-4xl font-bold text-brand-ink">{fmt(r.score, lang)} <span className="text-xl text-muted">/ {fmt(r.maxScore, lang)}</span></div>
        </div>
        <div className="rounded-xl border bg-surface p-4">
          <div className="text-sm text-muted">{tr("timeTaken", lang)}</div>
          <div className="text-2xl font-semibold">{time}</div>
        </div>
        <div className="rounded-xl border bg-surface p-4">
          <div className="text-sm text-muted">{tr("accuracy", lang)}</div>
          <div className="text-2xl font-semibold">{num(accuracy, lang)}%</div>
        </div>
      </div>
      <div className="mt-3 flex gap-3 text-sm">
        <span className="rounded-full bg-ok-soft px-3 py-1 text-brand-ink">{tr("correctN", lang)}: {num(r.correct, lang)}</span>
        <span className="rounded-full bg-bad-soft px-3 py-1 text-bad">{tr("wrongN", lang)}: {num(r.wrong, lang)} (−{fmt(r.wrong * a.negativeMark, lang)})</span>
        <span className="rounded-full bg-line px-3 py-1">{tr("skippedN", lang)}: {num(r.skipped, lang)}</span>
      </div>

      <h2 className="mt-8 text-xl font-semibold">{tr("subjectBreakdown", lang)}</h2>
      <div className="mt-3 overflow-x-auto rounded-xl border bg-surface">
        <table className="w-full text-sm">
          <thead className="bg-bg text-left">
            <tr>
              <th className="p-3">{tr("subject", lang)}</th>
              <th className="p-3">{tr("correctN", lang)}</th>
              <th className="p-3">{tr("wrongN", lang)}</th>
              <th className="p-3">{tr("skippedN", lang)}</th>
              <th className="p-3">{tr("scoreOf", lang)}</th>
            </tr>
          </thead>
          <tbody>
            {r.subjects.map((s) => (
              <tr key={s.nameEn} className="border-t">
                <td className="p-3 font-medium">{nm(s, lang)}</td>
                <td className="p-3 text-brand-ink">{num(s.correct, lang)}</td>
                <td className="p-3 text-bad">{num(s.wrong, lang)}</td>
                <td className="p-3">{num(s.skipped, lang)}</td>
                <td className="p-3">{fmt(s.score, lang)} / {fmt(s.total * r.marksPerQ, lang)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="mt-8 text-xl font-semibold">{tr("review", lang)}</h2>
      <div className="mt-3 flex gap-2 text-sm">
        {filters.map(([k, label]) => (
          <Link key={k} href={`/result/${id}?f=${k}`} className={`rounded-full border px-4 py-2 ${f === k ? "border-brand bg-brand text-on-brand" : "bg-surface"}`}>
            {tr(label, lang)}
          </Link>
        ))}
      </div>

      <div className="mt-4 grid gap-4">
        {shown.length === 0 && <div className="text-muted">{tr("nothingHere", lang)}</div>}
        {shown.map(({ aq, status }) => {
          const q = aq.question;
          const opts = [q.optionA, q.optionB, q.optionC, q.optionD];
          return (
            <div key={aq.id} className="rounded-xl border bg-surface p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="font-medium">{num(aq.order + 1, lang)}. {q.text}</div>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${status === "correct" ? "bg-ok-soft text-brand-ink" : status === "wrong" ? "bg-bad-soft text-bad" : "bg-line"}`}>
                  {tr(status === "correct" ? "correctN" : status === "wrong" ? "wrongN" : "skippedN", lang)}
                </span>
              </div>
              <div className="mt-3 grid gap-2">
                {opts.map((o, i) => {
                  const cls = i === q.correct ? "border-brand bg-brand-soft" : i === aq.selected ? "border-bad bg-bad-soft" : "border-line";
                  return (
                    <div key={i} className={`flex gap-2 rounded-lg border-2 px-3 py-2 text-sm ${cls}`}>
                      <b>{LETTERS[i]}.</b> {o}
                      {i === aq.selected && <span className="ml-auto text-xs text-muted">{tr("yourAnswer", lang)}</span>}
                    </div>
                  );
                })}
              </div>
              {aq.selected === null && <div className="mt-2 text-xs text-muted">{tr("notAnswered", lang)}</div>}
              {q.explanation && <div className="mt-3 rounded-lg bg-bg p-3 text-sm"><b>{tr("explanation", lang)}:</b> {q.explanation}</div>}
              <QuestionTools questionId={q.id} bookmarked={marked.has(q.id)} labels={toolLabels} />
            </div>
          );
        })}
      </div>

      <div className="mt-8 flex gap-3">
        {a.examType && (
          <Link href={`/exam/${a.examType.family.slug}`} className="rounded-lg bg-brand px-5 py-2 text-on-brand">{tr("retake", lang)}</Link>
        )}
        <Link href="/" className="rounded-lg border bg-surface px-5 py-2">{tr("home", lang)}</Link>
      </div>
    </div>
  );
}
