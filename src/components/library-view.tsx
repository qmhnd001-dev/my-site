"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock3,
  Library,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Upload,
  X,
} from "lucide-react";
import { BulkImporter } from "@/components/bulk-importer";
import { useProgress } from "@/components/progress-provider";
import { allSkills, getTrack, tracks, type TrackId } from "@/data/curriculum";
import { bankStats } from "@/lib/questionBank";

type StatusFilter = "all" | "mastered" | "progress" | "new";

interface LibraryViewProps {
  initialTrack: TrackId | "all";
  initialFilter: StatusFilter;
}

const trackPills: { id: TrackId | "all"; label: string }[] = [
  { id: "all", label: "كل المسارات" },
  { id: "kommi", label: "الكمي" },
  { id: "lafzi", label: "اللفظي" },
  { id: "tahsili", label: "التحصيلي" },
];

const statusPills: { id: StatusFilter; label: string }[] = [
  { id: "all", label: "جميع المهارات" },
  { id: "progress", label: "قيد التقدّم" },
  { id: "mastered", label: "مُتقَنة" },
  { id: "new", label: "لم تبدأ" },
];

const trackBadge: Record<TrackId, string> = {
  kommi: "bg-brand/10 text-brand",
  lafzi: "bg-mastery/10 text-mastery",
  tahsili: "bg-caution/10 text-caution",
};

