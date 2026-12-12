import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getLang, nm, num, tr } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function SubjectPage({ params }: { params: Promise<{ subject: string }> }) {
  const { subject } = await params;
  const lang = await getLang();
  const sub = await db.subject.findUnique({
    where: { slug: subject },
    include: { topics: { include: { _count: { select: { questions: true } } } } },
  });
  if (!sub) notFound();

  return (
    <div>
      <Link href="/practice" className="text-sm text-brand-ink">{tr("back", lang)}</Link>
      <h1 className="mt-2 text-3xl font-bold">{nm(sub, lang)}</h1>
      <h2 className="mt-6 text-xl font-semibold">{tr("topics", lang)}</h2>
      <div className="mt-3 grid gap-3">
        {sub.topics.map((t) => (
          <div key={t.id} className="flex items-center justify-between rounded-xl border bg-surface p-4">
            <div>
              <div className="font-medium">{nm(t, lang)}</div>
              <div className="text-sm text-muted">
                {t._count.questions ? `${num(t._count.questions, lang)} ${tr("questions", lang)}` : tr("noQuestions", lang)}
              </div>
            </div>
            {t._count.questions > 0 && (
              <Link
                href={`/practice/${sub.slug}/${t.slug}`}
                className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-on-brand hover:bg-brand-strong"
              >
                {tr("startPractice", lang)}
              </Link>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
