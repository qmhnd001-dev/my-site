interface ProgressRingProps {
  value: number;
  size?: number;
  stroke?: number;
  color?: "brand" | "mastery" | "caution";
  label?: string;
  sublabel?: string;
}

const colorClasses = {
  brand: "stroke-brand",
  mastery: "stroke-mastery",
  caution: "stroke-caution",
};

export function ProgressRing({
  value,
  size = 132,
  stroke = 10,
  color = "brand",
  label,
  sublabel,
}: ProgressRingProps) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - Math.min(100, Math.max(0, value)) / 100);

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          className="stroke-line"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          className={`${colorClasses[color]} transition-all duration-700 ease-out`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold tabular-nums">{value}%</span>
        {label ? <span className="mt-0.5 text-[11px] font-medium text-muted">{label}</span> : null}
        {sublabel ? <span className="text-[10px] text-muted">{sublabel}</span> : null}
      </div>
    </div>
  );
}
