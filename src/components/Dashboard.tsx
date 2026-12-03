import React, { useMemo, useState } from 'react';
import { ArrowRight, Play, RotateCcw, Shuffle } from 'lucide-react';
import { PASSAGE_CATEGORIES, PASSAGES, selectRandomPassage } from '../data/passages';
import {
  AppSection,
  Passage,
  PassageCategory,
  PersonalBests,
  TestDuration,
  TestResult,
} from '../types/typing';

interface DashboardProps {
  selectedDuration: TestDuration;
  selectedPassage: Passage;
  history: TestResult[];
  personalBests: PersonalBests;
  onChangeDuration: (duration: TestDuration) => void;
  onChangePassage: (passage: Passage) => void;
  onStartTest: () => void;
  onNavigate: (section: AppSection) => void;
  onResetAllData: () => void;
}

const DURATIONS: TestDuration[] = [30, 60, 120];

export const Dashboard: React.FC<DashboardProps> = ({
  selectedDuration,
  selectedPassage,
  history,
  personalBests,
  onChangeDuration,
  onChangePassage,
  onStartTest,
  onNavigate,
  onResetAllData,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<PassageCategory | 'All'>('All');
  const [confirmFreshStart, setConfirmFreshStart] = useState<boolean>(false);
  const isNewUser = history.length === 0;

  const filteredPassages = useMemo(() => {
    if (categoryFilter === 'All') return PASSAGES;
    return PASSAGES.filter((p) => p.category === categoryFilter);
  }, [categoryFilter]);

  const summary = useMemo(() => {
    if (history.length === 0) {
      return {
        totalTests: 0,
        avgWpm: 0,
        avgAccuracy: 0,
        totalSeconds: 0,
      };
    }
    const totalWpm = history.reduce((sum, item) => sum + item.netWpm, 0);
    const totalAcc = history.reduce((sum, item) => sum + item.accuracy, 0);
    const totalSec = history.reduce((sum, item) => sum + item.actualElapsedSeconds, 0);
    return {
      totalTests: history.length,
      avgWpm: totalWpm / history.length,
      avgAccuracy: totalAcc / history.length,
      totalSeconds: totalSec,
    };
  }, [history]);

  const recentTests = history.slice(0, 5);

  const handleRandomPassage = () => {
    const next = selectRandomPassage(PASSAGES, {
      excludeId: selectedPassage.id,
      category: categoryFilter,
    });
    onChangePassage(next);
  };

  const handleSelectCategory = (cat: PassageCategory | 'All') => {
    setCategoryFilter(cat);
    if (cat !== 'All' && selectedPassage.category !== cat) {
      const next = selectRandomPassage(PASSAGES, {
        excludeId: selectedPassage.id,
        category: cat,
      });
      onChangePassage(next);
    }
  };

  const formatPracticeTime = (seconds: number): string => {
    if (seconds < 60) return `${Math.round(seconds)}s`;
    const mins = Math.floor(seconds / 60);
    const secs = Math.round(seconds % 60);
    return `${mins}m ${secs}s`;
  };

  return (
    <div className="space-y-8">
      {/* Welcome & Test Launcher */}
      <section className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-6 items-stretch">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Practice. Improve. Master Your Typing.
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111827] dark:text-slate-100 text-balance">
              Measure typing speed, accuracy, and keystroke precision.
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              Choose a timed session and passage below. Your countdown starts only when you type your first valid character, while live analytics track WPM, character accuracy, and error distribution locally in your browser.
            </p>
          </div>

          <div className="space-y-5 pt-2 border-t border-slate-100 dark:border-slate-800">
            {/* Duration Selector */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Test Duration
                </div>
                <div
                  role="group"
                  aria-label="Choose typing test duration"
                  className="mt-1.5 inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80"
                >
                  {DURATIONS.map((dur) => {
                    const active = selectedDuration === dur;
                    return (
                      <button
                        key={dur}
                        type="button"
                        onClick={() => onChangeDuration(dur)}
                        className={`px-4 py-2 rounded-md text-xs sm:text-sm font-mono font-semibold tabular-nums whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-indigo-500 ${
                          active
                            ? 'bg-white dark:bg-slate-900 text-[#111827] dark:text-white shadow-xs'
                            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {dur}s
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={onStartTest}
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Start Typing Test</span>
              </button>
            </div>
          </div>
        </div>

        {/* Fresh Start Onboarding (New User) vs Performance Summary (Returning User) */}
        {isNewUser ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
                <h2 className="text-sm font-semibold text-[#111827] dark:text-slate-100">
                  Ready for Your First Session
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Your dashboard starts clean and builds your metrics automatically after your first completed test.
                </p>
              </div>

              <div className="space-y-3.5 text-sm">
                <div>
                  <div className="font-medium text-[#111827] dark:text-slate-100">
                    01. First-keystroke timer
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    The countdown begins only when you type your first valid character.
                  </p>
                </div>

                <div>
                  <div className="font-medium text-[#111827] dark:text-slate-100">
                    02. Live WPM &amp; character accuracy
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Tracks Net WPM, Gross WPM, Backspace corrections, and mistyped keys in real time.
                  </p>
                </div>

                <div>
                  <div className="font-medium text-[#111827] dark:text-slate-100">
                    03. Private browser records
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Personal bests, progress charts, and session history unlock as soon as you finish your first test.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>{PASSAGES.length} passages across 8 topics</span>
              <span className="font-mono text-indigo-600 dark:text-indigo-400 font-medium">
                {selectedDuration}s selected
              </span>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 flex flex-col justify-between gap-5">
            <div>
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                <h2 className="text-sm font-semibold text-[#111827] dark:text-slate-100">
                  Performance Overview
                </h2>
                <div className="flex items-center gap-3">
                  {!confirmFreshStart ? (
                    <button
                      type="button"
                      onClick={() => setConfirmFreshStart(true)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 whitespace-nowrap transition-colors"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Start Fresh</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-1.5 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          onResetAllData();
                          setConfirmFreshStart(false);
                        }}
                        className="px-2 py-0.5 rounded bg-rose-600 hover:bg-rose-700 text-white font-medium"
                      >
                        Reset
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmFreshStart(false)}
                        className="px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => onNavigate('records')}
                    className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap"
                  >
                    <span>Personal Best</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4">
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Best Overall WPM
                  </div>
                  <div className="mt-1 font-mono text-2xl font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                    {personalBests.bestOverallWpm !== null
                      ? personalBests.bestOverallWpm.toFixed(1)
                      : '—'}
                  </div>
                </div>

                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Highest Accuracy
                  </div>
                  <div className="mt-1 font-mono text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                    {personalBests.highestAccuracy !== null
                      ? `${personalBests.highestAccuracy.toFixed(2)}%`
                      : '—'}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Average Speed
                  </div>
                  <div className="mt-0.5 font-mono text-lg font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                    {summary.avgWpm.toFixed(1)} WPM
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Average Accuracy
                  </div>
                  <div className="mt-0.5 font-mono text-lg font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                    {summary.avgAccuracy.toFixed(2)}%
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>
                {summary.totalTests} completed{' '}
                {summary.totalTests === 1 ? 'session' : 'sessions'} ·{' '}
                {formatPracticeTime(summary.totalSeconds)} practiced
              </span>
              <button
                type="button"
                onClick={() => onNavigate('progress')}
                className="font-medium text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap"
              >
                My Progress
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Passage Selection Section */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[#111827] dark:text-slate-100">
              Select a Typing Passage
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Choose a category and passage manually, or pick a non-repeating random passage.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRandomPassage}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap self-start sm:self-auto transition-colors focus-visible:outline-2 focus-visible:outline-indigo-500"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Random Passage</span>
          </button>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Passage categories">
          <button
            type="button"
            onClick={() => handleSelectCategory('All')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
              categoryFilter === 'All'
                ? 'bg-[#111827] dark:bg-indigo-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            All ({PASSAGES.length})
          </button>
          {PASSAGE_CATEGORIES.map((category) => {
            const active = categoryFilter === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => handleSelectCategory(category)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-[#111827] dark:bg-indigo-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Passage Selector Grid + Active Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-5 pt-2">
          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {filteredPassages.map((p) => {
              const isSelected = p.id === selectedPassage.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onChangePassage(p)}
                  className={`w-full text-left px-4 py-3 rounded-lg border transition-colors focus-visible:outline-2 focus-visible:outline-indigo-500 ${
                    isSelected
                      ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="text-sm font-semibold text-[#111827] dark:text-slate-100">
                    {p.title}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {p.category} · {p.difficulty} · {p.text.length} chars
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Selected Passage · {selectedPassage.category} · {selectedPassage.difficulty}
              </div>
              <h3 className="mt-1 font-display text-base font-bold text-[#111827] dark:text-slate-100">
                {selectedPassage.title}
              </h3>
              <p className="mt-3 font-mono text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {selectedPassage.text}
              </p>
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-slate-200/80 dark:border-slate-800">
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                {selectedPassage.text.length} characters · {selectedDuration}s timer
              </span>
              <button
                type="button"
                onClick={onStartTest}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap"
              >
                <span>Begin with this passage</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Test History & Overall Summary (shown once user completes at least one test) */}
      {!isNewUser && (
        <section className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] gap-6">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6">
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-slate-800">
              <h2 className="font-display text-base font-bold text-[#111827] dark:text-slate-100">
                Recent Test History
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('history')}
                className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap"
              >
                View All History
              </button>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentTests.map((item) => (
                <div
                  key={item.id}
                  className="py-3 flex items-center justify-between gap-4 text-sm"
                >
                  <div className="min-w-0">
                    <div className="font-medium text-[#111827] dark:text-slate-100 truncate">
                      {item.passageTitle}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {item.duration}s · {new Date(item.completedAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
                      {item.netWpm.toFixed(1)} WPM
                    </div>
                    <div className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                      {item.accuracy.toFixed(2)}% acc
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Personal Best by Duration Summary */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6">
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-slate-800">
              <h2 className="font-display text-base font-bold text-[#111827] dark:text-slate-100">
                Personal Records by Duration
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('records')}
                className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap"
              >
                Details
              </button>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {[
                {
                  label: '30-Second Sprint',
                  wpm: personalBests.best30sWpm,
                  date: personalBests.best30sDate,
                },
                {
                  label: '60-Second Standard',
                  wpm: personalBests.best60sWpm,
                  date: personalBests.best60sDate,
                },
                {
                  label: '120-Second Endurance',
                  wpm: personalBests.best120sWpm,
                  date: personalBests.best120sDate,
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="py-3.5 flex items-center justify-between gap-4"
                >
                  <div>
                    <div className="text-sm font-medium text-slate-800 dark:text-slate-200">
                      {row.label}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {row.date
                        ? `Set ${new Date(row.date).toLocaleDateString()}`
                        : 'No record yet'}
                    </div>
                  </div>
                  <div className="font-mono text-lg font-bold text-[#111827] dark:text-slate-100 tabular-nums">
                    {row.wpm !== null ? `${row.wpm.toFixed(1)} WPM` : '—'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
