import mathBank from "../../public/banks/tahsili-math.json";
import quantBank from "../../public/banks/quant.json";
import verbalBank from "../../public/banks/verbal.json";

export type BankId = "tahsili-math" | "quant" | "verbal" | "custom";
export type QuestionPool = "all" | "math" | "quant" | "verbal" | "custom";

export interface BankQuestion {
  id: string;
  bank: BankId;
  topic: string;
  skillId?: string;
  questionText: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty?: string;
}

export interface QuestionBankFile {
  bank: string;
  title: string;
  version: number;
  questions: BankQuestion[];
}

const CUSTOM_KEY = "rakz-custom-bank";

export const bankFiles: QuestionBankFile[] = [
  mathBank as unknown as QuestionBankFile,
  quantBank as unknown as QuestionBankFile,
  verbalBank as unknown as QuestionBankFile,
];

export const allBankQuestions: BankQuestion[] = bankFiles.flatMap((file) => file.questions);

export function getBankQuestion(id: string): BankQuestion | undefined {
  return allBankQuestions.find((question) => question.id === id);
}

export function getPoolQuestions(pool: QuestionPool): BankQuestion[] {
  if (pool === "math") return bankFiles[0].questions;
  if (pool === "quant") return bankFiles[1].questions;
  if (pool === "verbal") return bankFiles[2].questions;
  if (pool === "custom") return readCustomBank();
  return [...allBankQuestions, ...readCustomBank()];
}

export function readCustomBank(): BankQuestion[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.sessionStorage.getItem(CUSTOM_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isBankQuestion);
  } catch {
    return [];
  }
}

export function saveCustomBank(questions: BankQuestion[]): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(CUSTOM_KEY, JSON.stringify(questions));
  } catch {
    return;
  }
}

export function isBankQuestion(value: unknown): value is BankQuestion {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Partial<BankQuestion>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.questionText === "string" &&
    Array.isArray(candidate.options) &&
    candidate.options.length === 4 &&
    candidate.options.every((option) => typeof option === "string") &&
    typeof candidate.correctIndex === "number" &&
    candidate.correctIndex >= 0 &&
    candidate.correctIndex <= 3 &&
    typeof candidate.explanation === "string"
  );
}

interface PickOptions {
  pool: QuestionPool;
  solvedIds: string[];
  count: number;
  topic?: string;
  onlyIds?: string[];
}

export function pickUnrepeated({
  pool,
  solvedIds,
  count,
  topic,
  onlyIds,
}: PickOptions): BankQuestion[] {
  const solved = new Set(solvedIds);
  const allowed = onlyIds ? new Set(onlyIds) : null;
  const candidates = getPoolQuestions(pool).filter(
    (question) =>
      !solved.has(question.id) && (!allowed || allowed.has(question.id)) &&
      (!topic || question.topic === topic),
  );
  for (let i = candidates.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }
  return candidates.slice(0, count);
}

function parseCSV(text: string): BankQuestion[] {
  const rows = text.trim().split(/\r?\n/).filter(Boolean);
  if (rows.length < 2) return [];
  const headers = splitCSVRow(rows[0]).map((header) => header.trim().toLowerCase());
  return rows.slice(1).map((row, index) => {
    const cells = splitCSVRow(row);
    const get = (key: string) => cells[headers.indexOf(key)] ?? "";
    return {
      id: get("id") || `custom-q${index + 1}`,
      bank: "custom" as const,
      topic: get("topic") || "مستورد",
      questionText: get("questiontext") || get("question") || "",
      options: [get("a"), get("b"), get("c"), get("d")],
      correctIndex: Number(get("correctindex") || "0"),
      explanation: get("explanation") || "",
      difficulty: get("difficulty") || "متوسط",
    };
  });
}

function splitCSVRow(row: string): string[] {
  const cells: string[] = [];
  let current = "";
  let quoted = false;
  for (let i = 0; i < row.length; i += 1) {
    const char = row[i];
    if (char === '"') {
      if (quoted && row[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        quoted = !quoted;
      }
    } else if (char === "," && !quoted) {
      cells.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  cells.push(current);
  return cells;
}

export function parseImportedBank(text: string): { questions: BankQuestion[]; error?: string } {
  const trimmed = text.trim();
  if (!trimmed) return { questions: [], error: "الملف فارغ" };
  try {
    const parsed: unknown = JSON.parse(trimmed);
    const raw = Array.isArray(parsed)
      ? parsed
      : typeof parsed === "object" && parsed !== null && "questions" in parsed
        ? (parsed as { questions: unknown }).questions
        : null;
    if (!Array.isArray(raw)) return { questions: [], error: "صيغة JSON غير صحيحة" };
    const questions = raw.map((item, index) => {
      const candidate = item as Partial<BankQuestion>;
      return {
        id: typeof candidate.id === "string" ? candidate.id : `custom-q${index + 1}`,
        bank: "custom" as const,
        topic: typeof candidate.topic === "string" ? candidate.topic : "مستورد",
        skillId: typeof candidate.skillId === "string" ? candidate.skillId : undefined,
        questionText: typeof candidate.questionText === "string" ? candidate.questionText : "",
        options: Array.isArray(candidate.options) ? candidate.options : [],
        correctIndex: Number(candidate.correctIndex),
        explanation: typeof candidate.explanation === "string" ? candidate.explanation : "",
        difficulty: "مستورد",
      };
    });
    const valid = questions.filter(isBankQuestion);
    if (valid.length !== questions.length) {
      return { questions: valid, error: `تم تجاهل ${questions.length - valid.length} سؤالًا غير صالح` };
    }
    return { questions: valid };
  } catch {
    const questions = parseCSV(trimmed).filter(isBankQuestion);
    return questions.length
      ? { questions }
      : { questions: [], error: "تعذّر قراءة الملف. استخدم JSON أو CSV بالأعمدة الموضحة." };
  }
}

export const bankStats = {
  total: allBankQuestions.length,
  math: bankFiles[0].questions.length,
  quant: bankFiles[1].questions.length,
  verbal: bankFiles[2].questions.length,
};
