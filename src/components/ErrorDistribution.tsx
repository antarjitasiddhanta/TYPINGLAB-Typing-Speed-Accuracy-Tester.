import React from 'react';
import { getSortedErrorDistribution } from '../engine/typingEngine';

interface ErrorDistributionProps {
  errorDistribution: Record<string, number>;
  totalIncorrectAttempts: number;
  maxItems?: number;
  compact?: boolean;
}

export const ErrorDistribution: React.FC<ErrorDistributionProps> = ({
  errorDistribution,
  totalIncorrectAttempts,
  maxItems = 8,
  compact = false,
}) => {
  const items = getSortedErrorDistribution(errorDistribution).slice(0, maxItems);
  const maxCount = items.length > 0 ? items[0].count : 1;

  return (
    <section
      aria-label="Error distribution analytics"
      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4 sm:p-5"
    >
      <div className="flex items-center justify-between gap-4 mb-3">
        <h3 className="text-sm font-semibold text-[#111827] dark:text-slate-100">
          Error Distribution
        </h3>
        <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
          Total errors: {totalIncorrectAttempts}
        </span>
      </div>

      {items.length === 0 ? (
        <p className="text-xs text-slate-500 dark:text-slate-400 py-3">
          No character errors recorded yet. Mistyped keys will appear here in real time.
        </p>
      ) : (
        <div className={compact ? 'space-y-2' : 'space-y-2.5'}>
          {items.map((item) => {
            const barWidthPct = Math.max(6, (item.count / maxCount) * 100);
            return (
              <div key={item.char} className="grid grid-cols-[52px_1fr_auto] items-center gap-3">
                <span className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded px-2 py-1 text-center truncate">
                  {item.label}
                </span>

                <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-rose-500 dark:bg-rose-400 transition-all duration-150"
                    style={{ width: `${barWidthPct}%` }}
                  />
                </div>

                <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap">
                  {item.count} ({item.percentage.toFixed(0)}%)
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
