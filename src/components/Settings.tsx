import React, { useState } from 'react';
import { Moon, RotateCcw, Sun, Volume2 } from 'lucide-react';
import { PASSAGE_CATEGORIES } from '../data/passages';
import { soundEngine } from '../services/soundEngine';
import { AppSettings, PassageCategory, TestDuration } from '../types/typing';

interface SettingsProps {
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onResetAllData: () => void;
}

const DURATIONS: TestDuration[] = [30, 60, 120];

export const Settings: React.FC<SettingsProps> = ({
  settings,
  onUpdateSettings,
  onResetAllData,
}) => {
  const [confirmReset, setConfirmReset] = useState<boolean>(false);
  const [resetSuccess, setResetSuccess] = useState<boolean>(false);

  const handleConfirmReset = () => {
    onResetAllData();
    setConfirmReset(false);
    setResetSuccess(true);
    window.setTimeout(() => setResetSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111827] dark:text-slate-100">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Customize your typing workspace, theme, and local browser preferences.
        </p>
      </div>

      {/* Appearance & Theme */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-[#111827] dark:text-slate-100">
              Color Theme
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Switch between crisp Light mode and low-glare Dark mode.
            </p>
          </div>

          <div
            role="group"
            aria-label="Theme selection"
            className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 self-start sm:self-auto"
          >
            <button
              type="button"
              onClick={() => onUpdateSettings({ theme: 'light' })}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                settings.theme === 'light'
                  ? 'bg-white text-[#111827] shadow-xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              <span>Light</span>
            </button>
            <button
              type="button"
              onClick={() => onUpdateSettings({ theme: 'dark' })}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                settings.theme === 'dark'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              <span>Dark</span>
            </button>
          </div>
        </div>

        {/* Default Duration */}
        <div className="pt-5 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-[#111827] dark:text-slate-100">
              Default Test Duration
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Pre-selected timer length when opening TYPINGLAB.
            </p>
          </div>

          <div
            role="group"
            aria-label="Default test duration"
            className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 self-start sm:self-auto"
          >
            {DURATIONS.map((dur) => (
              <button
                key={dur}
                type="button"
                onClick={() => onUpdateSettings({ defaultDuration: dur })}
                className={`px-3.5 py-1.5 rounded-md text-xs font-mono font-semibold tabular-nums whitespace-nowrap transition-colors ${
                  settings.defaultDuration === dur
                    ? 'bg-white dark:bg-slate-900 text-[#111827] dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {dur}s
              </button>
            ))}
          </div>
        </div>

        {/* Default Passage Category */}
        <div className="pt-5 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <label
              htmlFor="settings-default-category"
              className="text-sm font-semibold text-[#111827] dark:text-slate-100 block"
            >
              Default Passage Category
            </label>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Preferred topic pool for initial and random passages.
            </p>
          </div>

          <select
            id="settings-default-category"
            value={settings.defaultCategory}
            onChange={(e) =>
              onUpdateSettings({
                defaultCategory: e.target.value as PassageCategory | 'All',
              })
            }
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-800 dark:text-slate-200 focus:border-indigo-500 focus:outline-none"
          >
            <option value="All">All Categories</option>
            {PASSAGE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Sound Effects Toggle */}
        <div className="pt-5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-[#111827] dark:text-slate-100">
              Keystroke Sound Effects
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Play subtle locally synthesized audio feedback on keystrokes and errors.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => soundEngine.playKeyClick(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Preview</span>
            </button>
            <button
              type="button"
              role="switch"
              aria-checked={settings.soundEffects}
              aria-label="Toggle keystroke sound effects"
              onClick={() =>
                onUpdateSettings({ soundEffects: !settings.soundEffects })
              }
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-2 focus-visible:outline-indigo-500 ${
                settings.soundEffects
                  ? 'bg-indigo-600'
                  : 'bg-slate-200 dark:bg-slate-700'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                  settings.soundEffects ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Show / Hide Live Analytics */}
        <div className="pt-5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-[#111827] dark:text-slate-100">
              Show Live Analytics Panel
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Display real-time WPM, accuracy, and error distribution beside the passage.
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={settings.showLiveAnalytics}
            aria-label="Toggle live analytics panel"
            onClick={() =>
              onUpdateSettings({
                showLiveAnalytics: !settings.showLiveAnalytics,
              })
            }
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-2 focus-visible:outline-indigo-500 ${
              settings.showLiveAnalytics
                ? 'bg-indigo-600'
                : 'bg-slate-200 dark:bg-slate-700'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                settings.showLiveAnalytics ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </section>

      {/* Data Management / Reset */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-[#111827] dark:text-slate-100">
              Reset Application Data
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Permanently erase all saved test history, personal best records, and settings from LocalStorage.
            </p>
          </div>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-rose-200 dark:border-rose-900/60 bg-white dark:bg-slate-900 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-xs font-semibold text-rose-600 dark:text-rose-400 whitespace-nowrap self-start sm:self-auto transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset All Data</span>
            </button>
          ) : (
            <div
              role="alertdialog"
              aria-label="Confirm resetting all application data"
              className="flex flex-wrap items-center gap-2 rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-3 py-2 text-xs"
            >
              <span className="font-medium text-rose-800 dark:text-rose-200">
                Reset everything?
              </span>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="px-3 py-1 rounded bg-rose-600 hover:bg-rose-700 text-white font-semibold"
              >
                Yes, Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1 rounded bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700"
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        {resetSuccess && (
          <p
            role="status"
            className="text-xs font-medium text-emerald-600 dark:text-emerald-400"
          >
            All local TYPINGLAB data and preferences have been reset.
          </p>
        )}
      </section>
    </div>
  );
};
