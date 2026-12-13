"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  BatteryMedium,
  Check,
  Heart,
  Play,
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import { useProgress } from "@/components/progress-provider";
import {
  pickUnrepeated,
  type BankQuestion,
} from "@/lib/questionBank";

const letters = ["أ", "ب", "ج", "د"];
const BEST_KEY = "rakz-game-best";

type Phase = "idle" | "playing" | "over";

export default function GamePage() {
  const { solvedIds, recordAnswer, markSolved, addFocusCharge, focusBattery } = useProgress();
  const [phase, setPhase] = useState<Phase>("idle");
  const [seconds, setSeconds] = useState(60);
  const [hearts, setHearts] = useState(3);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const [sound, setSound] = useState(true);
  const [question, setQuestion] = useState<BankQuestion | null>(null);
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [used, setUsed] = useState<string[]>([]);
  const audioRef = useRef<AudioContext | null>(null);
  const chargedRef = useRef(false);

  useEffect(() => {
    try {
      setBest(Number(window.sessionStorage.getItem(BEST_KEY) ?? "0") || 0);
    } catch {
      setBest(0);
    }
  }, []);

  useEffect(() => {
    if (phase !== "playing") return;
    const timer = window.setInterval(() => {
      setSeconds((previous) => {
        if (previous <= 1) {
          window.setTimeout(() => setPhase("over"), 0);
          return 0;
        }
        return previous - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phase !== "over") return;
    if (score > best) {
      setBest(score);
      try {
        window.sessionStorage.setItem(BEST_KEY, String(score));
      } catch {
        return;
      }
    }
    if (!chargedRef.current && score > 0) {
      chargedRef.current = true;
      addFocusCharge(Math.min(12, Math.ceil(score / 25)));
    }
  }, [phase, score, best, addFocusCharge]);

  const beep = useCallback(
    (frequency: number, duration: number) => {
      if (!sound) return;
      try {
        const context = audioRef.current ?? new AudioContext();
        audioRef.current = context;
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = "sine";
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0.09, context.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration);
        oscillator.connect(gain).connect(context.destination);
        oscillator.start();
        oscillator.stop(context.currentTime + duration);
      } catch {
        return;
      }
    },
    [sound],
  );

  const nextQuestion = useCallback(
    (usedIds: string[]) => {
      const next = pickUnrepeated({
        pool: "all",
        solvedIds: [...solvedIds, ...usedIds],
        count: 1,
      })[0];
      setQuestion(next ?? null);
      setFeedback(null);
      setPicked(null);
    },
    [solvedIds],
  );

  const start = () => {
    setSeconds(60);
    setHearts(3);
    setScore(0);
    setStreak(0);
    setUsed([]);
    setFeedback(null);
    chargedRef.current = false;
    setPhase("playing");
    nextQuestion([]);
  };

  useEffect(() => {
    if (phase !== "playing" || !feedback) return;
    const timeout = window.setTimeout(() => {
      if (hearts <= 0) {
        setPhase("over");
        return;
      }
      nextQuestion(used);
    }, 950);
    return () => window.clearTimeout(timeout);
  }, [feedback, hearts, used, phase, nextQuestion]);

  const answer = (index: number) => {
    if (!question || feedback || phase !== "playing") return;
    const correct = index === question.correctIndex;
    recordAnswer("game", question.id, index, question.correctIndex);
    setPicked(index);
    setUsed((previous) => [...previous, question.id]);
    if (correct) {
      const multiplier = Math.min(4, streak + 1);
      setScore((previous) => previous + 10 * multiplier);
      setStreak((previous) => previous + 1);
      if (streak >= 1) setSeconds((previous) => Math.min(99, previous + 3));
      beep(720, 0.12);
      setFeedback("correct");
    } else {
      setHearts((previous) => previous - 1);
      setStreak(0);
      beep(190, 0.28);
      setFeedback("wrong");
    }
  };

  const skip = () => {
    if (!question || feedback) return;
    markSolved(question.id);
    setUsed((previous) => [...previous, question.id]);
    nextQuestion([...used, question.id]);
  };

  const multiplier = Math.min(4, Math.max(1, streak));

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-medium text-muted">
            <Zap size={14} className="text-caution" />
            تحدي البرق
          </p>
          <h1 className="text-3xl font-bold sm:text-4xl">العب وحل بسرعة</h1>
          <p className="mt-2 max-w-xl text-sm leading-7 text-muted">
            ٦٠ ثانية، ٣ قلوب، وأسئلة لا تتكرر. كل إجابتين متتاليتين تمنحك ٣ ثوانٍ إضافية ونتائج مضاعفة.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2.5 text-xs font-bold">
            <Trophy size={16} className="text-caution" />
            أفضل نتيجة: {best}
          </span>
          <span className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2.5 text-xs font-bold">
            <BatteryMedium size={16} className="text-mastery" />
            {focusBattery}%
          </span>
          <button
            type="button"
            onClick={() => setSound((value) => !value)}
            aria-label={sound ? "إيقاف الصوت" : "تفعيل الصوت"}
            className="focus-ring flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface text-muted"
          >
            {sound ? <Volume2 size={17} /> : <VolumeX size={17} />}
          </button>
        </div>
      </section>

      <section className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line bg-paper/60 px-5 py-4">
          <div className="flex items-center gap-5">
            <div>
              <p className="text-[10px] text-muted">الوقت المتبقي</p>
              <p className={`text-3xl font-bold tabular-nums ${seconds <= 10 ? "text-caution" : ""}`}>
                {seconds}ث
              </p>
            </div>
            <div>
              <p className="text-[10px] text-muted">القلوب</p>
              <div className="flex items-center gap-1 pt-1">
                {[1, 2, 3].map((heart) => (
                  <Heart
                    key={heart}
                    size={20}
                    className={heart <= hearts ? "fill-caution text-caution" : "text-line"}
                  />
                ))}
              </div>
            </div>
            <div>
              <p className="text-[10px] text-muted">النقاط</p>
              <p className="text-2xl font-bold tabular-nums">{score}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-brand/10 px-3 py-1.5 text-xs font-bold text-brand">
              مضاعف x{multiplier}
            </span>
            {streak > 0 ? (
              <span className="rounded-full bg-mastery/10 px-3 py-1.5 text-xs font-bold text-mastery">
                سلسلة {streak}
              </span>
            ) : null}
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-line">
            <div
              className="h-full rounded-full bg-brand transition-all duration-500"
              style={{ width: `${(seconds / 60) * 100}%` }}
            />
          </div>
        </div>

        {phase === "idle" ? (
          <div className="flex flex-col items-center gap-4 px-6 py-16 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand/10 text-brand">
              <Play size={28} fill="currentColor" />
            </span>
            <h2 className="text-2xl font-bold">جاهز للتحدي؟</h2>
            <p className="max-w-md text-sm leading-7 text-muted">
              ابدأ الآن، وستُسحب الأسئلة من بنوك الرياضيات التحصيلية والقدرات الكمية واللفظية دون تكرار.
            </p>
            <button
              type="button"
              onClick={start}
              className="focus-ring rounded-xl bg-brand px-6 py-3 text-sm font-bold text-paper"
            >
              ابدأ التحدي
            </button>
          </div>
        ) : phase === "over" ? (
          <div className="flex flex-col items-center gap-4 px-6 py-16 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-caution/10 text-caution">
              <Trophy size={28} />
            </span>
            <h2 className="text-2xl font-bold">انتهى الوقت!</h2>
            <p className="text-sm text-muted">
              نتيجتك {score} نقطة — أفضل نتيجة {best}. تم شحن بطارية تركيزك.
            </p>
            <button
              type="button"
              onClick={start}
              className="focus-ring inline-flex items-center gap-2 rounded-xl bg-brand px-6 py-3 text-sm font-bold text-paper"
            >
              <RotateCcw size={16} />
              العب مرة أخرى
            </button>
          </div>
        ) : question ? (
          <div className="p-5 sm:p-7">
            <div className="mb-4 flex items-center justify-between text-xs text-muted">
              <span className="rounded-full bg-paper px-3 py-1.5 font-bold">{question.topic}</span>
                <span>{question.bank === "tahsili-math" ? "تحصيلي" : question.bank === "quant" ? "كمي" : "لفظي"}</span>
            </div>
            <p className="text-base font-bold leading-9 sm:text-lg">{question.questionText}</p>
            <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
              {question.options.map((option, optionIndex) => {
                const revealCorrect = feedback !== null && optionIndex === question.correctIndex;
                const wrongPick = feedback === "wrong" && picked === optionIndex;
                return (
                  <button
                    key={`${question.id}-${optionIndex}`}
                    type="button"
                    disabled={feedback !== null}
                    onClick={() => answer(optionIndex)}
                    className={`focus-ring flex items-center gap-3 rounded-2xl border px-4 py-3.5 text-right text-sm font-medium transition-colors ${
                      revealCorrect
                        ? "border-mastery bg-mastery/10 text-mastery"
                        : wrongPick
                          ? "border-caution bg-caution/10 text-caution"
                          : "border-line bg-surface hover:border-brand/40"
                    }`}
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-paper text-xs font-bold">
                      {letters[optionIndex]}
                    </span>
                    <span className="flex-1">{option}</span>
                    {revealCorrect ? <Check size={16} /> : null}
                  </button>
                );
              })}
            </div>
            {feedback ? (
              <div
                className={`mt-4 rounded-2xl border p-4 text-xs leading-7 ${
                  feedback === "correct"
                    ? "border-mastery/30 bg-mastery/5 text-mastery"
                    : "border-caution/30 bg-caution/5 text-caution"
                }`}
              >
                <p className="font-bold">
                  {feedback === "correct" ? `صحيح! +${10 * multiplier} نقطة` : "إجابة خاطئة — تابع"}
                </p>
                <p className="mt-2 text-ink/90">{question.explanation}</p>
              </div>
            ) : (
              <div className="mt-4 flex justify-end">
                <button type="button" onClick={skip} className="focus-ring text-xs font-medium text-muted hover:text-brand">
                  تخطي السؤال
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="px-6 py-16 text-center text-sm text-muted">
            لا توجد أسئلة غير محلولة. أعد ضبط منع التكرار من المكتبة للمتابعة.
          </div>
        )}
      </section>
    </div>
  );
}
