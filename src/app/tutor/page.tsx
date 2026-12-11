"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Bot, Check, Lightbulb, Play, RotateCcw, ShieldAlert, Sparkles } from "lucide-react";
import { VideoModal } from "@/components/book/video-modal";
import { useProgress } from "@/components/progress-provider";
import { tracks } from "@/data/curriculum";
import { mathChapterSkills } from "@/data/mathChapters";
import { getTutorCard, type TutorResponse } from "@/lib/clientServices";

const letters = ["أ", "ب", "ج", "د"];

const topics = [
  ...tracks.map((track) => track.shortTitle),
  ...mathChapterSkills.map((chapter) => chapter.title),
];

export default function TutorPage() {
  const { solvedIds, recordAnswer, missedIds } = useProgress();
  const [topic, setTopic] = useState("الرياضيات التحصيلية");
  const [data, setData] = useState<TutorResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [videoOpen, setVideoOpen] = useState(false);
  const solvedRef = useRef(solvedIds);
  solvedRef.current = solvedIds;

  const load = useCallback(() => {
    setLoading(true);
    setSelected(null);
    try {
      const result = getTutorCard({
        topic,
        exclude: solvedRef.current,
      });
      setData(result);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [topic]);

  useEffect(() => {
    load();
  }, [load, refresh]);

  const question = data?.question ?? null;
  const correct = question ? selected === question.correctIndex : false;

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-medium text-muted">
            <Bot size={14} className="text-brand" />
            مرشد الدرس
          </p>
          <h1 className="text-3xl font-bold sm:text-4xl">شرح مختصر + سؤال لم يُحل من قبل</h1>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-muted">
            اختر موضوعًا ليجهّز لك المرشد قاعدة مختصرة، فخ قياس، فيديو من قناة دار الحرف، وسؤالًا تدريبيًا جديدًا.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setRefresh((value) => value + 1)}
          className="focus-ring inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-xs font-bold text-paper"
        >
          <RotateCcw size={15} />
          سؤال جديد
        </button>
      </section>

      <section className="card p-4">
        <p className="mb-2 text-xs font-bold text-muted">اختر الموضوع</p>
        <div className="flex flex-wrap gap-2">
          {topics.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setTopic(item)}
              className={`focus-ring rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                topic === item
                  ? "bg-brand text-paper"
                  : "border border-line bg-paper text-muted hover:text-ink"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </section>

      {loading ? (
        <div className="card p-10 text-center text-sm text-muted">جارٍ تجهيز بطاقة المرشد…</div>
      ) : data ? (
        <section className="grid gap-4 lg:grid-cols-2">
          <div className="card p-5 sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                <Sparkles size={19} />
              </span>
              <div>
                <p className="text-[11px] font-bold text-brand">بطاقة القاعدة</p>
                <h2 className="text-lg font-bold">{data.rule.title}</h2>
              </div>
            </div>
            <p className="mt-4 rounded-2xl bg-paper p-4 text-sm leading-8">{data.rule.summary}</p>
            <div className="mt-3 flex items-start gap-2 rounded-2xl bg-mastery/5 p-4 text-xs leading-7">
              <Lightbulb size={16} className="mt-1 shrink-0 text-mastery" />
              <span>{data.rule.example}</span>
            </div>
            <div className="mt-3 flex items-start gap-2 rounded-2xl border border-caution/30 bg-caution/5 p-4 text-xs leading-7">
              <ShieldAlert size={16} className="mt-1 shrink-0 text-caution" />
              <span>
                <strong className="font-bold">فخ قياس: </strong>
                {data.rule.trap}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setVideoOpen(true)}
              className="focus-ring mt-4 inline-flex items-center gap-2 rounded-xl border border-brand/30 bg-brand/5 px-4 py-2.5 text-xs font-bold text-brand"
            >
              <Play size={14} fill="currentColor" />
              فيديو الشرح
            </button>
          </div>

          <div className="card p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold">سؤال تدريبي غير مكرر</h2>
              <span className="rounded-full bg-paper px-3 py-1 text-[11px] text-muted">
                متبقٍ {data.remaining} سؤالًا
              </span>
            </div>
            {question ? (
              <>
                <p className="text-sm font-semibold leading-8">{question.questionText}</p>
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {question.options.map((option, optionIndex) => {
                    const revealCorrect = selected !== null && optionIndex === question.correctIndex;
                    const wrongPick = selected === optionIndex && !correct;
                    return (
                      <button
                        key={`${question.id}-${optionIndex}`}
                        type="button"
                        disabled={selected !== null}
                        onClick={() => {
                          setSelected(optionIndex);
                          recordAnswer("tutor", question.id, optionIndex, question.correctIndex);
                        }}
                        className={`focus-ring flex items-center gap-2 rounded-xl border px-3 py-3 text-right text-xs ${
                          revealCorrect
                            ? "border-mastery bg-mastery/10 text-mastery"
                            : wrongPick
                              ? "border-caution bg-caution/10 text-caution"
                              : "border-line bg-paper hover:border-brand/40"
                        }`}
                      >
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-surface text-[11px] font-bold">
                          {letters[optionIndex]}
                        </span>
                        <span className="flex-1 leading-6">{option}</span>
                        {revealCorrect ? <Check size={14} /> : null}
                      </button>
                    );
                  })}
                </div>
                {selected !== null ? (
                  <div className="mt-4 rounded-xl border border-line bg-paper p-4 text-xs leading-7">
                    <p className={`font-bold ${correct ? "text-mastery" : "text-caution"}`}>
                      {correct ? "أحسنت! الإجابة صحيحة" : `الصحيحة: ${letters[question.correctIndex]}`}
                    </p>
                    <p className="mt-2 text-ink/90">{question.explanation}</p>
                  </div>
                ) : null}
              </>
            ) : (
              <p className="rounded-xl bg-paper p-5 text-xs leading-7 text-muted">
                لا توجد أسئلة غير محلولة في البنك. أعد ضبط منع التكرار من صفحة الكتاب والبنوك.
              </p>
            )}
          </div>
        </section>
      ) : (
        <div className="card p-10 text-center text-sm text-caution">تعذّر تحميل بطاقة المرشد.</div>
      )}

      <p className="text-center text-[11px] text-muted">
        يمكنك مراجعة {missedIds.length} سؤالًا أخطأت فيه سابقًا عبر بطاقات المراجعة في صفحة الخطة.
      </p>

      <VideoModal
        open={videoOpen}
        topic={data?.rule.videoTopic ?? topic}
        onClose={() => setVideoOpen(false)}
      />
    </div>
  );
}
