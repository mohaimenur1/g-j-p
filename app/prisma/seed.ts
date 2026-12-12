import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();

// ---------- Subjects & topics ----------
const subjects: Record<string, { bn: string; en: string; topics: [string, string, string][] }> = {
  bangla: { bn: "বাংলা ভাষা ও সাহিত্য", en: "Bangla Language & Literature", topics: [
    ["bangla-literature", "বাংলা সাহিত্য", "Bangla Literature"],
    ["bangla-grammar", "বাংলা ব্যাকরণ", "Bangla Grammar"] ] },
  english: { bn: "ইংরেজি ভাষা ও সাহিত্য", en: "English Language & Literature", topics: [
    ["english-grammar", "ইংরেজি ব্যাকরণ", "English Grammar"],
    ["english-vocabulary", "ইংরেজি শব্দভান্ডার", "English Vocabulary"] ] },
  "bd-affairs": { bn: "বাংলাদেশ বিষয়াবলি", en: "Bangladesh Affairs", topics: [
    ["bd-history", "ইতিহাস ও মুক্তিযুদ্ধ", "History & Liberation War"],
    ["bd-general", "সাধারণ জ্ঞান", "General Knowledge"] ] },
  "intl-affairs": { bn: "আন্তর্জাতিক বিষয়াবলি", en: "International Affairs", topics: [
    ["intl-orgs", "বিশ্ব সংস্থা ও সাধারণ জ্ঞান", "Organisations & General"] ] },
  geography: { bn: "ভূগোল, পরিবেশ ও দুর্যোগ ব্যবস্থাপনা", en: "Geography, Environment & Disaster", topics: [
    ["geo-general", "ভূগোল", "Geography"] ] },
  science: { bn: "সাধারণ বিজ্ঞান", en: "General Science", topics: [
    ["sci-general", "সাধারণ বিজ্ঞান", "General Science"] ] },
  computer: { bn: "কম্পিউটার ও তথ্যপ্রযুক্তি", en: "Computer & IT", topics: [
    ["computer-basics", "কম্পিউটার মৌলিক", "Computer Basics"] ] },
  math: { bn: "গাণিতিক যুক্তি", en: "Mathematical Reasoning", topics: [
    ["math-arithmetic", "পাটিগণিত", "Arithmetic"] ] },
  mental: { bn: "মানসিক দক্ষতা", en: "Mental Ability", topics: [
    ["mental-series", "ধারা ও সাদৃশ্য", "Series & Analogy"] ] },
  ethics: { bn: "নৈতিকতা, মূল্যবোধ ও সুশাসন", en: "Ethics, Values & Good Governance", topics: [
    ["ethics-governance", "সুশাসন", "Good Governance"] ] },
  banking: { bn: "ব্যাংকিং ও অর্থনীতি", en: "Banking & Economics", topics: [
    ["banking-basics", "ব্যাংকিং মৌলিক", "Banking Basics"] ] },
};

