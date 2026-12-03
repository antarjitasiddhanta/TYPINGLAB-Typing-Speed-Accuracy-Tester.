import React, { useMemo, useState } from 'react';
import { Play, Trash2 } from 'lucide-react';
import { TestDuration, TestResult } from '../types/typing';

interface TestHistoryProps {
  history: TestResult[];
  onClearHistory: () => void;
  onStartTest: () => void;
}

type SortKey = 'newest' | 'highest-wpm' | 'highest-accuracy';
type DurationFilter = 'all' | TestDuration;

export const TestHistory: React.FC<TestHistoryProps> = ({
  history,
  onClearHistory,
  onStartTest,
}) => {
  const [sortBy, setSortBy] = useState<SortKey>('newest');
  const [durationFilter, setDurationFilter] = useState<DurationFilter>('all');
  const [confirmClear, setConfirmClear] = useState<boolean>(false);

  const filteredAndSorted = useMemo(() => {
    const filtered =
      durationFilter === 'all'
        ? history
        : history.filter((item) => item.duration === durationFilter);

    const copy = [...filtered];
    if (sortBy === 'newest') {
      copy.sort(
        (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
      );
    } else if (sortBy === 'highest-wpm') {
      copy.sort((a, b) => b.netWpm - a.netWpm);
    } else if (sortBy === 'highest-accuracy') {
      copy.sort((a, b) => b.accuracy - a.accuracy);
    }
    return copy;
  }, [durationFilter, history, sortBy]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111827] dark:text-slate-100">
            Test History
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {history.length} saved {history.length === 1 ? 'session' : 'sessions'} stored locally in your browser.
          </p>
        </div>

        {history.length > 0 && (
          <div>
            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-rose-200 dark:border-rose-900/60 bg-white dark:bg-slate-900 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-xs font-medium text-rose-600 dark:text-rose-400 whitespace-nowrap transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear History</span>
              </button>
            ) : (
              <div
                role="alertdialog"
                aria-label="Confirm clearing test history"
                className="flex items-center gap-2 rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-3 py-2 text-xs"
              >
                <span className="font-medium text-rose-800 dark:text-rose-200">
                  Delete all test history?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onClearHistory();
                    setConfirmClear(false);
                  }}
                  className="px-2.5 py-1 rounded bg-rose-600 hover:bg-rose-700 text-white font-semibold"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-2.5 py-1 rounded bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Filters & Sorting Toolbar */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Duration:
          </span>
          <div className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80">
            {(['all', 30, 60, 120] as DurationFilter[]).map((dur) => {
              const active = durationFilter === dur;
              return (
                <button
                  key={String(dur)}
                  type="button"
                  onClick={() => setDurationFilter(dur)}
                  className={`px-3 py-1 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-white dark:bg-slate-900 text-[#111827] dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {dur === 'all' ? 'All' : `${dur}s`}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="history-sort-select"
            className="text-xs font-medium text-slate-500 dark:text-slate-400"
          >
            Sort by:
          </label>
          <select
            id="history-sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 focus:border-indigo-500 focus:outline-none"
          >
            <option value="newest">Newest First</option>
            <option value="highest-wpm">Highest WPM</option>
            <option value="highest-accuracy">Highest Accuracy</option>
          </select>
        </div>
      </div>

      {/* Empty or Populated View */}
      {history.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-10 text-center space-y-4">
          <h2 className="font-display text-lg font-bold text-[#111827] dark:text-slate-100">
            Your Test History Is Empty
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Every completed test is saved automatically here with WPM, accuracy, error counts, and completion percentage.
          </p>
          <button
            type="button"
            onClick={onStartTest}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Start Typing Test</span>
          </button>
        </div>
      ) : filteredAndSorted.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-8 text-center text-sm text-slate-500 dark:text-slate-400">
          No tests match the selected {durationFilter}s duration filter.
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-4 font-medium">Date &amp; Time</th>
                  <th className="py-3 px-4 font-medium">Passage</th>
                  <th className="py-3 px-4 font-medium text-right">Duration</th>
                  <th className="py-3 px-4 font-medium text-right">Net WPM</th>
                  <th className="py-3 px-4 font-medium text-right">Gross WPM</th>
                  <th className="py-3 px-4 font-medium text-right">Accuracy</th>
                  <th className="py-3 px-4 font-medium text-right">Correct / Incorrect</th>
                  <th className="py-3 px-4 font-medium text-right">Total Errors</th>
                  <th className="py-3 px-4 font-medium text-right">Completion</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredAndSorted.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap font-mono tabular-nums">
                      {new Date(item.completedAt).toLocaleString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-[#111827] dark:text-slate-100 max-w-52 truncate">
                        {item.passageTitle}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {item.passageCategory}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {item.duration}s
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold tabular-nums text-indigo-600 dark:text-indigo-400">
                      {item.netWpm.toFixed(1)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      {item.grossWpm.toFixed(1)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-emerald-600 dark:text-emerald-400 font-medium">
                      {item.accuracy.toFixed(2)}%
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-xs text-slate-600 dark:text-slate-300">
                      {item.correctChars} / {item.currentIncorrectChars}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-rose-600 dark:text-rose-400">
                      {item.totalIncorrectAttempts}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {item.completionPercentage.toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Responsive Cards */}
          <div className="md:hidden space-y-3">
            {filteredAndSorted.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-[#111827] dark:text-slate-100 truncate">
                      {item.passageTitle}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {item.duration}s · {new Date(item.completedAt).toLocaleString()}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono font-bold text-base text-indigo-600 dark:text-indigo-400 tabular-nums">
                      {item.netWpm.toFixed(1)} WPM
                    </div>
                    <div className="font-mono text-xs text-emerald-600 dark:text-emerald-400 tabular-nums">
                      {item.accuracy.toFixed(2)}%
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs font-mono tabular-nums">
                  <div>
                    <span className="text-slate-400 block">Gross</span>
                    <span className="text-slate-700 dark:text-slate-200">
                      {item.grossWpm.toFixed(1)}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Errors</span>
                    <span className="text-rose-600 dark:text-rose-400">
                      {item.totalIncorrectAttempts}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Complete</span>
                    <span className="text-slate-700 dark:text-slate-200">
                      {item.completionPercentage.toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
