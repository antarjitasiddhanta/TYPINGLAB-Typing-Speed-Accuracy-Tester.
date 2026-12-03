import React, { useEffect, useRef, useState } from 'react';
import { LogOut, RotateCcw, Shuffle } from 'lucide-react';
import { PASSAGE_CATEGORIES, PASSAGES, selectRandomPassage } from '../data/passages';
import { useTypingTest } from '../hooks/useTypingTest';
import {
  Passage,
  PassageCategory,
  RecordBreakthrough,
  TestDuration,
  TestResult,
} from '../types/typing';
import { LiveAnalytics } from './LiveAnalytics';
import { PassageDisplay } from './PassageDisplay';
import { ProgressBar } from './ProgressBar';
import { ResultsDashboard } from './ResultsDashboard';
import { Timer } from './Timer';
import { TypingInput } from './TypingInput';

interface TypingTestProps {
  selectedDuration: TestDuration;
  selectedPassage: Passage;
  showLiveAnalytics: boolean;
  soundEffects: boolean;
  onChangeDuration: (duration: TestDuration) => void;
  onChangePassage: (passage: Passage) => void;
  onTestCompleted: (result: TestResult) => RecordBreakthrough;
  onExitToDashboard: () => void;
  onViewHistory: () => void;
}

const DURATIONS: TestDuration[] = [30, 60, 120];