// ---------- Hand-written sample questions (source = "sample"; verify before relying) ----------
type Q = [string, string, [string, string, string, string], number, string?];
const questions: Q[] = [
  ["bangla-literature", "'গীতাঞ্জলি' কাব্যের রচয়িতা কে?", ["কাজী নজরুল ইসলাম", "রবীন্দ্রনাথ ঠাকুর", "জীবনানন্দ দাশ", "মাইকেল মধুসূদন দত্ত"], 1, "গীতাঞ্জলির জন্য রবীন্দ্রনাথ ১৯১৩ সালে নোবেল পুরস্কার পান।"],
  ["bangla-literature", "বাংলা ভাষার প্রাচীনতম নিদর্শন কোনটি?", ["চর্যাপদ", "শ্রীকৃষ্ণকীর্তন", "মনসামঙ্গল", "ময়মনসিংহ গীতিকা"], 0, "চর্যাপদ বাংলা ভাষার আদি নিদর্শন।"],
  ["bangla-literature", "'অগ্নিবীণা' কার রচনা?", ["রবীন্দ্রনাথ ঠাকুর", "জসীমউদ্দীন", "কাজী নজরুল ইসলাম", "সুকান্ত ভট্টাচার্য"], 2],
  ["bangla-literature", "'মেঘনাদবধ কাব্য' কার রচনা?", ["মাইকেল মধুসূদন দত্ত", "ভারতচন্দ্র", "কায়কোবাদ", "নবীনচন্দ্র সেন"], 0],
  ["bangla-literature", "'পদ্মা নদীর মাঝি' উপন্যাসের লেখক কে?", ["বিভূতিভূষণ বন্দ্যোপাধ্যায়", "মানিক বন্দ্যোপাধ্যায়", "শরৎচন্দ্র চট্টোপাধ্যায়", "বঙ্কিমচন্দ্র চট্টোপাধ্যায়"], 1],
  ["bangla-grammar", "'সূর্য' শব্দের সমার্থক শব্দ কোনটি?", ["রবি", "শশী", "তারা", "মেঘ"], 0],
  ["bangla-grammar", "'আলো' শব্দের বিপরীত শব্দ কোনটি?", ["আঁধার", "রোদ", "দীপ", "প্রভা"], 0],
  ["bangla-grammar", "বাংলা বর্ণমালায় স্বরবর্ণ কয়টি?", ["৯টি", "১১টি", "১০টি", "১৩টি"], 1],
  ["english-grammar", "He ___ to school every day.", ["go", "goes", "going", "gone"], 1, "Third person singular present tense takes -es."],
  ["english-grammar", "She is ___ honest woman.", ["a", "an", "the", "no article"], 1, "'honest' begins with a vowel sound."],
  ["english-grammar", "The past participle of 'write' is —", ["wrote", "writed", "written", "writing"], 2],
  ["english-grammar", "I am interested ___ music.", ["on", "at", "in", "with"], 2],
  ["english-grammar", "The plural of 'child' is —", ["childs", "childes", "children", "childrens"], 2],
  ["english-vocabulary", "Synonym of 'happy':", ["sad", "joyful", "angry", "tired"], 1],
  ["english-vocabulary", "Antonym of 'ancient':", ["old", "modern", "historic", "classic"], 1],
  ["bd-history", "বাংলাদেশের মহান বিজয় দিবস কবে?", ["২৬ মার্চ", "১৬ ডিসেম্বর", "২১ ফেব্রুয়ারি", "১৭ এপ্রিল"], 1, "১৯৭১ সালের ১৬ ডিসেম্বর পাকিস্তানি বাহিনী আত্মসমর্পণ করে।"],
  ["bd-history", "ভাষা আন্দোলনের শহীদ দিবস কবে?", ["২১ ফেব্রুয়ারি", "২৬ মার্চ", "১৫ আগস্ট", "৭ মার্চ"], 0, "১৯৫২ সালের ২১ ফেব্রুয়ারি।"],
  ["bd-history", "মুজিবনগর সরকার শপথ গ্রহণ করে কবে?", ["২৬ মার্চ ১৯৭১", "১০ এপ্রিল ১৯৭১", "১৭ এপ্রিল ১৯৭১", "১৬ ডিসেম্বর ১৯৭১"], 2, "মেহেরপুরের বৈদ্যনাথতলায় (মুজিবনগর)।"],
  ["bd-history", "বাংলাদেশের সংবিধান কার্যকর হয় কবে?", ["৪ নভেম্বর ১৯৭২", "১৬ ডিসেম্বর ১৯৭২", "২৬ মার্চ ১৯৭২", "১০ জানুয়ারি ১৯৭২"], 1, "৪ নভেম্বর ১৯৭২ গৃহীত, ১৬ ডিসেম্বর ১৯৭২ কার্যকর।"],
  ["bd-general", "বাংলাদেশে বিভাগের সংখ্যা কয়টি?", ["৭টি", "৮টি", "৯টি", "৬টি"], 1, "২০১৫ সালে ময়মনসিংহ অষ্টম বিভাগ হয়।"],
  ["bd-general", "বাংলাদেশে জেলার সংখ্যা কয়টি?", ["৬০টি", "৬৪টি", "৬৮টি", "৭০টি"], 1],
  ["bd-general", "বিশ্বের বৃহত্তম ম্যানগ্রোভ বন কোনটি?", ["সুন্দরবন", "লাউয়াছড়া", "মধুপুর", "রাতারগুল"], 0],
  ["bd-general", "পদ্মা সেতু যানবাহনের জন্য উন্মুক্ত হয় —", ["২০২০ সালে", "২০২১ সালে", "২০২২ সালে", "২০২৩ সালে"], 2, "২৫ জুন ২০২২।"],
  ["intl-orgs", "জাতিসংঘের সদর দপ্তর কোথায়?", ["জেনেভা", "নিউইয়র্ক", "প্যারিস", "লন্ডন"], 1],
  ["intl-orgs", "জাতিসংঘ প্রতিষ্ঠিত হয় কত সালে?", ["১৯৪৫", "১৯৪৭", "১৯৩৯", "১৯৫০"], 0],
  ["intl-orgs", "বিশ্ব স্বাস্থ্য সংস্থা (WHO)-এর সদর দপ্তর কোথায়?", ["নিউইয়র্ক", "জেনেভা", "রোম", "ভিয়েনা"], 1],
  ["intl-orgs", "জাপানের রাজধানী কোনটি?", ["ওসাকা", "কিয়োটো", "টোকিও", "নাগাসাকি"], 2],
  ["geo-general", "বিশ্বের বৃহত্তম মহাসাগর কোনটি?", ["আটলান্টিক", "ভারত", "প্রশান্ত", "উত্তর"], 2],
  ["geo-general", "বাংলাদেশের বৃহত্তম সমুদ্র সৈকত কোনটি?", ["কুয়াকাটা", "কক্সবাজার", "পতেঙ্গা", "টেকনাফ"], 1],
  ["geo-general", "অস্ট্রেলিয়ার রাজধানী কোনটি?", ["সিডনি", "মেলবোর্ন", "ক্যানবেরা", "পার্থ"], 2],
  ["sci-general", "স্বর্ণের রাসায়নিক প্রতীক কোনটি?", ["Ag", "Au", "Fe", "Gd"], 1],
  ["sci-general", "ভিটামিন C-এর অভাবে কোন রোগ হয়?", ["রাতকানা", "স্কার্ভি", "রিকেটস", "বেরিবেরি"], 1],
  ["sci-general", "কোষের 'পাওয়ার হাউস' কোনটি?", ["নিউক্লিয়াস", "মাইটোকন্ড্রিয়া", "রাইবোসোম", "গলগি বডি"], 1],
  ["sci-general", "বায়ুমণ্ডলে সবচেয়ে বেশি পরিমাণে থাকে কোন গ্যাস?", ["অক্সিজেন", "নাইট্রোজেন", "কার্বন ডাই-অক্সাইড", "আর্গন"], 1, "প্রায় ৭৮%।"],
  ["sci-general", "বলের SI একক কোনটি?", ["জুল", "নিউটন", "ওয়াট", "প্যাসকেল"], 1],
  ["computer-basics", "CPU-এর পূর্ণরূপ কী?", ["Central Processing Unit", "Central Program Unit", "Control Processing Unit", "Computer Processing Unit"], 0],
  ["computer-basics", "১ বাইট = কত বিট?", ["৪", "৮", "১৬", "১০"], 1],
  ["computer-basics", "কম্পিউটারের জনক কে?", ["চার্লস ব্যাবেজ", "আলান টুরিং", "বিল গেটস", "জন নিউম্যান"], 0, "চার্লস ব্যাবেজকে কম্পিউটারের জনক বলা হয়।"],
  ["computer-basics", "RAM কোন ধরনের মেমোরি?", ["অস্থায়ী (Volatile)", "স্থায়ী", "শুধু পঠনযোগ্য", "সেকেন্ডারি"], 0],
  ["math-arithmetic", "২০০-এর ১৫% কত?", ["২০", "৩০", "৪০", "২৫"], 1],
  ["math-arithmetic", "১৬৯-এর বর্গমূল কত?", ["১২", "১৩", "১৪", "১৫"], 1],
  ["math-arithmetic", "১০, ২০, ৩০-এর গড় কত?", ["১০", "২০", "৩০", "২৫"], 1],
  ["math-arithmetic", "১০০ টাকায় কিনে ১২০ টাকায় বিক্রি করলে লাভ কত %?", ["১০%", "২০%", "১২%", "২২%"], 1],
  ["math-arithmetic", "৪০ কে ৩:৫ অনুপাতে ভাগ করলে ছোট অংশ কত?", ["১২", "১৫", "২০", "২৫"], 1],
  ["mental-series", "ধারাটি পূরণ করো: ২, ৪, ৮, ১৬, ?", ["২০", "২৪", "৩২", "৬৪"], 2],
  ["mental-series", "ধারাটি পূরণ করো: ৩, ৬, ৯, ১২, ?", ["১৪", "১৫", "১৮", "১৬"], 1],
  ["mental-series", "পাখি : ওড়া :: মাছ : ?", ["হাঁটা", "সাঁতার", "দৌড়", "লাফ"], 1],
  ["ethics-governance", "টেকসই উন্নয়ন লক্ষ্যমাত্রা (SDG) কয়টি?", ["১০টি", "১৫টি", "১৭টি", "২০টি"], 2],
  ["ethics-governance", "ACC-এর পূর্ণরূপ কী?", ["Anti-Corruption Commission", "Administrative Control Council", "Anti-Crime Commission", "Anti-Corruption Court"], 0],
  ["banking-basics", "ATM-এর পূর্ণরূপ কী?", ["Automated Teller Machine", "Automatic Transfer Machine", "Auto Teller Money", "Advanced Teller Machine"], 0],
  ["banking-basics", "বাংলাদেশের কেন্দ্রীয় ব্যাংক কোনটি?", ["সোনালী ব্যাংক", "বাংলাদেশ ব্যাংক", "জনতা ব্যাংক", "কৃষি ব্যাংক"], 1],
  ["banking-basics", "বাংলাদেশের মুদ্রার নাম কী?", ["রুপি", "টাকা", "রিয়াল", "ডলার"], 1],
];

