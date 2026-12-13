"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { BookOpen, GraduationCap, X } from "lucide-react";
import { withBase } from "@/lib/basePath";
import { useProgress } from "@/components/progress-provider";

const examTypes = ["القدرات", "التحصيلي"];

export function WelcomeGate() {
  const {
    hydrated,
    welcomeComplete,
    welcomeOpen,
    closeWelcome,
    completeWelcome,
    studentName,
    studentEmail,
    examType,
    examDate,
  } = useProgress();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [type, setType] = useState("القدرات");
  const [date, setDate] = useState("");
  const [step, setStep] = useState<"form" | "choices">("form");

  useEffect(() => {
    if (!welcomeOpen && welcomeComplete) return;
    setName(studentName);
    setEmail(studentEmail);
    setType(examType || "القدرات");
    setDate(examDate);
    setStep("form");
  }, [welcomeOpen, welcomeComplete, studentName, studentEmail, examType, examDate]);

  if (!hydrated || (welcomeComplete && !welcomeOpen)) return null;

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim()) return;
    completeWelcome({ name, email, examType: type, examDate: date });
    setStep("choices");
  };

  const dismiss = () => {
    if (!welcomeComplete) return;
    setStep("form");
    closeWelcome();
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="مرحبًا بك في فهم"
    >
      <div className="max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-line bg-surface p-5 shadow-2xl sm:p-7">
        <div className="mb-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold text-brand">فهم · خطوتك الأولى</p>
            <h2 className="mt-1 text-2xl font-bold">
              {step === "form" ? "مرحبًا بك! لنهيّئ خطتك" : "كل شيء جاهز — كيف تبدأ؟"}
            </h2>
            <p className="mt-1 text-xs leading-6 text-muted">
              {step === "form"
                ? "بياناتك تُحفظ على هذا الجهاز فقط، بلا حساب أو كلمة مرور."
                : `أهلًا ${studentName || "بك"}، هذه بياناتك محفوظة محليًا على جهازك.`}
            </p>
          </div>
          {welcomeComplete ? (
            <button
              type="button"
              onClick={dismiss}
              aria-label="إغلاق"
              className="focus-ring flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-paper"
            >
              <X size={17} />
            </button>
          ) : null}
        </div>

        {step === "form" ? (
          <form onSubmit={submit} className="space-y-4">
            <label className="block">
              <span className="text-xs font-bold">الاسم</span>
              <input
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="اكتب اسمك"
                className="focus-ring mt-1.5 h-11 w-full rounded-xl border border-line bg-paper px-4 text-sm"
              />
            </label>
            <label className="block">
              <span className="text-xs font-bold">البريد الإلكتروني (اختياري)</span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="name@example.com"
                className="focus-ring mt-1.5 h-11 w-full rounded-xl border border-line bg-paper px-4 text-sm"
              />
            </label>
            <fieldset>
              <legend className="text-xs font-bold">الاختبار المستهدف</legend>
              <div className="mt-2 flex gap-2">
                {examTypes.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setType(option)}
                    className={`focus-ring rounded-xl px-4 py-2.5 text-xs font-bold ${
                      type === option ? "bg-brand text-paper" : "border border-line bg-paper text-muted"
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </fieldset>
            <label className="block">
              <span className="text-xs font-bold">تاريخ الاختبار</span>
              <input
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                className="focus-ring mt-1.5 h-11 w-full rounded-xl border border-line bg-paper px-4 text-sm"
              />
              <span className="mt-1 block text-[11px] text-muted">سيُستخدم التاريخ في صفحة الخطة تلقائيًا.</span>
            </label>
            <button
              type="submit"
              className="focus-ring w-full rounded-xl bg-brand px-5 py-3 text-sm font-bold text-paper"
            >
              احفظ وابدأ
            </button>
          </form>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="card flex flex-col gap-3 p-5">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                <BookOpen size={22} />
              </span>
              <Link href="/library" onClick={dismiss} className="focus-ring text-lg font-bold hover:text-brand">
                ادرس
              </Link>
              <span className="text-xs leading-6 text-muted">ابدأ من المكتبة، ثم راجع خطتك اليومية.</span>
              <div className="mt-auto flex flex-wrap gap-3 pt-2 text-xs font-bold text-brand">
                <Link href="/library" onClick={dismiss} className="focus-ring hover:underline">
                  المكتبة
                </Link>
                <Link href="/plan" onClick={dismiss} className="focus-ring hover:underline">
                  الخطة
                </Link>
              </div>
            </div>
            <a
              href={withBase("/hall/")}
              onClick={dismiss}
              className="focus-ring card flex flex-col gap-3 p-5 transition-transform hover:-translate-y-0.5"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-caution/10 text-caution">
                <GraduationCap size={22} />
              </span>
              <span className="text-lg font-bold">جرّب محاكاة الاختبار</span>
              <span className="text-xs leading-6 text-muted">قاعة اختبار مستقلة داخل الموقع للتجربة.</span>
              <span className="mt-auto pt-2 text-xs font-bold text-brand">افتح القاعة ←</span>
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
