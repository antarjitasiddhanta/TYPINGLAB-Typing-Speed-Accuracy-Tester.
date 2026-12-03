import React from 'react';

interface ProgressBarProps {
  percentage: number;
  typedCount: number;
  totalCount: number;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  percentage,
  typedCount,
  totalCount,
}) => {
  const clamped = Math.min(100, Math.max(0, percentage));

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span>Passage Progress</span>
        <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
          {typedCount} / {totalCount} chars · {clamped.toFixed(1)}%
        </span>
      </div>
      <div
        role="progressbar"
        aria-label="Passage completion progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(clamped)}
        className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden"
      >
        <div
          className="h-full bg-indigo-600 dark:bg-indigo-500 transition-transform duration-150 ease-out origin-left"
          style={{ transform: `scaleX(${clamped / 100})` }}
        />
      </div>
    </div>
  );
};