// ---------- Generated arithmetic (verified by code) ----------
function genMath(n: number): Q[] {
  const out: Q[] = [];
  const rnd = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
  for (let i = 0; i < n; i++) {
    const kind = i % 3;
    let text = "", ans = 0;
    if (kind === 0) { const a = rnd(11, 60), b = rnd(11, 60); text = `${a} × ${b} = ?`; ans = a * b; }
    else if (kind === 1) { const p = [10, 20, 25, 40, 50][rnd(0, 4)], base = rnd(2, 20) * 20; text = `${base}-এর ${p}% কত?`; ans = (base * p) / 100; }
    else { const a = rnd(100, 999), b = rnd(100, 999); text = `${a} + ${b} = ?`; ans = a + b; }
    const set = new Set<number>([ans]);
    while (set.size < 4) set.add(ans + rnd(-9, 9) * (kind === 1 ? 1 : 2) || ans + 7);
    const opts = [...set].sort(() => Math.random() - 0.5);
    out.push(["math-arithmetic", text, opts.map(String) as [string, string, string, string], opts.indexOf(ans), `সঠিক উত্তর ${ans}`]);
  }
  return out;
}

// ---------- Exam patterns (INDICATIVE: edit to match the real circular) ----------
const families = [
  { slug: "bcs", bn: "বিসিএস", en: "BCS" },
  { slug: "bank", bn: "ব্যাংক", en: "Bank" },
  { slug: "ntrca", bn: "এনটিআরসিএ", en: "NTRCA" },
  { slug: "grade", bn: "১১–২০ গ্রেড", en: "Grade 11–20" },
];
const exams = [
  { fam: "bcs", slug: "bcs-prelim", bn: "বিসিএস প্রিলিমিনারি", en: "BCS Preliminary", min: 120, marks: 200, neg: 0.5,
    bp: { bangla: 35, english: 35, "bd-affairs": 30, "intl-affairs": 20, geography: 10, science: 15, computer: 15, math: 15, mental: 15, ethics: 10 } },
  { fam: "bank", slug: "bank-mcq", bn: "ব্যাংক এমসিকিউ", en: "Bank MCQ", min: 60, marks: 100, neg: 0.25,
    bp: { bangla: 15, english: 25, math: 25, mental: 10, "bd-affairs": 8, "intl-affairs": 5, computer: 4, banking: 8 } },
  { fam: "ntrca", slug: "ntrca-general", bn: "এনটিআরসিএ (সাধারণ)", en: "NTRCA (General)", min: 60, marks: 100, neg: 0.5,
    bp: { bangla: 20, english: 20, math: 20, science: 10, "bd-affairs": 10, "intl-affairs": 5, computer: 10, mental: 5 } },
  { fam: "grade", slug: "grade-mcq", bn: "১১–২০ গ্রেড এমসিকিউ", en: "Grade 11–20 MCQ", min: 60, marks: 100, neg: 0.25,
    bp: { bangla: 25, english: 25, math: 25, "bd-affairs": 15, science: 5, mental: 5 } },
];

