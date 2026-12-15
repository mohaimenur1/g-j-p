import Link from "next/link";
import { getLang, num } from "@/lib/i18n";
import { EXAMS, SUBJECTS, groupBySubject, loadLessons } from "@/lib/learn";
import { ContinueLink, LessonList, ProgressBar } from "@/components/LessonProgress";

export const dynamic = "force-dynamic";

export default async function Learn({ searchParams }: { searchParams: Promise<{ exam?: string; q?: string }> }) {
  const lang = await getLang();
  const bn = lang === "bn";
  const { exam = "all", q = "" } = await searchParams;
  const query = q.trim().toLowerCase();
  const all = loadLessons().filter((l) => exam === "all" || l.exams.includes(exam));
  const groups = groupBySubject(all);
  const hits = query
    ? all.flatMap((l) => {
        const hay = l.body.toLowerCase();
        const inTitle = l.title.toLowerCase().includes(query);
        const at = hay.indexOf(query);
        if (!inTitle && at < 0) return [];
        const from = Math.max(0, at - 50);
        const snippet = at >= 0 ? (from > 0 ? "…" : "") + l.body.slice(from, at + query.length + 90).replace(/[#*|>\-]+/g, " ").replace(/\s+/g, " ").trim() + "…" : "";
        return [{ l, snippet, score: (inTitle ? 2 : 0) + (at >= 0 ? 1 : 0) }];
      }).sort((a, b) => b.score - a.score)
    : [];
  const items = all.map((l) => ({ id: l.id, href: `/learn/${l.subject}/${l.slug}`, title: l.title, minutes: l.minutes }));
  const total = all.reduce((s, l) => s + l.minutes, 0);

  return (
    <div>
      <h1 className="text-3xl font-bold">{bn ? "শিখুন" : "Learn"}</h1>
      <p className="mt-1 text-muted">
        {bn ? "বিষয় ও টপিক অনুযায়ী সংক্ষিপ্ত রিভিশন নোট — একটি একটি করে পড়ো, শেষ হলে চিহ্ন দাও।" : "Short revision notes by subject and topic — read one by one and mark each complete."}
      </p>
      <div className="mt-3 rounded-lg border border-warn bg-warn-soft px-3 py-2 text-sm text-warn">
        {bn ? "⚠ সব নোট এআই-খসড়া, এখনো যাচাই করা হয়নি। পরীক্ষার আগে পাঠ্যবইয়ের সঙ্গে মিলিয়ে নাও।" : "⚠ All notes are unreviewed AI drafts. Verify against textbooks before the exam."}
      </div>

      <Link href="/learn/weekly" className="mt-4 flex items-center justify-between rounded-xl border bg-surface p-3 hover:bg-surface2">
        <span><span className="block font-semibold">{bn ? "সাপ্তাহিক পরীক্ষা" : "Weekly test"}</span><span className="text-sm text-muted">{bn ? "গত ৭ দিনে শেখা পাঠ থেকে ২০টি প্রশ্ন, ১৫ মিনিট" : "20 questions from lessons of the last 7 days, 15 minutes"}</span></span>
        <span aria-hidden>→</span>
      </Link>

      <form action="/learn" className="mt-4 flex gap-2">
        {exam !== "all" && <input type="hidden" name="exam" value={exam} />}
        <input name="q" defaultValue={q} type="search" placeholder={bn ? "সব পাঠে খোঁজো… (যেমন: সন্ধি, ফারাক্কা, ভিটামিন)" : "Search all lessons… (e.g. sandhi, Farakka, vitamin)"} className="min-w-0 flex-1 rounded-lg border bg-surface px-3 py-2 text-sm" />
        <button className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-on-brand hover:bg-brand-strong">{bn ? "খোঁজো" : "Search"}</button>
      </form>

      <div className="mt-4 flex flex-wrap gap-2">
        {EXAMS.map((e) => (
          <Link key={e.slug} href={e.slug === "all" ? "/learn" : `/learn?exam=${e.slug}`}
            className={`rounded-full border px-3.5 py-1.5 text-sm ${exam === e.slug ? "bg-brand-soft font-semibold text-brand-ink" : "text-muted hover:bg-surface2"}`}>
            {bn ? e.bn : e.en}
          </Link>
        ))}
      </div>

      <div className="mt-3 text-sm text-muted">
        {num(all.length, lang)} {bn ? "টি পাঠ" : "lessons"} · {num(groups.length, lang)} {bn ? "টি বিষয়" : "subjects"} · ≈ {num(Math.round(total / 60 * 10) / 10, lang)} {bn ? "ঘণ্টা" : "hours"}
      </div>

      {query && (
        <section className="mt-5">
          <h2 className="text-lg font-semibold">{bn ? "খোঁজার ফল" : "Search results"}: “{q}” — {num(hits.length, lang)}</h2>
          {hits.length === 0 && <p className="mt-2 text-muted">{bn ? "কিছু পাওয়া যায়নি।" : "Nothing found."}</p>}
          <ul className="mt-3 grid gap-2">
            {hits.slice(0, 40).map(({ l, snippet }) => (
              <li key={l.id}>
                <Link href={`/learn/${l.subject}/${l.slug}`} className="block rounded-xl border bg-surface p-3 hover:bg-surface2">
                  <div className="text-xs text-muted">{SUBJECTS[l.subject] ? (bn ? SUBJECTS[l.subject].bn : SUBJECTS[l.subject].en) : l.subject}</div>
                  <div className="font-semibold text-brand-ink">{l.title}</div>
                  {snippet && <div className="mt-1 text-sm text-muted">{snippet}</div>}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!query && <ContinueLink items={items} label={bn ? "যেখানে ছিলে সেখান থেকে চালিয়ে যাও" : "Continue where you left off"} />}

      {groups.length === 0 && <p className="mt-6 text-muted">{bn ? "এই পরীক্ষার জন্য এখনো নোট নেই।" : "No notes for this exam yet."}</p>}

      {!query && <div className="mt-6 grid gap-4">
        {groups.map(({ subject, items: ls }) => {
          const s = SUBJECTS[subject];
          const its = ls.map((l) => ({ id: l.id, href: `/learn/${l.subject}/${l.slug}`, title: l.title, minutes: l.minutes }));
          return (
            <section key={subject} className="overflow-hidden rounded-xl border bg-surface">
              <div className="border-b p-4">
                <div className="flex items-center justify-between gap-2"><h2 className="text-lg font-semibold">{s ? (bn ? s.bn : s.en) : subject}</h2><Link href={`/learn/${subject}`} className="rounded-lg border px-2.5 py-1 text-xs hover:bg-surface2">{bn ? "টপিক অনুযায়ী ও কৌশল" : "Topics & tricks"}</Link></div>
                <ProgressBar ids={its.map((i) => i.id)} label={bn ? "{n}/{t} সম্পন্ন" : "{n}/{t} done"} />
              </div>
              <LessonList items={its} minLabel={bn ? "মিনিট" : "min"} />
            </section>
          );
        })}
      </div>}
    </div>
  );
}
