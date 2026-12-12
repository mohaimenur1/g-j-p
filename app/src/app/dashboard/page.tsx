import Link from "next/link";
import { db } from "@/lib/db";
import { getLang, nm, num, tr } from "@/lib/i18n";
import { computeResult, loadAttempt } from "@/lib/scoring";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const lang = await getLang();
  const ids = await db.attempt.findMany({ orderBy: { startedAt: "desc" }, select: { id: true } });
  const attempts = (await Promise.all(ids.map((i) => loadAttempt(i.id)))).filter((a) => a !== null);

  const history = attempts.map((a) => {
    const r = computeResult(a);
    const pct = r.maxScore ? Math.round((r.score / r.maxScore) * 100) : 0;
    return { a, r, pct, done: !!a.submittedAt };
  });
  const done = history.filter((h) => h.done);

  // Weak topics across all submitted exams
  const topics = new Map<string, { topic: (typeof attempts)[number]["questions"][number]["question"]["topic"]; right: number; wrong: number }>();
  for (const { r } of done) {
    for (const { aq, status } of r.rows) {
      if (status === "skipped") continue;
      const t = aq.question.topic;
      const e = topics.get(t.id) ?? { topic: t, right: 0, wrong: 0 };
      if (status === "correct") e.right++; else e.wrong++;
      topics.set(t.id, e);
    }
  }
  const weak = [...topics.values()]
    .filter((t) => t.right + t.wrong >= 2)
    .map((t) => ({ ...t, acc: Math.round((t.right / (t.right + t.wrong)) * 100) }))
    .sort((x, y) => x.acc - y.acc)
    .slice(0, 5);

  const pcts = done.map((h) => h.pct);
  const avg = pcts.length ? Math.round(pcts.reduce((s, x) => s + x, 0) / pcts.length) : 0;
  const best = pcts.length ? Math.max(...pcts) : 0;
  const recent = done.slice(0, 10).reverse();

  return (
    <div>
      <h1 className="text-3xl font-bold">{tr("dashboard", lang)}</h1>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {[[tr("examsTaken", lang), num(done.length, lang)], [tr("avgScore", lang), `${num(avg, lang)}%`], [tr("bestScore", lang), `${num(best, lang)}%`]].map(([k, v]) => (
          <div key={k} className="rounded-xl border bg-surface p-4">
            <div className="text-sm text-muted">{k}</div>
            <div className="text-3xl font-bold text-brand-ink">{v}</div>
          </div>
        ))}
      </div>

      {recent.length > 0 && (
        <>
          <h2 className="mt-8 text-xl font-semibold">{tr("trend", lang)}</h2>
          <div className="mt-3 flex h-40 items-end gap-2 rounded-xl border bg-surface p-4">
            {recent.map(({ a, pct }) => (
              <Link key={a.id} href={`/result/${a.id}`} className="flex h-full flex-1 flex-col justify-end" title={`${a.title}: ${pct}%`}>
                <div className="mb-1 text-center text-xs text-muted">{num(pct, lang)}</div>
                <div className="rounded-t bg-ok" style={{ height: `${Math.max(pct, 2)}%` }} />
              </Link>
            ))}
          </div>
        </>
      )}

      <h2 className="mt-8 text-xl font-semibold">{tr("weakTopics", lang)}</h2>
      <p className="text-sm text-muted">{tr("weakHint", lang)}</p>
      <div className="mt-3 grid gap-2">
        {weak.length === 0 && <div className="text-muted">{tr("noHistory", lang)}</div>}
        {weak.map((w) => (
          <div key={w.topic.id} className="flex items-center justify-between rounded-xl border bg-surface p-4">
            <div>
              <div className="font-medium">{nm(w.topic, lang)}</div>
              <div className="text-sm text-muted">{num(w.right, lang)}/{num(w.right + w.wrong, lang)} · {num(w.acc, lang)}%</div>
            </div>
            <Link href={`/practice/${w.topic.subject.slug}/${w.topic.slug}`} className="rounded-lg bg-brand px-4 py-2 text-sm text-on-brand hover:bg-brand-strong">
              {tr("practiceNow", lang)}
            </Link>
          </div>
        ))}
      </div>

      <h2 className="mt-8 text-xl font-semibold">{tr("history", lang)}</h2>
      <div className="mt-3 grid gap-2">
        {history.length === 0 && <div className="text-muted">{tr("noHistory", lang)}</div>}
        {history.map(({ a, r, pct, done: d }) => (
          <div key={a.id} className="flex items-center justify-between rounded-xl border bg-surface p-4">
            <div>
              <div className="font-medium">{a.title}</div>
              <div className="text-sm text-muted">
                {a.startedAt.toLocaleString(lang === "bn" ? "bn-BD" : "en-GB")}
                {d ? ` · ${num(Number.isInteger(r.score) ? r.score : r.score.toFixed(2), lang)} / ${num(r.maxScore, lang)} (${num(pct, lang)}%)` : ` · ${tr("inProgress", lang)}`}
              </div>
            </div>
            <Link href={d ? `/result/${a.id}` : `/attempt/${a.id}`} className="text-sm text-brand-ink hover:underline">
              {d ? tr("viewResult", lang) : tr("continueExam", lang)}
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