async function main() {
  await db.attemptQuestion.deleteMany(); await db.attempt.deleteMany();
  await db.question.deleteMany(); await db.examBlueprint.deleteMany(); await db.examType.deleteMany();
  await db.examFamily.deleteMany(); await db.topic.deleteMany(); await db.subject.deleteMany();

  const subjId: Record<string, string> = {}, topicId: Record<string, string> = {};
  for (const [slug, s] of Object.entries(subjects)) {
    const sub = await db.subject.create({ data: { slug, nameBn: s.bn, nameEn: s.en } });
    subjId[slug] = sub.id;
    for (const [ts, bn, en] of s.topics) {
      const t = await db.topic.create({ data: { slug: ts, nameBn: bn, nameEn: en, subjectId: sub.id } });
      topicId[ts] = t.id;
    }
  }
  const all = [...questions, ...genMath(24)];
  for (const [topic, text, o, correct, explanation] of all) {
    await db.question.create({ data: { topicId: topicId[topic], text, optionA: o[0], optionB: o[1], optionC: o[2], optionD: o[3], correct, explanation, source: "sample" } });
  }
  const famId: Record<string, string> = {};
  for (const f of families) famId[f.slug] = (await db.examFamily.create({ data: { slug: f.slug, nameBn: f.bn, nameEn: f.en } })).id;
  for (const e of exams) {
    const et = await db.examType.create({ data: { familyId: famId[e.fam], slug: e.slug, nameBn: e.bn, nameEn: e.en, durationMin: e.min, totalMarks: e.marks, negativeMark: e.neg } });
    for (const [s, count] of Object.entries(e.bp)) await db.examBlueprint.create({ data: { examTypeId: et.id, subjectId: subjId[s], count } });
  }
  console.log(`Seeded ${Object.keys(subjects).length} subjects, ${all.length} questions, ${exams.length} exam types.`);
}
main().finally(() => db.$disconnect());
