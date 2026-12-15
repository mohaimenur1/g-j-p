import { getLang } from "@/lib/i18n";
import { PASS_PCT } from "@/lib/learn";
import LearnTest from "@/components/LearnTest";
import { testLabels } from "@/lib/testLabels";

export const dynamic = "force-dynamic";

export default async function WeeklyTest() {
  const bn = (await getLang()) === "bn";
  const count = 20;
  return (
    <div className="mx-auto max-w-2xl">
      <LearnTest mode="weekly" count={count} passPct={PASS_PCT}
        title={bn ? "সাপ্তাহিক পরীক্ষা" : "Weekly test"}
        intro={bn ? `গত ৭ দিনে সম্পন্ন করা পাঠগুলোর টপিক থেকে ${count}টি প্রশ্ন (কিছু না থাকলে এ পর্যন্ত সব সম্পন্ন পাঠ থেকে), ${count * 45 / 60} মিনিট।` : `${count} questions from lessons you completed in the last 7 days (or all completed lessons if none), ${count * 45 / 60} minutes.`}
        backHref="/learn" labels={testLabels(bn)} />
    </div>
  );
}
