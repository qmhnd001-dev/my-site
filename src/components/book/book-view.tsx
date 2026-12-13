"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  Flag,
  Lightbulb,
  PenLine,
  Play,
  ShieldAlert,
  Sparkles,
  X,
} from "lucide-react";
import { Scratchpad } from "@/components/book/scratchpad";
import { VideoModal } from "@/components/book/video-modal";
import { useProgress } from "@/components/progress-provider";
import { allSkills, getTrack, type CurriculumQuestion, type CurriculumSkill } from "@/data/curriculum";

const letters = ["أ", "ب", "ج", "د"];

function BookQuestionCard({
  skillId,
  question,
  index,
}: {
  skillId: string;
  question: CurriculumQuestion;
  index: number;
}) {
  const { answers, recordAnswer, bookmarks, toggleBookmark } = useProgress();
  const [reported, setReported] = useState(false);
  const selected = answers[question.id];
  const answered = selected !== undefined;
  const isCorrect = selected === question.correctIndex;
  const bookmarked = bookmarks.includes(question.id);

  const report = () => {
    setReported(true);
    try {
      const raw = window.sessionStorage.getItem("rakz-reported-questions");
      const ids: string[] = raw ? (JSON.parse(raw) as string[]) : [];
      if (!ids.includes(question.id)) {
        window.sessionStorage.setItem(
          "rakz-reported-questions",
          JSON.stringify([...ids, question.id]),
        );
      }
    } catch {
      setReported(true);
    }
  };

  return (
    <article className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="flex h-7 min-w-7 items-center justify-center rounded-lg bg-brand/10 px-2 text-xs font-bold text-brand">
          س {index + 1}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => toggleBookmark(question.id)}
            aria-label={bookmarked ? "إزالة الإشارة المرجعية" : "إضافة إشارة مرجعية"}
            className={`focus-ring flex h-8 w-8 items-center justify-center rounded-lg ${
              bookmarked ? "bg-caution/15 text-caution" : "text-muted hover:bg-paper"
            }`}
          >
            <Bookmark size={15} fill={bookmarked ? "currentColor" : "none"} />
          </button>
          <button
            type="button"
            onClick={report}
            aria-label="الإبلاغ عن سؤال"
            className={`focus-ring flex h-8 w-8 items-center justify-center rounded-lg ${
              reported ? "text-caution" : "text-muted hover:bg-paper"
            }`}
          >
            <Flag size={15} />
          </button>
        </div>
      </div>

      <p className="whitespace-pre-line text-sm font-semibold leading-8">{question.questionText}</p>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {question.options.map((option, optionIndex) => {
          const revealCorrect = answered && optionIndex === question.correctIndex;
          const wrongPick = answered && selected === optionIndex && !isCorrect;
          return (
            <button
              key={`${question.id}-${optionIndex}`}
              type="button"
              disabled={answered}
              onClick={() => recordAnswer(skillId, question.id, optionIndex)}
              className={`focus-ring flex items-center gap-2 rounded-xl border px-3 py-3 text-right text-xs font-medium transition-colors ${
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
              {revealCorrect ? <Check size={15} className="shrink-0" /> : null}
              {wrongPick ? <X size={15} className="shrink-0" /> : null}
            </button>
          );
        })}
      </div>

      {answered ? (
        <div
          className={`mt-3 rounded-xl border p-3 ${
            isCorrect ? "border-mastery/30 bg-mastery/5" : "border-caution/30 bg-caution/5"
          }`}
        >
          <p className={`flex items-center gap-1.5 text-xs font-bold ${isCorrect ? "text-mastery" : "text-caution"}`}>
            {isCorrect ? <CheckCircle2 size={15} /> : <ShieldAlert size={15} />}
            {isCorrect ? "صحيح — أحسنت" : `الصحيح: ${letters[question.correctIndex]}`}
          </p>
          <p className="mt-2 whitespace-pre-line text-xs leading-7 text-ink/90">
            {question.explanation}
          </p>
        </div>
      ) : null}
      {reported ? <p className="mt-2 text-[10px] text-caution">تم تسجيل بلاغك على السؤال</p> : null}
    </article>
  );
}

export function BookView({ skill }: { skill: CurriculumSkill }) {
  const { answers, getSkillStats } = useProgress();
  const [tab, setTab] = useState<"lesson" | "questions">("lesson");
  const [scratchpad, setScratchpad] = useState(false);
  const [videoTopic, setVideoTopic] = useState<string | null>(null);
  const track = getTrack(skill.trackId);
  const stats = getSkillStats(skill);
  const index = allSkills.findIndex((item) => item.id === skill.id);
  const previous = allSkills[index - 1];
  const next = allSkills[index + 1];
  const lesson = skill.lesson ?? {
    intro: skill.description,
    rules: [
      {
        id: `${skill.id}-rule`,
        title: "القاعدة الذهبية",
        text: skill.summary30s,
        example: skill.description,
        videoTopic: skill.title,
      },
    ],
    strategies: ["اقرأ المطلوب مرتين", "طبّق القاعدة", "تحقق من الإجابة"],
  };

  const openVideo = (topic: string) => setVideoTopic(topic);

  return (
    <div className="space-y-4">
      <nav aria-label="مسار التنقل" className="flex items-center gap-1.5 text-xs text-muted">
        <Link href="/" className="hover:text-brand">الرئيسية</Link>
        <ChevronLeft size={14} />
        <Link href="/library" className="hover:text-brand">الكتاب والبنوك</Link>
        <ChevronLeft size={14} />
        <span className="font-semibold text-ink">{skill.title}</span>
      </nav>

      <div className="sticky top-16 z-30 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-paper/95 p-3 backdrop-blur-md">
        <div className="flex items-center gap-2">
          {previous ? (
            <Link
              href={`/library/${previous.id}`}
              className="focus-ring flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-surface text-muted hover:text-brand"
              aria-label="الدرس السابق"
            >
              <ArrowRight size={17} />
            </Link>
          ) : null}
          <div className="px-1">
            <p className="text-[10px] text-muted">{track.shortTitle} · الدرس {index + 1}</p>
            <h1 className="text-base font-bold">{skill.title}</h1>
          </div>
          {next ? (
            <Link
              href={`/library/${next.id}`}
              className="focus-ring flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-surface text-muted hover:text-brand"
              aria-label="الدرس التالي"
            >
              <ArrowLeft size={17} />
            </Link>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden rounded-full bg-mastery/10 px-3 py-1.5 text-[11px] font-bold text-mastery sm:inline-flex">
            {stats.correct}/{skill.questions.length} صحيحة
          </span>
          <button
            type="button"
            onClick={() => setScratchpad((value) => !value)}
            className={`focus-ring inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold ${
              scratchpad ? "bg-caution text-paper" : "bg-brand text-paper"
            }`}
          >
            <PenLine size={15} />
            سبورة الحل
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 md:hidden">
        <button
          type="button"
          onClick={() => setTab("lesson")}
          className={`focus-ring rounded-xl py-2.5 text-xs font-bold ${
            tab === "lesson" ? "bg-brand text-paper" : "border border-line bg-surface text-muted"
          }`}
        >
          صفحة الشرح والقوانين
        </button>
        <button
          type="button"
          onClick={() => setTab("questions")}
          className={`focus-ring rounded-xl py-2.5 text-xs font-bold ${
            tab === "questions" ? "bg-brand text-paper" : "border border-line bg-surface text-muted"
          }`}
        >
          صفحة الأسئلة ({Object.keys(answers).filter((id) => skill.questions.some((q) => q.id === id)).length}/{skill.questions.length})
        </button>
      </div>

      <div className="relative">
        <div className="grid overflow-hidden rounded-3xl border border-line bg-surface shadow-soft md:grid-cols-2">
          <section
            className={`border-line bg-surface p-5 sm:p-6 md:border-l ${tab === "lesson" ? "block" : "hidden md:block"}`}
          >
            <div className="mb-5 flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand/10 text-brand">
                <BookOpen size={18} />
              </span>
              <div>
                <h2 className="text-base font-bold">صفحة الشرح والقوانين</h2>
                <p className="text-[11px] text-muted">{track.shortTitle} · درس تفاعلي</p>
              </div>
            </div>

            <p className="rounded-2xl bg-paper p-4 text-sm leading-8 text-ink/90">{lesson.intro}</p>

            <div className="mt-4 space-y-4">
              {lesson.rules.map((rule, ruleIndex) => (
                <article key={rule.id} className="rounded-2xl border border-line p-4">
                  <div className="flex items-start gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand text-xs font-bold text-paper">
                      {ruleIndex + 1}
                    </span>
                    <div>
                      <h3 className="text-sm font-bold">{rule.title}</h3>
                      <p className="mt-2 text-xs leading-7 text-muted">{rule.text}</p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-start gap-2 rounded-xl bg-mastery/5 p-3 text-xs leading-7 text-ink/85">
                    <Lightbulb size={15} className="mt-1 shrink-0 text-mastery" />
                    <span>{rule.example}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => openVideo(rule.videoTopic)}
                    className="focus-ring mt-3 inline-flex items-center gap-2 rounded-xl border border-brand/30 bg-brand/5 px-3.5 py-2 text-[11px] font-bold text-brand hover:bg-brand/10"
                  >
                    <Play size={13} fill="currentColor" />
                    فيديو الشرح
                  </button>
                </article>
              ))}
            </div>

            <div className="mt-5 rounded-2xl border border-mastery/30 bg-mastery/5 p-4">
              <p className="flex items-center gap-2 text-sm font-bold text-mastery">
                <Sparkles size={16} />
                الزبدة في ٣٠ ثانية
              </p>
              <p className="mt-2 text-sm leading-8 text-ink/90">{skill.summary30s}</p>
              <button
                type="button"
                onClick={() => openVideo(skill.title)}
                className="focus-ring mt-3 inline-flex items-center gap-2 rounded-xl border border-brand/30 bg-surface px-3.5 py-2 text-[11px] font-bold text-brand"
              >
                <Play size={13} fill="currentColor" />
                فيديو الشرح
              </button>
            </div>

            <div className="mt-4 rounded-2xl border border-caution/30 bg-caution/5 p-4">
              <p className="flex items-center gap-2 text-sm font-bold text-caution">
                <ShieldAlert size={16} />
                فخ قياس
              </p>
              <p className="mt-2 text-sm leading-8 text-ink/90">{skill.qiyasTrap}</p>
              <button
                type="button"
                onClick={() => openVideo(`${skill.title} فخ قياس`)}
                className="focus-ring mt-3 inline-flex items-center gap-2 rounded-xl border border-caution/30 bg-surface px-3.5 py-2 text-[11px] font-bold text-caution"
              >
                <Play size={13} fill="currentColor" />
                فيديو الشرح
              </button>
            </div>

            <div className="mt-5">
              <h3 className="text-sm font-bold">استراتيجية الحل خطوة بخطوة</h3>
              <ol className="mt-3 space-y-2">
                {lesson.strategies.map((strategy, step) => (
                  <li key={strategy} className="flex items-start gap-2 text-xs leading-7 text-muted">
                    <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-paper text-[10px] font-bold text-brand">
                      {step + 1}
                    </span>
                    {strategy}
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section
            className={`bg-paper/50 p-5 sm:p-6 ${tab === "questions" ? "block" : "hidden md:block"}`}
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold">صفحة الأسئلة التفاعلية</h2>
                <p className="text-[11px] text-muted">تصحيح فوري وحل مفصّل</p>
              </div>
              <span className="rounded-full border border-line bg-surface px-3 py-1.5 text-[11px] font-bold tabular-nums text-muted">
                {stats.answered}/{skill.questions.length}
              </span>
            </div>
            <div className="space-y-4">
              {skill.questions.map((question, questionIndex) => (
                <BookQuestionCard
                  key={question.id}
                  skillId={skill.id}
                  question={question}
                  index={questionIndex}
                />
              ))}
            </div>
          </section>
        </div>

        <Scratchpad open={scratchpad} onClose={() => setScratchpad(false)} />
      </div>

      {videoTopic ? (
        <VideoModal
          open
          topic={videoTopic}
          chapterId={skill.id}
          onClose={() => setVideoTopic(null)}
        />
      ) : null}
    </div>
  );
}
