import React from 'react';
import { formatElapsedSec, formatTimerMs } from '../engine/typingEngine';
import { TestStatus, TypingMetrics, WpmSample } from '../types/typing';
import { ErrorDistribution } from './ErrorDistribution';

interface LiveAnalyticsProps {
  metrics: TypingMetrics;
  status: TestStatus;
  errorDistribution: Record<string, number>;
  wpmTimeline: WpmSample[];
}

export const LiveAnalytics: React.FC<LiveAnalyticsProps> = ({
  metrics,
  status,
  errorDistribution,
  wpmTimeline,
}) => {
  const accuracyDisplay =
    metrics.totalTypedChars === 0 && status === 'idle'
      ? '—'
      : `${metrics.accuracy.toFixed(2)}%`;

  // Build SVG sparkline path from live WPM samples
  const maxSparkWpm = Math.max(
    40,
    ...wpmTimeline.map((s) => Math.max(s.netWpm, s.grossWpm))
  );
  const sparkPoints = wpmTimeline.map((sample, idx) => {
    const x =
      wpmTimeline.length <= 1 ? 260 : (idx / (wpmTimeline.length - 1)) * 260;
    const y = 52 - (sample.netWpm / maxSparkWpm) * 44;
    return `${x.toFixed(1)},${Math.max(4, Math.min(52, y)).toFixed(1)}`;
  });

  return (
    <aside aria-label="Live typing analytics" className="space-y-4">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-sm font-semibold text-[#111827] dark:text-slate-100">
            Live Analytics
          </h2>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {status === 'idle'
              ? 'Waiting for first key'
              : status === 'running'
                ? 'Updating live'
                : 'Final snapshot'}
          </span>
        </div>

        {/* 8 Core Live Metrics */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-4 pt-4">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Live WPM</div>
            <div className="mt-0.5 font-mono text-2xl font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
              {metrics.netWpm.toFixed(1)}
            </div>
            <div className="text-xs font-mono text-slate-400 dark:text-slate-500 tabular-nums">
              Gross {metrics.grossWpm.toFixed(1)}
            </div>
          </div>

          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Accuracy</div>
            <div className="mt-0.5 font-mono text-2xl font-bold text-[#111827] dark:text-slate-100 tabular-nums">
              {accuracyDisplay}
            </div>
            <div className="text-xs font-mono text-slate-400 dark:text-slate-500 tabular-nums">
              {metrics.backspaceCorrections} backspaces
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="text-xs text-slate-500 dark:text-slate-400">Elapsed Time</div>
            <div className="mt-0.5 font-mono text-base font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
              {formatElapsedSec(metrics.elapsedMs)}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="text-xs text-slate-500 dark:text-slate-400">Remaining Time</div>
            <div className="mt-0.5 font-mono text-base font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
              {formatTimerMs(metrics.remainingMs)}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="text-xs text-slate-500 dark:text-slate-400">Error Attempts</div>
            <div className="mt-0.5 font-mono text-base font-semibold text-rose-600 dark:text-rose-400 tabular-nums">
              {metrics.totalIncorrectAttempts}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="text-xs text-slate-500 dark:text-slate-400">Progress</div>
            <div className="mt-0.5 font-mono text-base font-semibold text-cyan-600 dark:text-cyan-400 tabular-nums">
              {metrics.completionPercentage.toFixed(1)}%
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="text-xs text-slate-500 dark:text-slate-400">Correct Chars</div>
            <div className="mt-0.5 font-mono text-base font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {metrics.correctChars}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="text-xs text-slate-500 dark:text-slate-400">Incorrect Chars</div>
            <div className="mt-0.5 font-mono text-base font-semibold text-amber-600 dark:text-amber-400 tabular-nums">
              {metrics.currentIncorrectChars}
            </div>
          </div>
        </div>

        {/* Live WPM Pace Curve */}
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2">
            <span>Speed Rhythm</span>
            <span className="font-mono tabular-nums">
              {wpmTimeline.length > 0 ? `${wpmTimeline.length} samples` : 'Sampling every 2s'}
            </span>
          </div>
          {wpmTimeline.length >= 2 ? (
            <svg
              viewBox="0 0 260 56"
              className="w-full h-14 overflow-visible"
              role="img"
              aria-label="Live WPM trend sparkline"
            >
              <polyline
                fill="none"
                stroke="#6366F1"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={sparkPoints.join(' ')}
              />
            </svg>
          ) : (
            <div className="h-14 flex items-center justify-center rounded-lg bg-slate-50 dark:bg-slate-900/60 text-xs text-slate-400 dark:text-slate-500">
              WPM curve appears after a few seconds of typing
            </div>
          )}
        </div>
      </div>

      <ErrorDistribution
        errorDistribution={errorDistribution}
        totalIncorrectAttempts={metrics.totalIncorrectAttempts}
        maxItems={6}
        compact
      />
    </aside>
  );
};
