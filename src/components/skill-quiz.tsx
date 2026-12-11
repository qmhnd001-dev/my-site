"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  CircleHelp,
  RotateCcw,
  X,
  XCircle,
} from "lucide-react";
import { ProgressRing } from "@/components/progress-ring";
import { useProgress } from "@/components/progress-provider";
import { allSkills, type CurriculumSkill } from "@/data/curriculum";

const optionLetters = ["أ", "ب", "ج", "د"];

export function SkillQuiz({ skill }: { skill: CurriculumSkill }) {
  const { answers, recordAnswer, resetSkill } = useProgress();
  const [index, setIndex] = useState(0);
  const [finished, setFinished] = useState(false);

  const question = skill.questions[index];
  const selected = answers[question.id];
  const answered = selected !== undefined;
  const isCorrect = selected === question.correctIndex;
  const currentIndex = allSkills.findIndex((item) => item.id === skill.id);
  const nextSkill = allSkills[currentIndex + 1];

  if (finished) {
    const correct = skill.questions.filter(
      (item) => answers[item.id] === item.correctIndex,
    ).length;
    const score = Math.round((correct / skill.questions.length) * 100);
    return (
      <section className="card p-5 sm:p-7">
        <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:gap-8">
          <ProgressRing
            value={score}
            size={132}
            color={score >= 75 ? "mastery" : score >= 50 ? "brand" : "caution"}
            label="نتيجتك"
          />
          <div>
            <p className="text-xs font-bold text-brand">انتهى اختبار المهارة</p>
            <h2 className="mt-2 text-2xl font-bold">
              {score >= 75 ? "إتقان ممتاز!" : score >= 50 ? "قريب جدًا، واصل" : "تحتاج مراجعة سريعة"}
            </h2>
            <p className="mt-2 text-sm leading-7 text-muted">
              أجبت بشكل صحيح عن {correct} من {skill.questions.length} أسئلة.
              {score < 100 ? " راجع الشرح ثم أعد الأسئلة الخاطئة لتثبيت الحل." : " المهارة مكتملة، انتقل للخطوة التالية."}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  resetSkill(skill.id);
                  setIndex(0);
                  setFinished(false);
                }}
                className="focus-ring inline-flex items-center gap-2 rounded-xl border border-line bg-paper px-4 py-2.5 text-xs font-bold hover:text-brand"
              >
                <RotateCcw size={15} />
                إعادة الاختبار
              </button>
              {nextSkill ? (
                <Link
                  href={`/library/${nextSkill.id}`}
                  className="focus-ring inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-xs font-bold text-paper"
                >
                  المهارة التالية
                  <ArrowLeft size={15} />
                </Link>
              ) : (
                <Link
                  href="/library"
                  className="focus-ring inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-xs font-bold text-paper"
                >
                  العودة للمكتبة
                  <ArrowLeft size={15} />
                </Link>
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 space-y-2 border-t border-line pt-5">
          {skill.questions.map((item, itemIndex) => {
            const itemCorrect = answers[item.id] === item.correctIndex;
            return (
              <div
                key={item.id}
                className="flex items-center gap-3 rounded-xl bg-paper px-4 py-3 text-xs"
              >
                {itemCorrect ? (
                  <CheckCircle2 size={16} className="shrink-0 text-mastery" />
                ) : (
                  <XCircle size={16} className="shrink-0 text-caution" />
                )}
                <span className="font-semibold">السؤال {itemIndex + 1}</span>
                <span className="text-muted">
                  الإجابة الصحيحة: {optionLetters[item.correctIndex]} — {item.options[item.correctIndex]}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  return (
    <section className="card p-5 sm:p-7">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand/10 text-brand">
            <CircleHelp size={18} />
          </span>
          <div>
            <h2 className="text-base font-bold">اختبر إتقانك</h2>
            <p className="text-[11px] text-muted">تصحيح فوري مع خطوات الحل</p>
          </div>
        </div>
        <div className="flex items-center gap-2" aria-label={`السؤال ${index + 1} من ${skill.questions.length}`}>
          {skill.questions.map((item, dotIndex) => (
            <span
              key={item.id}
              className={`h-2 w-6 rounded-full transition-colors ${
                dotIndex === index
                  ? "bg-brand"
                  : answers[item.id] !== undefined
                    ? "bg-mastery"
                    : "bg-line"
              }`}
            />
          ))}
          <span className="mr-1 text-xs font-bold tabular-nums text-muted">
            {index + 1}/{skill.questions.length}
          </span>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-paper p-4 sm:p-5">
        <p className="text-[11px] font-bold text-brand">السؤال {index + 1}</p>
        <p className="mt-2 whitespace-pre-line text-sm font-semibold leading-8 sm:text-base">
          {question.questionText}
        </p>
      </div>

      <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
        {question.options.map((option, optionIndex) => {
          const isSelected = selected === optionIndex;
          const revealCorrect = answered && optionIndex === question.correctIndex;
          const wrongPick = answered && isSelected && !isCorrect;
          return (
            <button
              key={`${question.id}-${optionIndex}`}
              type="button"
              disabled={answered}
              onClick={() => recordAnswer(skill.id, question.id, optionIndex)}
              className={`focus-ring flex items-center gap-3 rounded-2xl border px-4 py-3.5 text-right text-sm font-medium transition-colors ${
                revealCorrect
                  ? "border-mastery bg-mastery/10 text-mastery"
                  : wrongPick
                    ? "border-caution bg-caution/10 text-caution"
                    : "border-line bg-surface hover:border-brand/40"
              }`}
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-paper text-xs font-bold">
                {optionLetters[optionIndex]}
              </span>
              <span className="flex-1">{option}</span>
              {revealCorrect ? <Check size={17} className="shrink-0" /> : null}
              {wrongPick ? <X size={17} className="shrink-0" /> : null}
            </button>
          );
        })}
      </div>

      {answered ? (
        <div
          className={`mt-4 rounded-2xl border p-4 sm:p-5 ${
            isCorrect ? "border-mastery/30 bg-mastery/5" : "border-caution/30 bg-caution/5"
          }`}
        >
          <p className={`flex items-center gap-2 text-sm font-bold ${isCorrect ? "text-mastery" : "text-caution"}`}>
            {isCorrect ? <CheckCircle2 size={17} /> : <XCircle size={17} />}
            {isCorrect ? "إجابة صحيحة!" : `الإجابة الصحيحة هي: ${optionLetters[question.correctIndex]}`}
          </p>
          <p className="mt-3 whitespace-pre-line text-sm leading-8 text-ink/90">
            {question.explanation}
          </p>
        </div>
      ) : null}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        {!answered ? (
          <button
            type="button"
            onClick={() => {
              if (index < skill.questions.length - 1) setIndex(index + 1);
              else setFinished(true);
            }}
            className="focus-ring rounded-xl px-3 py-2 text-xs font-medium text-muted hover:text-ink"
          >
            تخطٍّ لهذا السؤال
          </button>
        ) : (
          <span className="text-xs text-muted">تم حفظ نتيجتك تلقائيًا على جهازك</span>
        )}
        {answered ? (
          <button
            type="button"
            onClick={() => {
              if (index < skill.questions.length - 1) setIndex(index + 1);
              else setFinished(true);
            }}
            className="focus-ring inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-xs font-bold text-paper"
          >
            {index < skill.questions.length - 1 ? "السؤال التالي" : "عرض النتيجة"}
            <ArrowLeft size={15} />
          </button>
        ) : null}
      </div>
    </section>
  );
}
