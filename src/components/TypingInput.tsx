import React, { useEffect } from 'react';
import { AlertCircle } from 'lucide-react';
import { TestStatus } from '../types/typing';

interface TypingInputProps {
  inputRef: React.RefObject<HTMLTextAreaElement | null>;
  value: string;
  status: TestStatus;
  pasteNotice: boolean;
  onChangeValue: (next: string) => void;
  onPasteBlocked: () => void;
}

const IGNORED_NAVIGATION_KEYS = new Set([
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
  'Home',
  'End',
  'PageUp',
  'PageDown',
  'Tab',
]);

export const TypingInput: React.FC<TypingInputProps> = ({
  inputRef,
  value,
  status,
  pasteNotice,
  onChangeValue,
  onPasteBlocked,
}) => {
  useEffect(() => {
    if (status === 'idle') {
      inputRef.current?.focus();
    }
  }, [inputRef, status]);

  const pinCursorToEnd = () => {
    const el = inputRef.current;
    if (!el) return;
    const len = el.value.length;
    if (el.selectionStart !== len || el.selectionEnd !== len) {
      el.setSelectionRange(len, len);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Ignore pure modifier keys so they never count or interfere
    if (
      e.key === 'Shift' ||
      e.key === 'Control' ||
      e.key === 'Alt' ||
      e.key === 'Meta' ||
      e.key === 'CapsLock'
    ) {
      return;
    }

    // Prevent key-hold repeat spam on printable characters
    if (e.repeat && e.key !== 'Backspace') {
      e.preventDefault();
      return;
    }

    // Keep cursor anchored sequentially at the end of typed input
    if (IGNORED_NAVIGATION_KEYS.has(e.key)) {
      e.preventDefault();
      return;
    }

    // Block Ctrl/Cmd+V paste shortcut explicitly as well as onPaste
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'v') {
      e.preventDefault();
      onPasteBlocked();
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor="typinglab-input"
          className="text-sm font-medium text-slate-700 dark:text-slate-300"
        >
          {status === 'idle'
            ? 'Start typing below to begin the timer'
            : status === 'running'
              ? 'Typing in progress'
              : 'Session completed'}
        </label>
        {pasteNotice && (
          <span
            role="status"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
          >
            <AlertCircle className="w-3.5 h-3.5" />
            <span>Pasting is disabled during typing tests</span>
          </span>
        )}
      </div>

      <textarea
        id="typinglab-input"
        ref={inputRef}
        value={value}
        disabled={status === 'completed'}
        rows={3}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        onChange={(e) => onChangeValue(e.target.value)}
        onKeyDown={handleKeyDown}
        onSelect={pinCursorToEnd}
        onClick={pinCursorToEnd}
        onPaste={(e) => {
          e.preventDefault();
          onPasteBlocked();
        }}
        onDrop={(e) => {
          e.preventDefault();
          onPasteBlocked();
        }}
        placeholder="Type the passage shown above. Timer begins on your first character..."
        aria-label="Dedicated typing input area"
        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] px-4 py-3.5 font-mono text-base sm:text-lg text-[#111827] dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/25 disabled:opacity-60 resize-none select-none"
      />
    </div>
  );
};
