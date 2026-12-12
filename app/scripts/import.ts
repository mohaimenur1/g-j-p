import fs from "fs";
import { importQuestions } from "../src/lib/importQuestions";
import { db } from "../src/lib/db";

const file = process.argv[2];
if (!file) { console.error("Usage: npm run import -- path/to/questions.csv"); process.exit(1); }
importQuestions(fs.readFileSync(file, "utf8"))
  .then((r) => {
    console.log(`Added ${r.added}, duplicates skipped ${r.duplicates}, topics created ${r.topicsCreated}, errors ${r.errors.length}`);
    r.errors.slice(0, 50).forEach((e) => console.log(`  line ${e.line}: ${e.message}`));
  })
  .finally(() => db.$disconnect());
