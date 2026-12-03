import React from 'react';
import { Award, Play } from 'lucide-react';
import { PersonalBests } from '../types/typing';

interface PersonalBestProps {
  personalBests: PersonalBests;
  onStartTest: () => void;
}

export const PersonalBest: React.FC<PersonalBestProps> = ({
  personalBests,
  onStartTest,
}) => {
  const hasAnyRecord = personalBests.bestOverallWpm !== null;

  const formatDate = (iso: string | null) => {
    if (!iso) return 'Not set yet';
    return new Date(iso).toLocaleString([], {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111827] dark:text-slate-100">
            Personal Best Records
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Records update automatically whenever a completed session beats your prior best.
          </p>
        </div>

        <button
          type="button"
          onClick={onStartTest}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium whitespace-nowrap self-start sm:self-auto transition-colors"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>Challenge Your Record</span>
        </button>
      </div>

      {/* Primary Overall & Accuracy Records */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Best Overall Speed
            </span>
            <Award className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div className="font-mono text-4xl font-bold text-[#111827] dark:text-slate-100 tabular-nums">
            {personalBests.bestOverallWpm !== null
              ? `${personalBests.bestOverallWpm.toFixed(1)} WPM`
              : '—'}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {personalBests.bestOverallDate
              ? `${personalBests.bestOverallDuration ?? ''}s test · ${formatDate(
                  personalBests.bestOverallDate
                )}`
              : 'Complete a test to set your overall speed record'}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Highest Accuracy
            </span>
            <Award className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="font-mono text-4xl font-bold text-[#111827] dark:text-slate-100 tabular-nums">
            {personalBests.highestAccuracy !== null
              ? `${personalBests.highestAccuracy.toFixed(2)}%`
              : '—'}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {personalBests.highestAccuracyDate
              ? `Achieved ${formatDate(personalBests.highestAccuracyDate)}`
              : 'Complete a test to set your accuracy record'}
          </div>
        </div>
      </div>

      {/* Duration-Specific Records */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-[#111827] dark:text-slate-100">
          Best Speed by Test Duration
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              title: '30-Second Sprint',
              wpm: personalBests.best30sWpm,
              date: personalBests.best30sDate,
              desc: 'Short-burst reaction and peak rhythm',
            },
            {
              title: '60-Second Standard',
              wpm: personalBests.best60sWpm,
              date: personalBests.best60sDate,
              desc: 'Balanced benchmark for speed and control',
            },
            {
              title: '120-Second Endurance',
              wpm: personalBests.best120sWpm,
              date: personalBests.best120sDate,
              desc: 'Sustained focus and stamina consistency',
            },
          ].map((card) => (
            <div
              key={card.title}
              className="rounded-lg border border-slate-200 dark:border-slate-800 p-5 space-y-2"
            >
              <div className="text-sm font-semibold text-[#111827] dark:text-slate-100">
                {card.title}
              </div>
              <div className="font-mono text-3xl font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                {card.wpm !== null ? `${card.wpm.toFixed(1)}` : '—'}
                {card.wpm !== null && (
                  <span className="text-sm font-normal text-slate-500 dark:text-slate-400 ml-1">
                    WPM
                  </span>
                )}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {card.date ? formatDate(card.date) : card.desc}
              </div>
            </div>
          ))}
        </div>

        {!hasAnyRecord && (
          <p className="text-xs text-slate-500 dark:text-slate-400 pt-2">
            Lower scores never overwrite an existing personal record.
          </p>
        )}
      </section>
    </div>
  );
};
