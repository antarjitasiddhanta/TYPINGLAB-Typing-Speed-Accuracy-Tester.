import React, { useMemo, useState } from 'react';
import { Play } from 'lucide-react';
import { TestDuration, TestResult } from '../types/typing';

interface ProgressAnalyticsProps {
  history: TestResult[];
  onStartTest: () => void;
}

export const ProgressAnalytics: React.FC<ProgressAnalyticsProps> = ({
  history,
  onStartTest,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  // Oldest-to-newest chronological slice (up to last 25 sessions for clear chart readability)
  const chronological = useMemo(() => {
    return [...history].reverse().slice(-25);
  }, [history]);

  const stats = useMemo(() => {
    if (history.length === 0) {
      return {
        totalTests: 0,
        avgWpm: 0,
        avgAccuracy: 0,
        highestWpm: 0,
        totalPracticeSec: 0,
        totalChars: 0,
        totalErrors: 0,
      };
    }

    let sumWpm = 0;
    let sumAcc = 0;
    let maxWpm = 0;
    let sumSec = 0;
    let sumChars = 0;
    let sumErrors = 0;

    for (const item of history) {
      sumWpm += item.netWpm;
      sumAcc += item.accuracy;
      if (item.netWpm > maxWpm) maxWpm = item.netWpm;
      sumSec += item.actualElapsedSeconds;
      sumChars += item.totalTypedChars;
      sumErrors += item.totalIncorrectAttempts;
    }

    return {
      totalTests: history.length,
      avgWpm: sumWpm / history.length,
      avgAccuracy: sumAcc / history.length,
      highestWpm: maxWpm,
      totalPracticeSec: sumSec,
      totalChars: sumChars,
      totalErrors: sumErrors,
    };
  }, [history]);

  // Duration comparison stats (30s, 60s, 120s)
  const durationStats = useMemo(() => {
    const durations: TestDuration[] = [30, 60, 120];
    return durations.map((dur) => {
      const subset = history.filter((h) => h.duration === dur);
      const count = subset.length;
      const avgWpm = count > 0 ? subset.reduce((s, x) => s + x.netWpm, 0) / count : 0;
      const avgAcc = count > 0 ? subset.reduce((s, x) => s + x.accuracy, 0) / count : 0;
      const bestWpm = count > 0 ? Math.max(...subset.map((x) => x.netWpm)) : 0;
      return { dur, count, avgWpm, avgAcc, bestWpm };
    });
  }, [history]);

  // Practice activity by date (last 10 local days)
  const dailyActivity = useMemo(() => {
    const dayMap = new Map<string, { label: string; count: number; minutes: number }>();
    const today = new Date();
    for (let i = 9; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      dayMap.set(key, { label, count: 0, minutes: 0 });
    }

    for (const item of history) {
      const key = item.completedAt.slice(0, 10);
      const existing = dayMap.get(key);
      if (existing) {
        existing.count += 1;
        existing.minutes += item.actualElapsedSeconds / 60;
      }
    }

    return Array.from(dayMap.values());
  }, [history]);

  const formatPracticeTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.round(seconds % 60);
    if (mins === 0) return `${secs}s`;
    return `${mins}m ${secs}s`;
  };

  if (history.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111827] dark:text-slate-100">
            My Progress
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Long-term speed, accuracy, and practice trends from your completed sessions.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-10 text-center space-y-4">
          <h2 className="font-display text-xl font-bold text-[#111827] dark:text-slate-100">
            No Practice Data Yet
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
            TYPINGLAB never displays simulated charts. Complete your first typing test to unlock real WPM trends, accuracy curves, and practice analytics.
          </p>
          <button
            type="button"
            onClick={onStartTest}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Start Your First Test</span>
          </button>
        </div>
      </div>
    );
  }

  const maxWpmChart = Math.max(40, ...chronological.map((x) => Math.max(x.netWpm, x.grossWpm)));
  const maxDailyCount = Math.max(1, ...dailyActivity.map((d) => d.count));
  const maxDurWpm = Math.max(40, ...durationStats.map((d) => d.bestWpm));

  const wpmPoints = chronological.map((item, idx) => {
    const x =
      chronological.length <= 1 ? 260 : 28 + (idx / (chronological.length - 1)) * 452;
    const y = 150 - (item.netWpm / maxWpmChart) * 120;
    return { x, y: Math.max(18, Math.min(150, y)), item };
  });

  const accPoints = chronological.map((item, idx) => {
    const x =
      chronological.length <= 1 ? 260 : 28 + (idx / (chronological.length - 1)) * 452;
    const clampedAcc = Math.max(50, Math.min(100, item.accuracy));
    const y = 150 - ((clampedAcc - 50) / 50) * 120;
    return { x, y: Math.max(18, Math.min(150, y)), item };
  });

  const activePoint = hoveredIdx !== null ? chronological[hoveredIdx] : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111827] dark:text-slate-100">
            My Progress
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Calculated directly from {stats.totalTests} completed local{' '}
            {stats.totalTests === 1 ? 'session' : 'sessions'}.
          </p>
        </div>
        {activePoint && (
          <div className="text-xs font-mono text-slate-600 dark:text-slate-300 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 tabular-nums">
            {new Date(activePoint.completedAt).toLocaleDateString()} · {activePoint.netWpm.toFixed(1)} WPM · {activePoint.accuracy.toFixed(2)}%
          </div>
        )}
      </div>

      {/* Summary KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {[
          { label: 'Completed Tests', value: String(stats.totalTests) },
          { label: 'Average WPM', value: stats.avgWpm.toFixed(1) },
          { label: 'Average Accuracy', value: `${stats.avgAccuracy.toFixed(2)}%` },
          { label: 'Highest WPM', value: stats.highestWpm.toFixed(1) },
          { label: 'Practice Time', value: formatPracticeTime(stats.totalPracticeSec) },
          { label: 'Chars Typed', value: stats.totalChars.toLocaleString() },
          { label: 'Total Errors', value: stats.totalErrors.toLocaleString() },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4"
          >
            <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {kpi.label}
            </div>
            <div className="mt-1 font-mono text-xl font-bold text-[#111827] dark:text-slate-100 tabular-nums">
              {kpi.value}
            </div>
          </div>
        ))}
      </div>

      {/* Charts 1 & 2: WPM and Accuracy Over Time */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#111827] dark:text-slate-100">
              1. WPM Improvement Over Time
            </h2>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
              Last {chronological.length} tests
            </span>
          </div>

          <svg
            viewBox="0 0 500 175"
            className="w-full h-44"
            role="img"
            aria-label="WPM improvement over time chart"
          >
            {[0, 0.5, 1].map((frac) => {
              const y = 150 - frac * 120;
              return (
                <g key={frac}>
                  <line
                    x1="28"
                    y1={y}
                    x2="480"
                    y2={y}
                    className="stroke-slate-100 dark:stroke-slate-800"
                  />
                  <text x="0" y={y + 4} className="fill-slate-400 text-[10px] font-mono">
                    {Math.round(frac * maxWpmChart)}
                  </text>
                </g>
              );
            })}
            {wpmPoints.length >= 2 && (
              <polyline
                fill="none"
                stroke="#6366F1"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={wpmPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}
              />
            )}
            {wpmPoints.map((p, idx) => (
              <circle
                key={p.item.id}
                cx={p.x}
                cy={p.y}
                r={hoveredIdx === idx ? 5.5 : 3.5}
                className="fill-indigo-600 dark:fill-indigo-400 cursor-pointer"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              />
            ))}
          </svg>
        </section>

        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#111827] dark:text-slate-100">
              2. Accuracy Improvement Over Time
            </h2>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
              50% – 100% scale
            </span>
          </div>

          <svg
            viewBox="0 0 500 175"
            className="w-full h-44"
            role="img"
            aria-label="Accuracy improvement over time chart"
          >
            {[50, 75, 100].map((val) => {
              const y = 150 - ((val - 50) / 50) * 120;
              return (
                <g key={val}>
                  <line
                    x1="28"
                    y1={y}
                    x2="480"
                    y2={y}
                    className="stroke-slate-100 dark:stroke-slate-800"
                  />
                  <text x="0" y={y + 4} className="fill-slate-400 text-[10px] font-mono">
                    {val}%
                  </text>
                </g>
              );
            })}
            {accPoints.length >= 2 && (
              <polyline
                fill="none"
                stroke="#22C55E"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={accPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}
              />
            )}
            {accPoints.map((p, idx) => (
              <circle
                key={p.item.id}
                cx={p.x}
                cy={p.y}
                r={hoveredIdx === idx ? 5.5 : 3.5}
                className="fill-emerald-600 dark:fill-emerald-400 cursor-pointer"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              />
            ))}
          </svg>
        </section>
      </div>

      {/* Charts 3 & 4: Duration Performance Comparison & Practice Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#111827] dark:text-slate-100">
              3. Test Performance Comparison by Duration
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Avg vs Best WPM
            </span>
          </div>

          <div className="space-y-4">
            {durationStats.map((row) => (
              <div key={row.dur} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                    {row.dur}s Tests ({row.count})
                  </span>
                  <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    {row.count > 0
                      ? `Avg ${row.avgWpm.toFixed(1)} · Best ${row.bestWpm.toFixed(1)} WPM · ${row.avgAcc.toFixed(1)}% acc`
                      : 'No tests yet'}
                  </span>
                </div>
                <div className="h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden relative">
                  {row.count > 0 && (
                    <>
                      <div
                        className="absolute inset-y-0 left-0 bg-cyan-500/35 dark:bg-cyan-400/30 rounded-full"
                        style={{ width: `${(row.bestWpm / maxDurWpm) * 100}%` }}
                      />
                      <div
                        className="absolute inset-y-0 left-0 bg-indigo-600 dark:bg-indigo-500 rounded-full"
                        style={{ width: `${(row.avgWpm / maxDurWpm) * 100}%` }}
                      />
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#111827] dark:text-slate-100">
              4. Practice Activity (Last 10 Days)
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Sessions per day
            </span>
          </div>

          <div className="grid grid-cols-10 gap-2 items-end h-36 pt-4">
            {dailyActivity.map((day) => {
              const heightPct = day.count > 0 ? Math.max(14, (day.count / maxDailyCount) * 100) : 4;
              return (
                <div key={day.label} className="flex flex-col items-center justify-end h-full gap-1.5">
                  <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">
                    {day.count > 0 ? day.count : ''}
                  </span>
                  <div className="w-full flex-1 flex items-end">
                    <div
                      title={`${day.label}: ${day.count} tests (${day.minutes.toFixed(1)} min)`}
                      className={`w-full rounded-t-md transition-all ${
                        day.count > 0
                          ? 'bg-indigo-600 dark:bg-indigo-500'
                          : 'bg-slate-100 dark:bg-slate-800'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 truncate max-w-full">
                    {day.label.split(' ')[1]}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