export const TypingTest: React.FC<TypingTestProps> = ({
  selectedDuration,
  selectedPassage,
  showLiveAnalytics,
  soundEffects,
  onChangeDuration,
  onChangePassage,
  onTestCompleted,
  onExitToDashboard,
  onViewHistory,
}) => {
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<PassageCategory | 'All'>('All');
  const [completedResult, setCompletedResult] = useState<TestResult | null>(null);
  const [breakthrough, setBreakthrough] = useState<RecordBreakthrough | null>(null);

  const {
    status,
    typedText,
    metrics,
    remainingMs,
    errorDistribution,
    wpmTimeline,
    pasteNotice,
    handleInputChange,
    triggerPasteBlockedNotice,
    resetTest,
  } = useTypingTest({
    passage: selectedPassage,
    duration: selectedDuration,
    soundEffects,
    onComplete: (result) => {
      const recordStatus = onTestCompleted(result);
      setBreakthrough(recordStatus);
      setCompletedResult(result);
    },
  });

  // Reset local test state when external duration or passage changes
  useEffect(() => {
    setCompletedResult(null);
    setBreakthrough(null);
    resetTest();
  }, [selectedDuration, selectedPassage.id, resetTest]);

  const handleRestart = () => {
    setCompletedResult(null);
    setBreakthrough(null);
    resetTest();
    window.requestAnimationFrame(() => inputRef.current?.focus());
  };

  const handleNewRandomPassage = () => {
    const next = selectRandomPassage(PASSAGES, {
      excludeId: selectedPassage.id,
      category: categoryFilter,
    });
    setCompletedResult(null);
    setBreakthrough(null);
    onChangePassage(next);
  };

  const handleCategoryChange = (cat: PassageCategory | 'All') => {
    setCategoryFilter(cat);
    if (cat !== 'All' && selectedPassage.category !== cat) {
      const next = selectRandomPassage(PASSAGES, {
        excludeId: selectedPassage.id,
        category: cat,
      });
      onChangePassage(next);
    }
  };

  const filteredPassages =
    categoryFilter === 'All'
      ? PASSAGES
      : PASSAGES.filter((p) => p.category === categoryFilter);

  if (completedResult) {
    return (
      <ResultsDashboard
        result={completedResult}
        breakthrough={breakthrough}
        onTryAgain={handleRestart}
        onNewPassage={handleNewRandomPassage}
        onBackToDashboard={onExitToDashboard}
        onViewHistory={onViewHistory}
      />
    );
  }

  const statusLabel =
    status === 'idle'
      ? 'Ready (starts on first key)'
      : status === 'running'
        ? 'Active'
        : 'Completed';

  return (
    <div className="space-y-5">
      {/* Test Header */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4 sm:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>{selectedDuration}s Duration</span>
            <span aria-hidden="true">·</span>
            <span>{selectedPassage.category}</span>
            <span aria-hidden="true">·</span>
            <span>{selectedPassage.difficulty}</span>
            <span aria-hidden="true">·</span>
            <span className="font-medium text-indigo-600 dark:text-indigo-400">
              {statusLabel}
            </span>
          </div>
          <h1 className="font-display text-xl font-bold text-[#111827] dark:text-slate-100 truncate">
            {selectedPassage.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Timer remainingMs={remainingMs} status={status} />

          <div className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-indigo-500"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restart</span>
            </button>

            <button
              type="button"
              onClick={onExitToDashboard}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-indigo-500"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Exit</span>
            </button>
          </div>
        </div>
      </div>

      {/* Quick Session Configuration Toolbar (active when idle) */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
            Duration:
          </span>
          <div
            role="group"
            aria-label="Test duration selector"
            className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80"
          >
            {DURATIONS.map((dur) => {
              const active = selectedDuration === dur;
              return (
                <button
                  key={dur}
                  type="button"
                  disabled={status === 'running'}
                  onClick={() => onChangeDuration(dur)}
                  className={`px-3 py-1 rounded-md text-xs font-medium font-mono tabular-nums whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-indigo-500 disabled:opacity-50 ${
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

        <div className="flex flex-wrap items-center gap-2.5">
          <label htmlFor="test-category-select" className="sr-only">
            Filter passage category
          </label>
          <select
            id="test-category-select"
            value={categoryFilter}
            disabled={status === 'running'}
            onChange={(e) =>
              handleCategoryChange(e.target.value as PassageCategory | 'All')
            }
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 focus:border-indigo-500 focus:outline-none disabled:opacity-50"
          >
            <option value="All">All Categories ({PASSAGES.length})</option>
            {PASSAGE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <label htmlFor="test-passage-select" className="sr-only">
            Select typing passage
          </label>
          <select
            id="test-passage-select"
            value={selectedPassage.id}
            disabled={status === 'running'}
            onChange={(e) => {
              const found = PASSAGES.find((p) => p.id === e.target.value);
              if (found) onChangePassage(found);
            }}
            className="max-w-56 sm:max-w-64 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 focus:border-indigo-500 focus:outline-none disabled:opacity-50 truncate"
          >
            {filteredPassages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title} ({p.difficulty})
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={status === 'running'}
            onClick={handleNewRandomPassage}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap transition-colors disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-indigo-500"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Random Passage</span>
          </button>
        </div>
      </div>

      {/* Main Split: Passage + Input | Live Analytics */}
      <div
        className={`grid grid-cols-1 gap-6 items-start ${
          showLiveAnalytics ? 'xl:grid-cols-[minmax(0,1fr)_340px]' : ''
        }`}
      >
        <div className="space-y-4 min-w-0">
          <ProgressBar
            percentage={metrics.completionPercentage}
            typedCount={metrics.totalTypedChars}
            totalCount={selectedPassage.text.length}
          />

          <PassageDisplay
            targetText={selectedPassage.text}
            typedText={typedText}
            status={status}
            onFocusInput={() => inputRef.current?.focus()}
          />

          <TypingInput
            inputRef={inputRef}
            value={typedText}
            status={status}
            pasteNotice={pasteNotice}
            onChangeValue={handleInputChange}
            onPasteBlocked={triggerPasteBlockedNotice}
          />
        </div>

        {showLiveAnalytics && (
          <LiveAnalytics
            metrics={metrics}
            status={status}
            errorDistribution={errorDistribution}
            wpmTimeline={wpmTimeline}
          />
        )}
      </div>
    </div>
  );
};
