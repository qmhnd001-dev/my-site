"use client";

import Link from "next/link";
import {
  ArrowLeft,
  BatteryMedium,
  BookOpen,
  Clock3,
  Flame,
  GraduationCap,
  ListChecks,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import { ProgressRing } from "@/components/progress-ring";
import { useProgress } from "@/components/progress-provider";
import { allSkills, totalQuestions, tracks, type TrackId } from "@/data/curriculum";
import { withBase } from "@/lib/basePath";

const trackIconColor: Record<TrackId, string> = {
  kommi: "bg-brand/10 text-brand",
  lafzi: "bg-mastery/10 text-mastery",
  tahsili: "bg-caution/10 text-caution",
};

export default function DashboardPage() {
  const {
    readiness,
    focusBattery,
    dailyAnswered,
    totalAnswered,
    totalCorrect,
    completedSkills,
    studentName,
    examType,
    examDate,
    openWelcome,
    restartSession,
    getSkillStats,
  } = useProgress();

  const mission =
    allSkills
      .filter((skill) => {
        const stats = getSkillStats(skill);
        return stats.answered > 0 && stats.mastery < 100;
      })
      .sort((a, b) => getSkillStats(a).mastery - getSkillStats(b).mastery)[0] ??
    allSkills.find((skill) => getSkillStats(skill).answered === 0) ??
    allSkills[0];
  const missionStats = getSkillStats(mission);
  const batteryLevel = Math.round(focusBattery / 20);
  const hasStarted = totalAnswered > 0 || dailyAnswered > 0;
  const dailyGoal = 6;

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-medium text-muted">
            <Sparkles size={14} className="text-caution" />
            خطتك اليومية جاهزة
          </p>
          <h1 className="text-3xl font-bold leading-tight sm:text-4xl">
            أهلاً بك في فهم
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-7 text-muted">
            كل مهارة صغيرة تقربك من الدرجة التي تريدها. ابدأ بالزبدة في ٣٠ ثانية، ثم اختبر نفسك فورًا.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/library"
            className="focus-ring inline-flex w-fit items-center gap-2 rounded-2xl bg-brand px-5 py-3 text-sm font-bold text-paper transition-opacity hover:opacity-90"
          >
            افتح المكتبة الذكية
            <ArrowLeft size={17} />
          </Link>
          <button
            type="button"
            onClick={restartSession}
            className="focus-ring rounded-xl border border-line bg-surface px-3 py-2 text-[11px] font-bold text-muted hover:text-brand"
          >
            ابدأ من جديد
          </button>
        </div>
      </section>

      {studentName ? (
        <section className="card flex flex-wrap items-center justify-between gap-3 p-4 text-xs">
          <span className="text-muted">
            أهلًا <strong className="font-bold text-ink">{studentName}</strong>
            {examType ? ` · الاختبار المستهدف: ${examType}` : ""}
            {examDate ? ` · الموعد: ${examDate}` : ""}
          </span>
          <button
            type="button"
            onClick={openWelcome}
            className="focus-ring rounded-lg border border-line bg-paper px-3 py-1.5 font-bold text-brand"
          >
            تعديل البيانات
          </button>
        </section>
      ) : null}

      <section className="grid gap-4 md:grid-cols-2">
        <div className="card flex flex-col gap-4 p-6">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand/10 text-brand">
            <BookOpen size={24} />
          </span>
          <h2 className="text-2xl font-bold">ادرس</h2>
          <p className="text-sm leading-7 text-muted">
            ابدأ بالمكتبة التفاعلية، ثم تابع جرعاتك اليومية حسب موعد اختبارك.
          </p>
          <div className="mt-auto flex flex-wrap gap-3 pt-2 text-xs font-bold text-brand">
            <Link href="/library" className="focus-ring rounded-xl border border-line bg-paper px-4 py-2.5 hover:text-brand">
              افتح المكتبة
            </Link>
            <Link href="/plan" className="focus-ring rounded-xl border border-line bg-paper px-4 py-2.5 hover:text-brand">
              خطتي اليومية
            </Link>
          </div>
        </div>
        <a
          href={withBase("/hall/")}
          className="card focus-ring flex flex-col gap-4 p-6 transition-transform hover:-translate-y-0.5"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-caution/10 text-caution">
            <GraduationCap size={24} />
          </span>
          <h2 className="text-2xl font-bold">جرّب محاكاة الاختبار</h2>
          <p className="text-sm leading-7 text-muted">
            قاعة اختبار مستقلة لمحاكاة أجواء الاختبار، تعمل داخل الموقع مباشرة.
          </p>
          <span className="mt-auto inline-flex items-center gap-2 pt-2 text-xs font-bold text-brand">
            افتح قاعة الاختبار (محوسب وورقي)
            <ArrowLeft size={14} />
          </span>
        </a>
      </section>

      <section className="grid gap-4 md:grid-cols-12">
        <div className="card p-5 md:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold">جاهزية الاختبار</h2>
              <p className="mt-1 text-xs text-muted">نسبة الإتقان عبر المسارات الثلاثة</p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand/10 text-brand">
              <Target size={20} />
            </span>
          </div>
          <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
            <ProgressRing value={readiness} label="جاهزية" />
            <div className="w-full space-y-3">
              {tracks.map((track) => {
                const mastered = track.skills.reduce(
                  (sum, skill) => sum + getSkillStats(skill).mastery,
                  0,
                );
                const value = Math.round(mastered / track.skills.length);
                return (
                  <div key={track.id}>
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="font-semibold">{track.shortTitle}</span>
                      <span className="tabular-nums text-muted">{value}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-paper">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${
                          track.id === "kommi"
                            ? "bg-brand"
                            : track.id === "lafzi"
                              ? "bg-mastery"
                              : "bg-caution"
                        }`}
                        style={{ width: `${value}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="mt-5 flex items-center gap-2 border-t border-line pt-4 text-xs text-muted">
            <TrendingUp size={15} className="text-mastery" />
            {hasStarted
              ? `أجبت بشكل صحيح عن ${totalCorrect} من ${totalQuestions} سؤالًا في بنك الأسئلة`
              : "لم تبدأ بعد — أجب عن أول سؤال لتبدأ قياس جاهزيتك."}
          </div>
        </div>

        <div className="card p-5 md:col-span-3">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold">بطارية التركيز</h2>
              <p className="mt-1 text-xs text-muted">طاقتك للجلسة الحالية</p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-caution/10 text-caution">
              <BatteryMedium size={20} />
            </span>
          </div>
          <div
            className="flex items-end gap-1.5"
            aria-label={hasStarted ? `بطارية التركيز ${focusBattery} بالمئة` : "بطارية التركيز لم تبدأ بعد"}
          >
            {[1, 2, 3, 4, 5].map((segment) => (
              <div
                key={segment}
                className={`h-12 flex-1 rounded-lg transition-colors duration-500 ${
                  hasStarted && segment <= batteryLevel
                    ? focusBattery < 50
                      ? "bg-caution"
                      : "bg-mastery"
                    : "bg-paper"
                }`}
              />
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between text-xs">
            <span className="font-bold tabular-nums text-lg">
              {hasStarted ? `${focusBattery}%` : "لم تبدأ بعد"}
            </span>
            <span className="text-muted">{dailyAnswered} أسئلة اليوم</span>
          </div>
          <div className="mt-5 rounded-2xl bg-paper p-3 text-xs leading-6 text-muted">
            هدفك اليوم: {dailyGoal} أسئلة. توقّف قليلًا كل ٢٠ دقيقة للحفاظ على بطاريتك.
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-3xl border border-brand/20 bg-brand p-5 text-paper shadow-soft md:col-span-4">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-paper/15 px-3 py-1.5 text-xs font-bold">
              <Flame size={14} />
              مهمة الدقيقة العشر
            </span>
            <h2 className="mt-4 text-xl font-bold leading-relaxed">{mission.title}</h2>
            <p className="mt-2 text-sm leading-7 opacity-90">
              راجع «الزبدة في ٣٠ ثانية»، ثم حلّ ٤ أسئلة قياسية في أقل من {mission.estimatedMinutes} دقيقة.
            </p>
          </div>
          <div className="mt-5 flex items-center justify-between gap-3 border-t border-paper/20 pt-4">
            <span className="text-xs opacity-90">
              {hasStarted
                ? `تقدّمك: ${missionStats.correct}/${mission.questions.length} إجابات صحيحة`
                : "لم تبدأ بعد"}
            </span>
            <Link
              href={`/library/${mission.id}`}
              className="focus-ring inline-flex items-center gap-1.5 rounded-xl bg-paper px-4 py-2.5 text-xs font-bold text-brand transition-opacity hover:opacity-90"
            >
              ابدأ الآن
              <ArrowLeft size={15} />
            </Link>
          </div>
        </div>

        {tracks.map((track) => {
          const mastery = Math.round(
            track.skills.reduce((sum, skill) => sum + getSkillStats(skill).mastery, 0) /
              track.skills.length,
          );
          return (
            <Link
              key={track.id}
              href={`/library?track=${track.id}`}
              className="card focus-ring group p-5 transition-transform hover:-translate-y-0.5 md:col-span-4"
            >
              <div className="flex items-start justify-between gap-3">
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-2xl ${trackIconColor[track.id]}`}
                >
                  <BookOpen size={21} />
                </span>
                <span className="rounded-full border border-line bg-paper px-3 py-1 text-[11px] font-medium text-muted">
                  {track.skills.length} مهارات
                </span>
              </div>
              <h3 className="mt-4 text-lg font-bold">{track.shortTitle}</h3>
              <p className="mt-3 line-clamp-2 text-xs leading-6 text-muted">{track.description}</p>
              <div className="mt-5 flex items-center gap-3">
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-paper">
                  <div className="h-full rounded-full bg-ink/70" style={{ width: `${mastery}%` }} />
                </div>
                <span className="text-xs font-bold tabular-nums">{mastery}%</span>
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-brand">
                تصفّح المسار
                <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-1" />
              </span>
            </Link>
          );
        })}

        <a
          href={withBase("/hall/")}
          className="card focus-ring group flex flex-col p-5 transition-transform hover:-translate-y-0.5 md:col-span-4"
        >
          <div className="flex items-start justify-between gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-caution/10 text-caution">
              <GraduationCap size={21} />
            </span>
            <span className="rounded-full border border-line bg-paper px-3 py-1 text-[11px] font-medium text-muted">
              محاكاة
            </span>
          </div>
          <h3 className="mt-4 text-lg font-bold">قاعة الاختبار (محوسب وورقي)</h3>
          <p className="mt-3 line-clamp-2 text-xs leading-6 text-muted">
            جرّب أجواء الاختبار في قاعة مستقلة بأسئلة وصوت وتوقيت.
          </p>
          <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-xs font-bold text-brand">
            افتح القاعة
            <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-1" />
          </span>
        </a>

        <div className="card grid grid-cols-2 gap-4 p-5 sm:grid-cols-4 md:col-span-12">
          {[
            { icon: ListChecks, label: "أسئلة مجابة", value: totalAnswered },
            { icon: Target, label: "إجابات صحيحة", value: totalCorrect },
            { icon: Sparkles, label: "مهارات مكتملة", value: completedSkills },
            { icon: Clock3, label: "دقائق تركيز اليوم", value: dailyAnswered * 3 },
          ].map((stat) => (
            <div key={stat.label} className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-paper text-muted">
                <stat.icon size={17} />
              </span>
              <div>
                <p className="text-xl font-bold tabular-nums">{stat.value}</p>
                <p className="text-[11px] text-muted">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
