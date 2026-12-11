"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  BookOpenCheck,
  CalendarDays,
  Check,
  RotateCcw,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { useProgress } from "@/components/progress-provider";
import { mathLessons } from "@/data/mathChapters";
import {
  allBankQuestions,
  bankStats,
  pickUnrepeated,
  type BankQuestion,
} from "@/lib/questionBank";

const letters = ["أ", "ب", "ج", "د"];

const flashcards = Object.entries(mathLessons).flatMap(([chapterId, lesson]) =>
  lesson.rules.slice(0, 2).map((rule) => ({
    id: `${chapterId}-${rule.id}`,
    title: rule.title,
    summary: rule.text,
    trap: lesson.rules[0]?.text ?? "",
  })),
);

export default function PlanPage() {
  const {
    solvedIds,
    missedIds,
    examDate,
    setExamDate,
    recordAnswer,
    dailyAnswered,
    focusBattery,
  } = useProgress();
  const [missions, setMissions] = useState<BankQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [openCards, setOpenCards] = useState<Record<string, boolean>>({});
  const solvedRef = useRef(solvedIds);
  const missedRef = useRef(missedIds);
  solvedRef.current = solvedIds;
  missedRef.current = missedIds;

  const emergency = examDate
    ? Math.ceil((new Date(examDate).getTime() - Date.now()) / 86400000) <= 3
    : false;

  const generate = useCallback(() => {
    setAnswers({});
    const pool = emergency
      ? pickUnrepeated({
          pool: "all",
          solvedIds: [],
          count: 5,
          onlyIds: missedRef.current,
        })
      : pickUnrepeated({ pool: "all", solvedIds: solvedRef.current, count: 5 });
    setMissions(pool);
  }, [emergency]);

  useEffect(() => {
    generate();
  }, [generate]);

  const daysLeft = examDate
    ? Math.ceil((new Date(examDate).getTime() - Date.now()) / 86400000)
    : null;

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-medium text-muted">
            <CalendarDays size={14} className="text-brand" />
            مسار الجرعات اليومية
          </p>
          <h1 className="text-3xl font-bold sm:text-4xl">خطتك اليومية وصندوق الطوارئ</h1>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-muted">
            خمس جرعات قصيرة من أسئلة لم تحلّها من قبل، مع بطاقات قواعد سريعة. حدد تاريخ اختبارك لتفعيل وضع الطوارئ تلقائيًا.
          </p>
        </div>
        <button
          type="button"
          onClick={generate}
          className="focus-ring inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-xs font-bold text-paper"
        >
          <RotateCcw size={15} />
          توليد خطة جديدة
        </button>
      </section>

      <section className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <label htmlFor="exam-date" className="text-sm font-bold">
            تاريخ الاختبار
          </label>
          <p className="mt-1 text-xs text-muted">
            {daysLeft === null
              ? "لم يحدد بعد — أضف التاريخ لحساب الأيام المتبقية"
              : daysLeft <= 0
                ? "الاختبار اليوم أو فات موعده"
                : `باقٍ ${daysLeft} يومًا على الاختبار`}
          </p>
        </div>
        <input
          id="exam-date"
          type="date"
          value={examDate}
          onChange={(event) => setExamDate(event.target.value)}
          className="focus-ring h-11 rounded-xl border border-line bg-paper px-4 text-sm"
        />
      </section>

      {emergency ? (
        <section className="rounded-3xl border border-caution/40 bg-caution/10 p-5">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-caution/20 text-caution">
              <ShieldAlert size={22} />
            </span>
            <div>
              <h2 className="flex items-center gap-2 text-lg font-bold text-caution">
                <AlertTriangle size={18} />
                صندوق الطوارئ مفعل — ٧٢ ساعة
              </h2>
              <p className="mt-1 text-sm leading-7 text-ink/90">
                الخطة الآن تقدّم فقط الأسئلة التي أخطأت فيها سابقًا، مع بطاقات قواعد مكثفة. لا أسئلة جديدة قبل الاختبار.
              </p>
            </div>
          </div>
        </section>
      ) : null}

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "أسئلة اليوم", value: dailyAnswered },
          { label: "محلولة من البنك", value: solvedIds.length },
          { label: "أخطاء للمراجعة", value: missedIds.length },
          { label: "بطارية التركيز", value: `${focusBattery}%` },
        ].map((stat) => (
          <div key={stat.label} className="card p-4">
            <p className="text-xl font-bold tabular-nums">{stat.value}</p>
            <p className="mt-1 text-[11px] text-muted">{stat.label}</p>
          </div>
        ))}
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <BookOpenCheck size={19} className="text-brand" />
            جرعات اليوم ({missions.length})
          </h2>
          <span className="text-xs text-muted">
            {bankStats.total} سؤالًا متاحًا في البنوك
          </span>
        </div>
        {missions.length ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {missions.map((question, index) => {
              const selected = answers[question.id];
              const correct = selected === question.correctIndex;
              return (
                <article key={question.id} className="card p-5">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="rounded-full bg-brand/10 px-3 py-1 text-[11px] font-bold text-brand">
                      جرعة {index + 1}
                    </span>
                    <span className="text-[11px] text-muted">{question.topic}</span>
                  </div>
                  <p className="text-sm font-semibold leading-8">{question.questionText}</p>
                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    {question.options.map((option, optionIndex) => {
                      const revealCorrect = selected !== undefined && optionIndex === question.correctIndex;
                      const wrongPick = selected === optionIndex && !correct;
                      return (
                        <button
                          key={`${question.id}-${optionIndex}`}
                          type="button"
                          disabled={selected !== undefined}
                          onClick={() => {
                            setAnswers((previous) => ({ ...previous, [question.id]: optionIndex }));
                            recordAnswer("plan", question.id, optionIndex, question.correctIndex);
                          }}
                          className={`focus-ring flex items-center gap-2 rounded-xl border px-3 py-2.5 text-right text-[11px] ${
                            revealCorrect
                              ? "border-mastery bg-mastery/10 text-mastery"
                              : wrongPick
                                ? "border-caution bg-caution/10 text-caution"
                                : "border-line bg-paper hover:border-brand/40"
                          }`}
                        >
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-surface font-bold">
                            {letters[optionIndex]}
                          </span>
                          <span className="flex-1 leading-6">{option}</span>
                          {revealCorrect ? <Check size={13} /> : null}
                        </button>
                      );
                    })}
                  </div>
                  {selected !== undefined ? (
                    <p
                      className={`mt-3 rounded-xl p-3 text-xs leading-7 ${
                        correct ? "bg-mastery/10 text-mastery" : "bg-caution/10 text-caution"
                      }`}
                    >
                      {question.explanation}
                    </p>
                  ) : null}
                </article>
              );
            })}
          </div>
        ) : (
          <div className="card p-8 text-center text-sm text-muted">
            {emergency && !missedIds.length
              ? "لا توجد أخطاء سابقة — راجع بطاقات القواعد أدناه واستمر في التدريب."
              : "أنهيت كل الأسئلة المتاحة. أعد ضبط منع التكرار من صفحة الكتاب والبنوك."}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 flex items-center gap-2 text-lg font-bold">
          <Sparkles size={19} className="text-mastery" />
          بطاقات القواعد السريعة
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {flashcards.slice(0, emergency ? flashcards.length : 6).map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() =>
                setOpenCards((previous) => ({ ...previous, [card.id]: !previous[card.id] }))
              }
              className="card focus-ring p-4 text-right"
            >
              <p className="text-sm font-bold">{card.title}</p>
              {openCards[card.id] ? (
                <p className="mt-2 text-xs leading-7 text-muted">{card.summary}</p>
              ) : (
                <p className="mt-2 text-[11px] text-brand">اضغط لعرض القاعدة</p>
              )}
            </button>
          ))}
        </div>
      </section>

      <p className="text-center text-[11px] text-muted">
        بنك الأسئلة الحالي: {allBankQuestions.length} سؤالًا — جاهز للتوسع إلى ٥٠٠٠ سؤال عبر المستورد.
      </p>
    </div>
  );
}
