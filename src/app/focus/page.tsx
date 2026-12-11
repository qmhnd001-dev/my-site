"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertTriangle, Expand, Pause, Play, RotateCcw, Timer, Volume2, VolumeX } from "lucide-react";
import { ProgressRing } from "@/components/progress-ring";
import { useProgress } from "@/components/progress-provider";

const modes = [
  { label: "٢٥ دقيقة", seconds: 25 * 60 },
  { label: "٤٥ دقيقة", seconds: 45 * 60 },
  { label: "Qiyas Sprint", seconds: 12 * 60 },
];

const format = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

export default function FocusPage() {
  const { focusBattery, registerDistraction, addFocusCharge, distractions } = useProgress();
  const [mode, setMode] = useState(modes[0]);
  const [remaining, setRemaining] = useState(mode.seconds);
  const [running, setRunning] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [alerted, setAlerted] = useState(false);
  const [sound, setSound] = useState(true);
  const runningRef = useRef(false);
  const lastViolation = useRef(0);
  const audioRef = useRef<AudioContext | null>(null);
  runningRef.current = running;

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setRemaining((previous) => Math.max(0, previous - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  useEffect(() => {
    if (running && remaining === 0) {
      setRunning(false);
      addFocusCharge(10);
    }
  }, [running, remaining, addFocusCharge]);

  const tone = useCallback(() => {
    if (!sound) return;
    try {
      const context = audioRef.current ?? new AudioContext();
      audioRef.current = context;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "square";
      oscillator.frequency.setValueAtTime(240, context.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(120, context.currentTime + 0.35);
      gain.gain.setValueAtTime(0.12, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.4);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + 0.4);
    } catch {
      return;
    }
  }, [sound]);

  const violate = useCallback(
    (reason: string) => {
      if (!runningRef.current) return;
      const now = Date.now();
      if (now - lastViolation.current < 1500) return;
      lastViolation.current = now;
      registerDistraction();
      setLogs((previous) => [
        `${new Date().toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" })} — ${reason}`,
        ...previous,
      ].slice(0, 20));
      setAlerted(true);
      tone();
    },
    [registerDistraction, tone],
  );

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === "hidden") violate("مغادرة التبويب أثناء الجلسة");
    };
    const onBlur = () => violate("فقدان التركيز على النافذة");
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("blur", onBlur);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("blur", onBlur);
    };
  }, [violate]);

  const start = () => {
    setRemaining(mode.seconds);
    setLogs([]);
    setAlerted(false);
    setRunning(true);
  };

  const selectMode = (next: (typeof modes)[number]) => {
    setMode(next);
    setRemaining(next.seconds);
    setRunning(false);
    setAlerted(false);
  };

  const progress = Math.round(((mode.seconds - remaining) / mode.seconds) * 100);

  return (
    <div className="space-y-6">
      <section>
        <p className="mb-2 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-medium text-muted">
          <Timer size={14} className="text-brand" />
          غرفة التركيز
        </p>
        <h1 className="text-3xl font-bold sm:text-4xl">غرفة التركيز ومكافحة التشتت</h1>
        <p className="mt-2 max-w-2xl text-sm leading-7 text-muted">
          جلسة بلا إشعارات: أي مغادرة للتبويب أو فقدان للنافذة تُسجّل كمخالفة وتُخصم من بطارية التركيز.
        </p>
      </section>

      {alerted ? (
        <div className="flex items-start gap-3 rounded-2xl border border-caution/40 bg-caution/10 p-4">
          <AlertTriangle size={20} className="mt-0.5 shrink-0 text-caution" />
          <div>
            <p className="text-sm font-bold text-caution">مخالفة تشتت!</p>
            <p className="mt-1 text-xs leading-6 text-muted">
              عُد إلى الجلسة فورًا. خُصم من بطاريتك، وسُجّلت المحاولة في السجل أدناه.
            </p>
            <button
              type="button"
              onClick={() => setAlerted(false)}
              className="focus-ring mt-2 rounded-lg border border-caution/30 px-3 py-1.5 text-[11px] font-bold text-caution"
            >
              فهمت، أكمل
            </button>
          </div>
        </div>
      ) : null}

      <section className="grid gap-4 lg:grid-cols-[1fr_1.3fr]">
        <div className="card flex flex-col items-center p-6 sm:p-8">
          <div className="flex flex-wrap justify-center gap-2">
            {modes.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => selectMode(item)}
                className={`focus-ring rounded-full px-3.5 py-2 text-[11px] font-bold ${
                  mode.label === item.label
                    ? "bg-brand text-paper"
                    : "border border-line bg-paper text-muted"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="my-7">
            <ProgressRing
              value={progress}
              size={208}
              stroke={13}
              color={progress >= 100 ? "mastery" : "brand"}
              label="تقدّم الجلسة"
              sublabel={`${format(remaining)} متبقية`}
            />
          </div>
          <p className="text-2xl font-bold tabular-nums">{format(remaining)}</p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {!running ? (
              <button
                type="button"
                onClick={start}
                className="focus-ring inline-flex items-center gap-2 rounded-xl bg-brand px-6 py-3 text-sm font-bold text-paper"
              >
                <Play size={16} fill="currentColor" />
                {remaining === mode.seconds ? "ابدأ الجلسة" : "استئناف"}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setRunning(false)}
                className="focus-ring inline-flex items-center gap-2 rounded-xl border border-line bg-paper px-6 py-3 text-sm font-bold"
              >
                <Pause size={16} />
                إيقاف مؤقت
              </button>
            )}
            <button
              type="button"
              onClick={() => selectMode(mode)}
              className="focus-ring inline-flex items-center gap-2 rounded-xl border border-line px-4 py-3 text-xs font-bold text-muted"
            >
              <RotateCcw size={15} />
              إعادة
            </button>
            <button
              type="button"
              onClick={() => {
                void document.documentElement.requestFullscreen?.().catch(() => undefined);
              }}
              className="focus-ring flex h-11 w-11 items-center justify-center rounded-xl border border-line text-muted"
              aria-label="ملء الشاشة"
            >
              <Expand size={16} />
            </button>
            <button
              type="button"
              onClick={() => setSound((value) => !value)}
              aria-label={sound ? "إيقاف التنبيه الصوتي" : "تفعيل التنبيه الصوتي"}
              className="focus-ring flex h-11 w-11 items-center justify-center rounded-xl border border-line text-muted"
            >
              {sound ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <div className="card grid grid-cols-2 gap-4 p-5">
            <div>
              <p className="text-[11px] text-muted">بطارية التركيز</p>
              <p className="mt-1 text-2xl font-bold tabular-nums">{focusBattery}%</p>
            </div>
            <div>
              <p className="text-[11px] text-muted">مخالفات مسجلة</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-caution">{distractions}</p>
            </div>
          </div>
          <div className="card p-5">
            <h2 className="text-base font-bold">سجل محاولات التشتت</h2>
            {logs.length ? (
              <ul className="mt-3 space-y-2">
                {logs.map((entry, index) => (
                  <li
                    key={`${entry}-${index}`}
                    className="rounded-xl border border-caution/20 bg-caution/5 px-3 py-2 text-xs text-caution"
                  >
                    {entry}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 rounded-xl bg-paper p-4 text-xs leading-7 text-muted">
                لا توجد مخالفات بعد. حافظ على التبويب نشطًا حتى نهاية الجلسة لتحصل على شحن إضافي للبطارية.
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
