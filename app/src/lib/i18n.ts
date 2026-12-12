import { cookies } from "next/headers";

export type Lang = "bn" | "en";

export async function getLang(): Promise<Lang> {
  const v = (await cookies()).get("lang")?.value;
  return v === "en" ? "en" : "bn";
}

/** Pick the Bangla or English name of any record that has nameBn / nameEn. */
export function nm(o: { nameBn: string; nameEn: string }, lang: Lang) {
  return lang === "bn" ? o.nameBn : o.nameEn;
}

const dict = {
  appName: { bn: "সরকারি চাকরি প্রস্তুতি", en: "Govt Job Prep" },
  home: { bn: "হোম", en: "Home" },
  practice: { bn: "অনুশীলন", en: "Practice" },
  chooseExam: { bn: "তোমার পরীক্ষা বেছে নাও", en: "Choose your exam" },
  tagline: {
    bn: "বিষয়ভিত্তিক অনুশীলন করো, আসল পরীক্ষার মতো মডেল টেস্ট দাও।",
    en: "Practise topic by topic and take real-exam-style mock tests.",
  },
  examPatterns: { bn: "পরীক্ষার ধরন", en: "Exam patterns" },
  subjects: { bn: "বিষয়সমূহ", en: "Subjects" },
  topics: { bn: "টপিকসমূহ", en: "Topics" },
  questions: { bn: "প্রশ্ন", en: "questions" },
  minutes: { bn: "মিনিট", en: "min" },
  marks: { bn: "নম্বর", en: "marks" },
  negative: { bn: "নেগেটিভ মার্কিং", en: "Negative marking" },
  perWrong: { bn: "প্রতি ভুলে", en: "per wrong answer" },
  startPractice: { bn: "অনুশীলন শুরু", en: "Start practice" },
  allSubjects: { bn: "সব বিষয়", en: "All subjects" },
  back: { bn: "← পিছনে", en: "← Back" },
  noQuestions: { bn: "এখনো প্রশ্ন নেই", en: "No questions yet" },
  blueprint: { bn: "বিষয়ভিত্তিক বণ্টন", en: "Subject-wise split" },
  correct: { bn: 'সঠিক!', en: 'Correct!' },
  wrong: { bn: 'ভুল', en: 'Wrong' },
  rightAnswer: { bn: 'সঠিক উত্তর', en: 'Correct answer' },
  explanation: { bn: 'ব্যাখ্যা', en: 'Explanation' },
  next: { bn: 'পরবর্তী', en: 'Next' },
  finish: { bn: 'শেষ করো', en: 'Finish' },
  question: { bn: 'প্রশ্ন', en: 'Question' },
  of: { bn: 'এর', en: 'of' },
  yourScore: { bn: 'তোমার স্কোর', en: 'Your score' },
  tryAgain: { bn: 'আবার চেষ্টা করো', en: 'Try again' },
  backToTopics: { bn: 'টপিকে ফিরে যাও', en: 'Back to topics' },
  prev: { bn: 'আগের', en: 'Previous' },
  clear: { bn: 'উত্তর মুছো', en: 'Clear answer' },
  flag: { bn: 'পরে দেখব', en: 'Mark for review' },
  unflag: { bn: 'চিহ্ন সরাও', en: 'Unmark' },
  submit: { bn: 'জমা দাও', en: 'Submit' },
  confirmSubmit: { bn: 'পরীক্ষা জমা দেবে? জমা দিলে আর বদলানো যাবে না।', en: 'Submit the exam? You cannot change answers afterwards.' },
  timeLeft: { bn: 'বাকি সময়', en: 'Time left' },
  answered: { bn: 'উত্তর দেওয়া', en: 'Answered' },
  flaggedLabel: { bn: 'চিহ্নিত', en: 'Flagged' },
  unanswered: { bn: 'বাকি', en: 'Unanswered' },
  palette: { bn: 'প্রশ্নের তালিকা', en: 'Question palette' },
  saveError: { bn: 'সেভ হয়নি — ইন্টারনেট দেখো', en: 'Not saved — check connection' },
  cancel: { bn: 'বাতিল', en: 'Cancel' },
  startMock: { bn: 'মক টেস্ট শুরু', en: 'Start mock test' },
  resultTitle: { bn: 'ফলাফল', en: 'Result' },
  scoreOf: { bn: 'প্রাপ্ত নম্বর', en: 'Score' },
  correctN: { bn: 'সঠিক', en: 'Correct' },
  wrongN: { bn: 'ভুল', en: 'Wrong' },
  skippedN: { bn: 'বাদ', en: 'Skipped' },
  timeTaken: { bn: 'সময় লেগেছে', en: 'Time taken' },
  accuracy: { bn: 'নির্ভুলতা', en: 'Accuracy' },
  subjectBreakdown: { bn: 'বিষয়ভিত্তিক ফলাফল', en: 'Subject-wise result' },
  review: { bn: 'উত্তর পর্যালোচনা', en: 'Answer review' },
  fAll: { bn: 'সব', en: 'All' },
  fWrong: { bn: 'ভুল', en: 'Wrong' },
  fSkipped: { bn: 'বাদ', en: 'Skipped' },
  fFlagged: { bn: 'চিহ্নিত', en: 'Flagged' },
  yourAnswer: { bn: 'তোমার উত্তর', en: 'Your answer' },
  notAnswered: { bn: 'উত্তর দাওনি', en: 'Not answered' },
  retake: { bn: 'আবার দাও', en: 'Retake' },
  subject: { bn: 'বিষয়', en: 'Subject' },
  nothingHere: { bn: 'এখানে কিছু নেই', en: 'Nothing here' },
  dashboard: { bn: 'ড্যাশবোর্ড', en: 'Dashboard' },
  examsTaken: { bn: 'পরীক্ষা দিয়েছ', en: 'Exams taken' },
  avgScore: { bn: 'গড় স্কোর', en: 'Average score' },
  bestScore: { bn: 'সেরা স্কোর', en: 'Best score' },
  trend: { bn: 'সাম্প্রতিক স্কোর (%)', en: 'Recent scores (%)' },
  weakTopics: { bn: 'দুর্বল টপিক', en: 'Weakest topics' },
  weakHint: { bn: 'শুধু সাবমিট করা পরীক্ষার উত্তর ধরে (কমপক্ষে ২টি উত্তর)।', en: 'Based on submitted exams (at least 2 answered).' },
  history: { bn: 'পরীক্ষার ইতিহাস', en: 'Exam history' },
  continueExam: { bn: 'চালিয়ে যাও', en: 'Continue' },
  viewResult: { bn: 'ফলাফল দেখো', en: 'View result' },
  noHistory: { bn: 'এখনো কোনো পরীক্ষা দাওনি।', en: 'No exams yet.' },
  inProgress: { bn: 'চলমান', en: 'In progress' },
  practiceNow: { bn: 'অনুশীলন', en: 'Practise' },
  bookmark: { bn: 'বুকমার্ক', en: 'Bookmark' },
  bookmarked: { bn: 'বুকমার্ক করা', en: 'Bookmarked' },
  report: { bn: 'ভুল জানাও', en: 'Report error' },
  reportPrompt: { bn: 'প্রশ্ন বা উত্তরে কী ভুল আছে?', en: 'What is wrong with this question or answer?' },
  reportSent: { bn: 'জানানো হয়েছে ✓', en: 'Reported ✓' },
  viewReview: { bn: 'পর্যালোচনা দেখো', en: 'View review' },
  timedExam: { bn: 'সময়সহ পরীক্ষা', en: 'Timed exam' },
  saved: { bn: 'সংরক্ষিত', en: 'Saved' },
  bookmarks: { bn: 'বুকমার্ক', en: 'Bookmarks' },
  reports: { bn: 'ভুলের রিপোর্ট', en: 'Error reports' },
  remove: { bn: 'সরাও', en: 'Remove' },
  resolve: { bn: 'সমাধান হয়েছে', en: 'Mark resolved' },
  nothingSaved: { bn: 'কিছু নেই', en: 'Nothing here' },
  practiceBookmarks: { bn: 'বুকমার্ক অনুশীলন', en: 'Practise bookmarks' },
  notFound: { bn: "পাওয়া যায়নি", en: "Not found" },
} as const;

export function tr(key: keyof typeof dict, lang: Lang) {
  return dict[key][lang];
}

const bnDigits = "০১২৩৪৫৬৭৮৯";
/** Show numbers in Bangla digits when the UI is Bangla. */
export function num(n: number | string, lang: Lang) {
  const s = String(n);
  return lang === "bn" ? s.replace(/\d/g, (d) => bnDigits[+d]) : s;
}
