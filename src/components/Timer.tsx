import React from 'react';
import { formatTimerMs } from '../engine/typingEngine';
import { TestStatus } from '../types/typing';

interface TimerProps {
  remainingMs: number;
  status: TestStatus;
}

export const Timer: React.FC<TimerProps> = ({ remainingMs, status }) => {
  const isLow = status === 'running' && remainingMs <= 5000;

  return (
    <div className="flex items-baseline gap-2">
      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
        Time Left
      </span>
      <span
        aria-live="off"
        className={`font-mono text-2xl font-bold tracking-tight tabular-nums ${
          isLow
            ? 'text-rose-600 dark:text-rose-400'
            : 'text-[#111827] dark:text-slate-100'
        }`}
      >
        {formatTimerMs(remainingMs)}
      </span>
    </div>
  );
};
