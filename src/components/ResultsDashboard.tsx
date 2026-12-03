import React from 'react';
import { ArrowLeft, Award, History, RefreshCw, Shuffle } from 'lucide-react';
import { getPerformanceFeedback } from '../engine/typingEngine';
import { RecordBreakthrough, TestResult } from '../types/typing';
import { ErrorDistribution } from './ErrorDistribution';

interface ResultsDashboardProps {
  result: TestResult;
  breakthrough: RecordBreakthrough | null;
  onTryAgain: () => void;
  onNewPassage: () => void;
  onBackToDashboard: () => void;
  onViewHistory: () => void;
}

export const ResultsDashboard: React.FC<ResultsDashboardProps> = ({
  result,
  breakthrough,
  onTryAgain,
  onNewPassage,
  onBackToDashboard,
  onViewHistory,
}) => {
  const feedback = getPerformanceFeedback(result.netWpm, result.accuracy);

  const feedbackToneClasses: Record<typeof feedback.tone, string> = {
    emerald:
      'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200',
    indigo:
      'border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/70 dark:bg-indigo-950/30 text-indigo-900 dark:text-indigo-200',
    amber:
      'border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200',
    rose: 'border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200',
  };

  const timeline = result.wpmTimeline;
  const maxChartWpm = Math.max(
    40,
    ...timeline.map((p) => Math.max(p.grossWpm, p.netWpm)),
    result.grossWpm
  );
  const netPoints = timeline.map((p, idx) => {
    const x = timeline.length <= 1 ? 260 : 20 + (idx / (timeline.length - 1)) * 460;
    const y = 135 - (p.netWpm / maxChartWpm) * 110;
    return `${x.toFixed(1)},${Math.max(15, Math.min(135, y)).toFixed(1)}`;
  });
  const grossPoints = timeline.map((p, idx) => {
    const x = timeline.length <= 1 ? 260 : 20 + (idx / (timeline.length - 1)) * 460;
    const y = 135 - (p.grossWpm / maxChartWpm) * 110;
    return `${x.toFixed(1)},${Math.max(15, Math.min(135, y)).toFixed(1)}`;
  });

  const anyRecordBroken =
    breakthrough &&
    (breakthrough.brokeOverallWpm ||
      breakthrough.brokeDurationWpm ||
      breakthrough.brokeAccuracy);

  return (
    <div className="space-y-6">
      {/* Header & Passage Context */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {result.passageCategory} · {result.duration}s Test ·{' '}
            {result.endReason === 'completed' ? 'Passage Completed' : 'Time Expired'}
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#111827] dark:text-slate-100">
            {result.passageTitle}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onTryAgain}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-indigo-600"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Try Again</span>
          </button>
          <button
            type="button"
            onClick={onNewPassage}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-indigo-500"
          >
            <Shuffle className="w-4 h-4" />
            <span>New Passage</span>
          </button>
        </div>
      </div>

      {/* Personal Record Breakthrough Banner */}
      {anyRecordBroken && (
        <div
          role="status"
          className="rounded-xl border border-cyan-300 dark:border-cyan-800 bg-cyan-50/70 dark:bg-cyan-950/30 px-5 py-3.5 flex flex-wrap items-center gap-3 text-sm text-cyan-950 dark:text-cyan-200"
        >
          <Award className="w-5 h-5 text-cyan-600 dark:text-cyan-400 shrink-0" />
          <div className="font-medium">
            New Personal Record Achieved:
            <span className="ml-2 font-normal">
              {[
                breakthrough.brokeOverallWpm && `Best Overall WPM (${result.netWpm.toFixed(1)})`,
                breakthrough.brokeDurationWpm &&
                  `Best ${result.duration}s WPM (${result.netWpm.toFixed(1)})`,
                breakthrough.brokeAccuracy &&
                  `Highest Accuracy (${result.accuracy.toFixed(2)}%)`,
              ]
                .filter(Boolean)
                .join(' · ')}
            </span>
          </div>
        </div>
      )}

      {/* Primary KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Final WPM (Net)
          </div>
          <div className="mt-1 font-mono text-3xl font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
            {result.netWpm.toFixed(1)}
          </div>
          <div className="mt-1 text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
            Gross WPM: {result.grossWpm.toFixed(1)}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Final Accuracy
          </div>
          <div className="mt-1 font-mono text-3xl font-bold text-[#111827] dark:text-slate-100 tabular-nums">
            {result.accuracy.toFixed(2)}%
          </div>
          <div className="mt-1 text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
            {result.correctChars} / {result.totalTypedChars} chars correct
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Completion
          </div>
          <div className="mt-1 font-mono text-3xl font-bold text-cyan-600 dark:text-cyan-400 tabular-nums">
            {result.completionPercentage.toFixed(1)}%
          </div>
          <div className="mt-1 text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
            Elapsed {result.actualElapsedSeconds.toFixed(1)}s / {result.duration}s
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Error Attempts
          </div>
          <div className="mt-1 font-mono text-3xl font-bold text-rose-600 dark:text-rose-400 tabular-nums">
            {result.totalIncorrectAttempts}
          </div>
          <div className="mt-1 text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
            {result.backspaceCorrections} backspaces · {result.currentIncorrectChars} uncorrected
          </div>
        </div>
      </div>

      {/* Feedback Banner */}
      <div className={`rounded-xl border p-5 ${feedbackToneClasses[feedback.tone]}`}>
        <div className="text-xs font-semibold uppercase tracking-wide opacity-80">
          Performance Rating: {feedback.rating}
        </div>
        <h2 className="mt-1 font-display text-lg font-bold">{feedback.headline}</h2>
        <p className="mt-1 text-sm opacity-90 max-w-3xl leading-relaxed">{feedback.summary}</p>
      </div>

      {/* Visualizations Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* WPM & Accuracy Visualization */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[#111827] dark:text-slate-100">
              WPM Progression Across Session
            </h3>
            <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-0.5 bg-indigo-600 dark:bg-indigo-400 inline-block" />
                Net WPM
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-0.5 bg-cyan-500 inline-block" />
                Gross WPM
              </span>
            </div>
          </div>

          {timeline.length >= 2 ? (
            <svg
              viewBox="0 0 500 155"
              className="w-full h-40"
              role="img"
              aria-label="Session WPM progression chart"
            >
              {[0, 0.5, 1].map((frac) => {
                const y = 135 - frac * 110;
                const val = Math.round(frac * maxChartWpm);
                return (
                  <g key={frac}>
                    <line
                      x1="20"
                      y1={y}
                      x2="480"
                      y2={y}
                      className="stroke-slate-100 dark:stroke-slate-800"
                      strokeWidth="1"
                    />
                    <text
                      x="0"
                      y={y + 4}
                      className="fill-slate-400 text-[10px] font-mono"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}
              <polyline
                fill="none"
                stroke="#06B6D4"
                strokeWidth="2"
                strokeDasharray="4 3"
                points={grossPoints.join(' ')}
              />
              <polyline
                fill="none"
                stroke="#6366F1"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={netPoints.join(' ')}
              />
            </svg>
          ) : (
            <div className="h-36 flex items-center justify-center rounded-lg bg-slate-50 dark:bg-slate-900/50 text-xs text-slate-500 dark:text-slate-400">
              Session completed quickly — Net WPM: {result.netWpm.toFixed(1)}, Gross WPM:{' '}
              {result.grossWpm.toFixed(1)}
            </div>
          )}

          {/* Accuracy & Keystroke Breakdown Bars */}
          <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-600 dark:text-slate-300">Accuracy Meter</span>
                <span className="font-mono font-semibold tabular-nums">
                  {result.accuracy.toFixed(2)}%
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full"
                  style={{ width: `${Math.min(100, result.accuracy)}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-2 text-xs">
              <div>
                <div className="text-slate-500 dark:text-slate-400">Total Typed</div>
                <div className="font-mono font-semibold text-sm text-slate-900 dark:text-slate-100 tabular-nums">
                  {result.totalTypedChars}
                </div>
              </div>
              <div>
                <div className="text-slate-500 dark:text-slate-400">Correct Chars</div>
                <div className="font-mono font-semibold text-sm text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {result.correctChars}
                </div>
              </div>
              <div>
                <div className="text-slate-500 dark:text-slate-400">Uncorrected</div>
                <div className="font-mono font-semibold text-sm text-rose-600 dark:text-rose-400 tabular-nums">
                  {result.currentIncorrectChars}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Error Distribution */}
        <ErrorDistribution
          errorDistribution={result.errorDistribution}
          totalIncorrectAttempts={result.totalIncorrectAttempts}
          maxItems={8}
        />
      </div>

      {/* Bottom Navigation Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={onBackToDashboard}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-2 focus-visible:outline-indigo-500"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </button>

        <button
          type="button"
          onClick={onViewHistory}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-medium text-slate-800 dark:text-slate-200 transition-colors focus-visible:outline-2 focus-visible:outline-indigo-500"
        >
          <History className="w-4 h-4" />
          <span>View Test History</span>
        </button>
      </div>
    </div>
  );
};