export default function LibraryView({ initialTrack, initialFilter }: LibraryViewProps) {
  const { getSkillStats, resetAll, resetSolved } = useProgress();
  const [activeTrack, setActiveTrack] = useState<TrackId | "all">(initialTrack);
  const [status, setStatus] = useState<StatusFilter>(initialFilter);
  const [query, setQuery] = useState("");
  const [importerOpen, setImporterOpen] = useState(false);

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim();
    return allSkills.filter((skill) => {
      if (activeTrack !== "all" && skill.trackId !== activeTrack) return false;
      const stats = getSkillStats(skill);
      if (status === "mastered" && stats.mastery !== 100) return false;
      if (status === "progress" && !(stats.answered > 0 && stats.mastery < 100)) return false;
      if (status === "new" && stats.answered !== 0) return false;
      if (!normalizedQuery) return true;
      const haystack = [
        skill.title,
        skill.description,
        skill.summary30s,
        getTrack(skill.trackId).shortTitle,
        ...skill.tags,
      ].join(" ");
      return haystack.includes(normalizedQuery);
    });
  }, [activeTrack, status, query, getSkillStats]);

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-medium text-muted">
            <Library size={14} className="text-brand" />
            مكتبة نبع الذكية
          </p>
          <h1 className="text-3xl font-bold sm:text-4xl">تعلّم المسار المناسب لك</h1>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-muted">
            {tracks.length} مسارات، {allSkills.length} مهارة، و{bankStats.total} سؤالًا بنمط القياس والتحصيلي. اختر مهارة وابدأ بملخّص ٣٠ ثانية قبل الأسئلة.
          </p>
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-80">
        <button
          type="button"
          onClick={() => setImporterOpen(true)}
          className="focus-ring inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-line bg-surface text-xs font-bold hover:text-brand"
        >
          <Upload size={15} />
          استيراد بنك أسئلة (JSON / CSV)
        </button>
        <div className="relative">
          <Search
            size={18}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="ابحث عن مهارة أو مفهوم…"
            aria-label="البحث في المهارات"
            className="focus-ring h-11 w-full rounded-2xl border border-line bg-surface pr-10 pl-10 text-sm placeholder:text-muted/70"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="مسح البحث"
              className="focus-ring absolute left-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:bg-paper"
            >
              <X size={15} />
            </button>
          ) : null}
        </div>
        </div>
      </section>

      <section className="card p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="ml-1 flex items-center gap-1.5 text-xs font-bold text-muted">
            <BookOpen size={15} />
            المسار
          </span>
          {trackPills.map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => setActiveTrack(pill.id)}
              className={`focus-ring rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                activeTrack === pill.id
                  ? "bg-brand text-paper"
                  : "border border-line bg-paper text-muted hover:text-ink"
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
          <span className="ml-1 flex items-center gap-1.5 text-xs font-bold text-muted">
            <SlidersHorizontal size={15} />
            الحالة
          </span>
          {statusPills.map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => setStatus(pill.id)}
              className={`focus-ring rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                status === pill.id
                  ? "bg-ink text-paper"
                  : "border border-line bg-paper text-muted hover:text-ink"
              }`}
            >
              {pill.label}
            </button>
          ))}
          <span className="mr-auto text-xs text-muted">{filtered.length} مهارة مطابقة</span>
        </div>
      </section>

      {filtered.length ? (
        <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((skill) => {
            const track = getTrack(skill.trackId);
            const stats = getSkillStats(skill);
            return (
              <Link
                key={skill.id}
                href={`/library/${skill.id}`}
                className="card focus-ring group flex flex-col p-5 transition-transform hover:-translate-y-0.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${trackBadge[skill.trackId]}`}>
                    {track.shortTitle}
                  </span>
                  {stats.mastery === 100 ? (
                    <CheckCircle2 size={20} className="text-mastery" />
                  ) : (
                    <span className="text-[11px] font-medium text-muted">{stats.answered}/٤ مجابة</span>
                  )}
                </div>
                <h2 className="mt-4 text-lg font-bold leading-snug">{skill.title}</h2>
                <p className="mt-2 line-clamp-2 text-xs leading-6 text-muted">{skill.description}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {skill.tags.slice(0, 3).map((tag) => (
                    <span key={tag} className="chip !py-1 !text-[10px]">{tag}</span>
                  ))}
                </div>
                <div className="mt-5 flex items-center gap-3">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-paper">
                    <div
                      className="h-full rounded-full bg-mastery transition-all duration-500"
                      style={{ width: `${stats.mastery}%` }}
                    />
                  </div>
                  <span className="text-xs font-bold tabular-nums">{stats.mastery}%</span>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
                  <span className="inline-flex items-center gap-1.5 text-[11px] text-muted">
                    <Clock3 size={14} />
                    {skill.estimatedMinutes} دقيقة · {skill.questions.length} أسئلة
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-brand">
                    ابدأ
                    <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-1" />
                  </span>
                </div>
              </Link>
            );
          })}
        </section>
      ) : (
        <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
          <Search size={28} className="text-muted" />
          <h2 className="text-lg font-bold">لا توجد مهارات مطابقة</h2>
          <p className="max-w-sm text-sm leading-7 text-muted">
            جرّب كلمة بحث أخرى أو أزل أحد الفلاتر للعودة إلى قائمة المهارات الكاملة.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveTrack("all");
              setStatus("all");
              setQuery("");
            }}
            className="focus-ring mt-2 rounded-xl border border-line bg-paper px-4 py-2 text-xs font-bold"
          >
            إعادة ضبط الفلاتر
          </button>
        </div>
      )}

      <div className="flex flex-wrap justify-end gap-3">
        <button
          type="button"
          onClick={() => {
            if (window.confirm("سيتم السماح بإعادة ظهور الأسئلة التي حلّيتها. هل تريد المتابعة؟")) resetSolved();
          }}
          className="focus-ring inline-flex items-center gap-1.5 rounded-xl px-2 py-1.5 text-[11px] font-medium text-muted hover:text-brand"
        >
          <RotateCcw size={13} />
          إعادة ضبط منع التكرار
        </button>
        <button
          type="button"
          onClick={() => {
            if (window.confirm("سيتم حذف كل إجاباتك المحفوظة. هل تريد المتابعة؟")) resetAll();
          }}
          className="focus-ring inline-flex items-center gap-1.5 rounded-xl px-2 py-1.5 text-[11px] font-medium text-muted hover:text-caution"
        >
          <RotateCcw size={13} />
          تصفير التقدم المحفوظ
        </button>
      </div>

      <BulkImporter
        open={importerOpen}
        onClose={() => setImporterOpen(false)}
        onSaved={(count) => window.alert(`تم حفظ ${count} سؤالًا في بنكك الخاص`)}
      />
    </div>
  );
}
