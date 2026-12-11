import { allSkills } from "@/data/curriculum";
import { mathLessons } from "@/data/mathChapters";
import { allBankQuestions, pickUnrepeated, type BankQuestion } from "@/lib/questionBank";

export interface TutorRule {
  title: string;
  summary: string;
  example: string;
  trap: string;
  videoTopic: string;
}

export interface TutorResponse {
  topic: string;
  rule: TutorRule;
  question: BankQuestion | null;
  remaining: number;
}

interface TutorOptions {
  topic: string;
  exclude?: string[];
  missed?: string[];
  missedOnly?: boolean;
}

export function getTutorCard({
  topic,
  exclude = [],
  missed = [],
  missedOnly = false,
}: TutorOptions): TutorResponse {
  const lesson = topic
    ? allSkills.find(
        (skill) =>
          skill.title.includes(topic) ||
          skill.lesson?.rules.some((rule) => rule.title.includes(topic)),
      )
    : undefined;
  const chapterLesson = topic
    ? Object.entries(mathLessons).find(([id]) => id.includes(topic))
    : undefined;
  const rules = lesson?.lesson?.rules ?? chapterLesson?.[1].rules ?? [];
  const rule = rules[0];

  const question = missedOnly
    ? pickUnrepeated({ pool: "all", solvedIds: [], count: 1, onlyIds: missed })[0]
    : pickUnrepeated({ pool: "all", solvedIds: exclude, count: 1 })[0];

  return {
    topic,
    rule: rule
      ? {
          title: rule.title,
          summary: rule.text,
          example: rule.example,
          trap: lesson?.qiyasTrap ?? "لا تخلط بين القاعدة ونقيضها قبل قراءة السؤال كاملًا.",
          videoTopic: rule.videoTopic,
        }
      : {
          title: "قاعدة سريعة",
          summary: "اقرأ المطلوب مرتين، ثم حوّل المعطيات إلى معادلة أو رسم قبل اختيار الإجابة.",
          example: "اكتب المعطيات على ورقة مسودة قبل النظر للخيارات.",
          trap: "الإجابة بالانطباع الأول دون تحقق من شرط السؤال.",
          videoTopic: topic || "أساسيات القدرات والتحصيلي",
        },
    question: question ?? null,
    remaining: allBankQuestions.filter((item) => !exclude.includes(item.id)).length,
  };
}
