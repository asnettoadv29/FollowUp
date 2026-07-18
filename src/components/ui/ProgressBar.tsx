interface ProgressBarProps {
  value: number;
  max: number;
  color?: string;
  height?: number;
}

export function ProgressBar({ value, max, color = '#3d6d4e', height = 8 }: ProgressBarProps) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : value > 0 ? 100 : 0;
  const overBudget = max > 0 && value > max;
  return (
    <div className="w-full rounded-full bg-brand-100" style={{ height }}>
      <div
        className="rounded-full transition-all"
        style={{
          width: `${pct}%`,
          height,
          backgroundColor: overBudget ? '#dc2626' : color,
        }}
      />
    </div>
  );
}
