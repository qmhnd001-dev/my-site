"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Eraser, PenLine, Trash2, X } from "lucide-react";

interface ScratchpadProps {
  open: boolean;
  onClose: () => void;
}

const colors = [
  { label: "حبر داكن", value: "#1E242B", width: 3 },
  { label: "أزرق تركوازي", value: "#1F4E5B", width: 3 },
  { label: "أحمر", value: "#C0392B", width: 3 },
  { label: "تحديد", value: "rgba(217,119,6,0.35)", width: 14 },
];

export function Scratchpad({ open, onClose }: ScratchpadProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawing = useRef(false);
  const [colorIndex, setColorIndex] = useState(0);
  const [thickness, setThickness] = useState(3);
  const [eraser, setEraser] = useState(false);

  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const ratio = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.floor(rect.width * ratio));
      canvas.height = Math.max(1, Math.floor(rect.height * ratio));
      const context = canvas.getContext("2d");
      if (context) context.scale(ratio, ratio);
    };
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [open]);

  if (!open) return null;

  const point = (event: PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };

  const start = (event: PointerEvent<HTMLCanvasElement>) => {
    const context = canvasRef.current?.getContext("2d");
    if (!context) return;
    const { x, y } = point(event);
    context.globalCompositeOperation = eraser ? "destination-out" : "source-over";
    context.strokeStyle = eraser ? "rgba(0,0,0,1)" : colors[colorIndex].value;
    context.lineWidth = eraser ? thickness * 6 : thickness;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x + 0.1, y + 0.1);
    context.stroke();
    drawing.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const move = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const context = canvasRef.current?.getContext("2d");
    if (!context) return;
    const { x, y } = point(event);
    context.lineTo(x, y);
    context.stroke();
  };

  const stop = (event: PointerEvent<HTMLCanvasElement>) => {
    drawing.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const clear = () => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
  };

  return (
    <div className="absolute inset-0 z-40 overflow-hidden rounded-3xl bg-paper/88 backdrop-blur-[1px]">
      <canvas
        ref={canvasRef}
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={stop}
        onPointerCancel={stop}
        className="absolute inset-0 h-full w-full cursor-crosshair touch-none"
        aria-label="سبورة الحل للرسم والمسح"
      />
      <div className="absolute inset-x-2 bottom-3 mx-auto flex w-fit max-w-full flex-wrap items-center justify-center gap-2 rounded-2xl border border-line bg-surface/95 px-3 py-2 shadow-soft">
        {colors.map((color, index) => (
          <button
            key={color.label}
            type="button"
            aria-label={color.label}
            title={color.label}
            onClick={() => {
              setColorIndex(index);
              setThickness(color.width);
              setEraser(false);
            }}
            className={`focus-ring h-7 w-7 rounded-full border-2 transition-transform ${
              colorIndex === index && !eraser ? "scale-110 border-brand" : "border-line"
            }`}
            style={{ backgroundColor: color.value }}
          />
        ))}
        <span className="mx-1 h-6 w-px bg-line" />
        <input
          type="range"
          min={1}
          max={16}
          value={thickness}
          onChange={(event) => setThickness(Number(event.target.value))}
          aria-label="سماكة القلم"
          className="w-20 accent-brand"
        />
        <button
          type="button"
          onClick={() => setEraser((value) => !value)}
          aria-label="ممحاة"
          className={`focus-ring flex h-8 w-8 items-center justify-center rounded-lg ${
            eraser ? "bg-brand text-paper" : "text-muted hover:bg-paper"
          }`}
        >
          <Eraser size={16} />
        </button>
        <button
          type="button"
          onClick={clear}
          aria-label="مسح السبورة"
          className="focus-ring flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:text-caution"
        >
          <Trash2 size={16} />
        </button>
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق السبورة"
          className="focus-ring flex h-8 w-8 items-center justify-center rounded-lg bg-paper text-muted hover:text-brand"
        >
          <X size={16} />
        </button>
      </div>
      <div className="pointer-events-none absolute right-3 top-3 flex items-center gap-1.5 rounded-full border border-line bg-surface/90 px-3 py-1.5 text-[11px] font-bold text-muted">
        <PenLine size={13} className="text-brand" />
        سبورة الحل — اكتب مباشرة فوق الصفحة
      </div>
    </div>
  );
}
