import fs from "node:fs";
import path from "node:path";

const banksDir = path.resolve("public/banks");
const files = fs.readdirSync(banksDir).filter((name) => name.endsWith(".json"));
const banned = [
  "خيار مساعد",
  "العاشر الثاني عشر",
  "مصفوفة مصفوفة",
  "الصينات",
  "M =",
  "نتربيع",
  "einstein-quant",
  "leaks-verbal",
  "متكاملتان مجموعهما ٩٠",
  "المتكاملتان مجموعهما ٩٠",
];
const longDecimal = /[٠-٩0-9][٫.][٠-٩0-9]{3,}/;
const problems = [];
let total = 0;

for (const file of files) {
  const data = JSON.parse(fs.readFileSync(path.join(banksDir, file), "utf8"));
  for (const question of data.questions) {
    total += 1;
    const label = `${file}:${question.id}`;
    const options = question.options;
    if (!Array.isArray(options) || options.length !== 4) {
      problems.push(`${label}: expected 4 options`);
      continue;
    }
    if (new Set(options).size !== options.length) {
      problems.push(`${label}: duplicate options ${JSON.stringify(options)}`);
    }
    const text = [question.questionText, question.explanation, ...options].join("\n");
    for (const term of banned) {
      if (text.includes(term)) problems.push(`${label}: contains banned text "${term}"`);
    }
    if (longDecimal.test(text)) problems.push(`${label}: float artifact ${text.match(longDecimal)?.[0]}`);
    if (!Number.isInteger(question.correctIndex) || question.correctIndex < 0 || question.correctIndex > 3) {
      problems.push(`${label}: invalid correctIndex`);
    }
  }
}

if (problems.length) {
  console.error(problems.join("\n"));
  console.error(`FAILED: ${problems.length} problem(s) across ${total} questions`);
  process.exit(1);
}

console.log(`OK: ${files.length} banks, ${total} questions, all options distinct, no banned text or float artifacts`);
