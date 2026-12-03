import React, { useEffect, useMemo, useRef } from 'react';
import { TestStatus } from '../types/typing';

interface PassageDisplayProps {
  targetText: string;
  typedText: string;
  status: TestStatus;
  onFocusInput: () => void;
}

export const PassageDisplay: React.FC<PassageDisplayProps> = ({
  targetText,
  typedText,
  status,
  onFocusInput,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const activeCharRef = useRef<HTMLSpanElement | null>(null);

  const characters = useMemo(() => targetText.split(''), [targetText]);
  const currentIndex = typedText.length;

  useEffect(() => {
    const activeEl = activeCharRef.current;
    const containerEl = containerRef.current;
    if (!activeEl || !containerEl) return;

    const elTop = activeEl.offsetTop;
    const elBottom = elTop + activeEl.offsetHeight;
    const viewTop = containerEl.scrollTop;
    const viewBottom = viewTop + containerEl.clientHeight;

    if (elTop < viewTop + 24 || elBottom > viewBottom - 24) {
      containerEl.scrollTo({
        top: Math.max(0, elTop - containerEl.clientHeight / 2 + activeEl.offsetHeight / 2),
        behavior: 'smooth',
      });
    }
  }, [currentIndex]);

  return (
    <div
      ref={containerRef}
      onClick={onFocusInput}
      role="region"
      aria-label="Typing passage display. Click to focus typing input."
      className="relative max-h-60 sm:max-h-64 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 sm:p-7 cursor-text select-none focus-within:ring-2 focus-within:ring-indigo-500/30"
    >
      <p className="font-mono text-lg sm:text-xl leading-[1.85] tracking-[0.01em] break-words whitespace-pre-wrap">
        {characters.map((char, index) => {
          const isTyped = index < currentIndex;
          const isCurrent = index === currentIndex && status !== 'completed';
          const isCorrect = isTyped && typedText[index] === char;
          const isIncorrect = isTyped && typedText[index] !== char;

          let charClass = 'text-slate-400 dark:text-slate-500';
          if (isCorrect) {
            charClass = 'text-emerald-600 dark:text-emerald-400';
          } else if (isIncorrect) {
            charClass =
              char === ' '
                ? 'bg-rose-500/25 text-rose-700 dark:text-rose-300 border-b-2 border-rose-500'
                : 'bg-rose-500/15 text-rose-600 dark:text-rose-400 rounded-[2px]';
          } else if (isCurrent) {
            charClass = `text-[#111827] dark:text-white bg-indigo-500/15 dark:bg-indigo-400/20 border-b-2 border-indigo-600 dark:border-indigo-400 ${
              status === 'idle' ? 'typing-cursor-blink' : ''
            }`;
          }

          return (
            <span
              key={index}
              ref={isCurrent ? activeCharRef : undefined}
              className={charClass}
            >
              {char}
            </span>
          );
        })}
      </p>
    </div>
  );
};
