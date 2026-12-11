"use client";

import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  Clock3,
  ExternalLink,
  Lightbulb,
  Play,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { SkillQuiz } from "@/components/skill-quiz";
import { useProgress } from "@/components/progress-provider";
import { allSkills, getTrack, type CurriculumSkill } from "@/data/curriculum";

const CHANNEL_URL = "https://www.youtube.com/@daralharf-CH/videos";

export default function SkillDetail({ skill }: { skill: CurriculumSkill }) {
  const { getSkillStats } = useProgress();
  const track = getTrack(skill.trackId);
  const stats = getSkillStats(skill);
  const currentIndex = allSkills.findIndex((item) => item.id === skill.id);
  const nextSkill = allSkills[currentIndex + 1];

  return (
    <div className="space-y-6">
      <nav aria-label="مسار التنقل" className="flex items-center gap-1.5 text-xs text-muted">
        <Link href="/" className="hover:text-brand">الرئيسية</Link>
        <ChevronLeft size={14} />
        <Link href={`/library?track=${track.id}`} className="hover:text-brand">{track.shortTitle}</Link>
        <ChevronLeft size={14} />
        <span className="font-semibold text-ink">{skill.title}</span>
      </nav>

      <section className="card p-5 sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1.5 text-[11px] font-bold text-brand">
              <BookOpen size={13} />
              {track.shortTitle}
            </span>
            <h1 className="mt-4 text-3xl font-bold leading-snug">{skill.title}</h1>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-muted">{skill.description}</p>
          </div>
          <div className="flex shrink-0 items-center gap-4 rounded-2xl bg-paper px-4 py-3">
            <div>
              <p className="text-xl font-bold tabular-nums">{stats.mastery}%</p>
              <p className="text-[11px] text-muted">الإتقان</p>
            </div>
            <div className="h-9 w-px bg-line" />
            <div>
              <p className="text-xl font-bold tabular-nums">{stats.correct}/{skill.questions.length}</p>
              <p className="text-[11px] text-muted">صحيحة</p>
            </div>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-4 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5">
            <Clock3 size={15} />
            {skill.estimatedMinutes} دقيقة تقريبًا
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 size={15} />
            {skill.questions.length} أسئلة قياسية
          </span>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="card p-5 sm:p-6">
          <div className="mb-3 flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-mastery/10 text-mastery">
              <Sparkles size={18} />
            </span>
            <h2 className="text-base font-bold">الزبدة في ٣٠ ثانية</h2>
          </div>
          <p className="text-sm leading-8 text-ink/90">{skill.summary30s}</p>
          <p className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-medium text-muted">
            <Lightbulb size={14} className="text-mastery" />
            احفظها قبل الدخول للاختبار
          </p>
        </div>

        <div className="rounded-3xl border border-caution/30 bg-caution/5 p-5 shadow-soft sm:p-6">
          <div className="mb-3 flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-caution/15 text-caution">
              <ShieldAlert size={18} />
            </span>
            <h2 className="text-base font-bold">فخ قياس</h2>
          </div>
          <p className="text-sm leading-8 text-ink/90">{skill.qiyasTrap}</p>
          <p className="mt-4 text-[11px] font-medium text-caution">تجنّب هذا الخطأ في يوم الاختبار</p>
        </div>
      </section>

      <section className="card overflow-hidden">
        <div className="grid md:grid-cols-[1.1fr_1fr]">
          <div className="relative flex min-h-44 items-center justify-center bg-brand/10">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand text-paper shadow-soft">
              <Play size={26} fill="currentColor" />
            </span>
            <span className="absolute bottom-3 right-4 rounded-full bg-paper/80 px-3 py-1 text-[11px] font-bold text-brand">
              شرح مُرتبط بالمنهج
            </span>
          </div>
          <div className="flex flex-col justify-center gap-3 p-5 sm:p-6">
            <p className="text-[11px] font-bold text-brand">فيديو الشرح</p>
            <h2 className="text-lg font-bold">قناة daralharf</h2>
            <p className="text-sm leading-7 text-muted">
              اختر فيديو القاعدة المناسبة من القناة عبر زر «فيديو الشرح» في الكتاب التفاعلي.
            </p>
            <a
              href={CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="focus-ring mt-1 inline-flex w-fit items-center gap-2 rounded-xl border border-line bg-paper px-4 py-2.5 text-xs font-bold transition-colors hover:text-brand"
            >
              افتح الشرح على يوتيوب
              <ExternalLink size={14} />
            </a>
          </div>
        </div>
      </section>

      <SkillQuiz skill={skill} />

      {nextSkill ? (
        <Link
          href={`/library/${nextSkill.id}`}
          className="card focus-ring flex items-center justify-between gap-4 p-5 transition-transform hover:-translate-y-0.5"
        >
          <div>
            <p className="text-[11px] font-medium text-muted">المهارة التالية</p>
            <p className="mt-1 text-base font-bold">{nextSkill.title}</p>
          </div>
          <ArrowLeft size={19} className="text-brand" />
        </Link>
      ) : null}
    </div>
  );
}
