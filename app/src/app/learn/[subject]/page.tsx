import Link from "next/link";
import { notFound } from "next/navigation";
import { marked } from "marked";
import { db } from "@/lib/db";
import { getLang } from "@/lib/i18n";
import { STAGES, SUBJECTS, loadLessons, sectionsOf, stageIndex } from "@/lib/learn";
import { LessonList, ProgressBar, StageCard } from "@/components/LessonProgress";

export const dynamic = "force-dynamic";

// Sections shown as one-tap cheat-sheet panels on the topic-wise page.
const PANELS: { match: string[]; bn: string; en: string }[] = [
  { match: ["সমাধানের কৌশল", "শর্টকাট ও কৌশল"], bn: "কীভাবে সমাধান করবে", en: "How to solve" },
  { match: ["মনে রাখার কৌশল"], bn: "মনে রাখার কৌশল", en: "Memory tricks" },
  { match: ["পরীক্ষায় ফাঁদ ও সাধারণ ভুল"], bn: "ফাঁদ ও সাধারণ ভুল", en: "Traps & common mistakes" },
];

export default async function SubjectPage({ params }: { params: Promise<{ subject: string }> }) {
  const lang = await getLang();
  const bn = lang === "bn";
  const { subject } = await params;
  const s = SUBJECTS[subject];
  const list = loadLessons().filter((l) => l.subject === subject);
  if (!s || list.length === 0) notFound();

  // group by topic, keeping file order
  const groups = new Map<string, typeof list>();
  for (const l of list) groups.set(l.topic || l.titleBn, [...(groups.get(l.topic || l.titleBn) ?? []), l]);

  const topics = await db.topic.findMany({ where: { nameEn: { in: [...groups.keys()] } }, include: { subject: true, _count: { select: { questions: true } } } });
  const topicBy = new Map(topics.map((t) => [t.nameEn, t]));
  const panelsBy = new Map<string, ({ p: (typeof PANELS)[number]; html: string } | null)[]>();
  for (const l of list) {
    const secs = sectionsOf(l.body);
    panelsBy.set(l.id, await Promise.all(PANELS.map(async (p) => {
      const found = secs.filter((x) => p.match.includes(x.heading));
      if (!found.length) return null;
      return { p, html: await marked.parse(found.map((f) => f.md).join("\n"), { gfm: true }) };
    })));
  }
  const items = list.map((x) => ({ id: x.id, href: `/learn/${x.subject}/${x.slug}`, title: x.title, minutes: x.minutes }));

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/learn" className="text-sm text-muted hover:text-fg">{bn ? "← সব কোর্স" : "← All courses"}</Link>
      <h1 className="mt-3 text-2xl font-bold md:text-3xl">{bn ? s.bn : s.en}</h1>
      <p className="mt-1 text-sm text-muted">{bn ? "টপিক অনুযায়ী পড়ো — প্রতিটি পাঠে কীভাবে সমাধান করবে, মনে রাখার কৌশল ও ফাঁদ এক জায়গায়।" : "Study topic by topic — solving method, memory tricks and traps for every lesson in one place."}</p>
      <div className="mt-3 rounded-lg border border-warn bg-warn-soft px-3 py-2 text-xs text-warn">
        {bn ? "⚠ এআই-খসড়া, যাচাই করা হয়নি। ⚠ চিহ্নিত তথ্য আলাদাভাবে মিলিয়ে নাও।" : "⚠ Unreviewed AI draft. Double-check items marked ⚠."}
      </div>
      <div className="mt-3"><StageCard subject={subject} testLabel={bn ? "ধাপ-পরীক্ষা দাও" : "Take stage test"} passedLabel={bn ? "পাস" : "passed"} title={bn ? "তুমি এখন কোন ধাপে" : "Where you are"} doneLabel={bn ? "সম্পন্ন" : "done"} currentLabel={bn ? "এখন এখানে" : "you are here"}
        stages={STAGES.map((st, k) => ({ label: bn ? st.bn : st.en, ids: list.filter((_, i) => stageIndex(i, list.length) === k).map((x) => x.id) }))} /></div>
      <div className="mt-3 overflow-hidden rounded-xl border bg-surface p-3">
        <ProgressBar ids={items.map((i) => i.id)} label={bn ? "{n}/{t} সম্পন্ন" : "{n}/{t} done"} />
      </div>

      <div className="mt-6 grid gap-6">
        {[...groups.entries()].map(([topicName, ls]) => {
          const t = topicBy.get(topicName);
          return (
            <section key={topicName}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold">{topicName}</h2>
                {t && t._count.questions > 0 && (
                  <Link href={`/practice/${t.subject.slug}/${t.slug}`} className="rounded-lg bg-brand px-3 py-1.5 text-xs font-medium text-on-brand">
                    {bn ? `অনুশীলন (${t._count.questions})` : `Practise (${t._count.questions})`}
                  </Link>
                )}
              </div>
              <div className="mt-2 grid gap-3">
                {ls.map((l) => {
                  const panels = panelsBy.get(l.id) ?? [];
                  return (
                    <article key={l.id} className="rounded-xl border bg-surface p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-semibold">{l.title}</h3>
                          <div className="text-xs text-muted">{l.minutes} {bn ? "মিনিট" : "min"}{l.importance ? ` · ${l.importance}` : ""}</div>
                        </div>
                        <Link href={`/learn/${l.subject}/${l.slug}`} className="shrink-0 rounded-lg border px-3 py-1.5 text-sm hover:bg-surface2">{bn ? "পড়ো →" : "Read →"}</Link>
                      </div>
                      <div className="mt-3 grid gap-2">
                        {panels.map((x) => x && (
                          <details key={x.p.bn} className="rounded-lg border bg-surface2">
                            <summary className="cursor-pointer px-3 py-2 text-sm font-medium">{bn ? x.p.bn : x.p.en}</summary>
                            <div className="md-body px-3 pb-3" dangerouslySetInnerHTML={{ __html: x.html }} />
                          </details>
                        ))}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <details className="mt-6 overflow-hidden rounded-xl border bg-surface">
        <summary className="cursor-pointer px-3 py-2.5 text-sm font-medium">{bn ? "সব পাঠের তালিকা" : "All lessons"}</summary>
        <LessonList items={items} minLabel={bn ? "মিনিট" : "min"} />
      </details>
    </div>
  );
}
