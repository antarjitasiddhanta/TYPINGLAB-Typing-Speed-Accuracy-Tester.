import {
  PersonalBests,
  RecordBreakthrough,
  TestDuration,
  TestResult,
  TypingMetrics,
} from '../types/typing';

export interface TypingInputState {
  typedText: string;
  totalIncorrectAttempts: number;
  totalKeystrokes: number;
  backspaceCorrections: number;
  errorDistribution: Record<string, number>;
}

export interface PerformanceFeedback {
  rating: 'Excellent' | 'Very Good' | 'Good' | 'Needs Improvement';
  headline: string;
  summary: string;
  tone: 'emerald' | 'indigo' | 'amber' | 'rose';
}

/**
 * Compares typed text against the target passage character-by-character.
 */
export function compareCharacters(typedText: string, targetText: string): {
  correctChars: number;
  currentIncorrectChars: number;
} {
  let correctChars = 0;
  let currentIncorrectChars = 0;
  const len = Math.min(typedText.length, targetText.length);

  for (let i = 0; i < len; i++) {
    if (typedText[i] === targetText[i]) {
      correctChars += 1;
    } else {
      currentIncorrectChars += 1;
    }
  }

  return { correctChars, currentIncorrectChars };
}

/**
 * Processes a typing input transition (character insertion or Backspace deletion),
 * maintaining separate counts for:
 * - historical total incorrect attempts
 * - total valid character keystrokes
 * - backspace corrections
 * - expected-character error distribution map
 */
export function applyTypingTransition(
  prevState: TypingInputState,
  nextRawText: string,
  targetText: string
): {
  nextState: TypingInputState;
  lastAction: 'insert-correct' | 'insert-error' | 'backspace' | 'noop';
} {
  const nextTyped = nextRawText.slice(0, targetText.length);
  const prevTyped = prevState.typedText;

  if (nextTyped === prevTyped) {
    return { nextState: prevState, lastAction: 'noop' };
  }

  // Deletion / Backspace handling: does not count as an error or typed character.
  if (nextTyped.length < prevTyped.length) {
    const deletedCount = prevTyped.length - nextTyped.length;
    return {
      nextState: {
        ...prevState,
        typedText: nextTyped,
        backspaceCorrections: prevState.backspaceCorrections + deletedCount,
      },
      lastAction: 'backspace',
    };
  }

  // Handle insertion (preserving prefix integrity; if edited mid-string, normalize from common prefix).
  let commonPrefix = 0;
  const minLen = Math.min(prevTyped.length, nextTyped.length);
  while (commonPrefix < minLen && prevTyped[commonPrefix] === nextTyped[commonPrefix]) {
    commonPrefix += 1;
  }

  let totalIncorrectAttempts = prevState.totalIncorrectAttempts;
  let totalKeystrokes = prevState.totalKeystrokes;
  const errorDistribution = { ...prevState.errorDistribution };
  let hadErrorInStep = false;

  for (let i = commonPrefix; i < nextTyped.length; i++) {
    totalKeystrokes += 1;
    if (nextTyped[i] !== targetText[i]) {
      totalIncorrectAttempts += 1;
      hadErrorInStep = true;
      const expectedChar = targetText[i];
      errorDistribution[expectedChar] = (errorDistribution[expectedChar] ?? 0) + 1;
    }
  }

  return {
    nextState: {
      typedText: nextTyped,
      totalIncorrectAttempts,
      totalKeystrokes,
      backspaceCorrections: prevState.backspaceCorrections,
      errorDistribution,
    },
    lastAction: hadErrorInStep ? 'insert-error' : 'insert-correct',
  };
}

/**
 * Calculates all typing speed, accuracy, and completion metrics.
 *
 * Standards implemented:
 * - Gross WPM = (Total Typed Characters / 5) / Elapsed Time in Minutes
 * - Net WPM   = max(0, Gross WPM - (Total Incorrect Attempts / Elapsed Time in Minutes))
 * - Accuracy  = (Correct Characters / Total Typed Characters) * 100 (0 when no characters typed)
 * - Completion % = min(100, (Total Typed Characters / Target Length) * 100)
 */
export function calculateTypingMetrics(params: {
  typedText: string;
  targetText: string;
  totalIncorrectAttempts: number;
  totalKeystrokes: number;
  backspaceCorrections: number;
  elapsedMs: number;
  durationSeconds: TestDuration;
  stabilizeFirstHalfSecond?: boolean;
}): TypingMetrics {
  const {
    typedText,
    targetText,
    totalIncorrectAttempts,
    totalKeystrokes,
    backspaceCorrections,
    elapsedMs,
    durationSeconds,
    stabilizeFirstHalfSecond = false,
  } = params;

  const durationMs = durationSeconds * 1000;
  const clampedElapsedMs = Math.max(0, Math.min(elapsedMs, durationMs));
  const remainingMs = Math.max(0, durationMs - clampedElapsedMs);

  const { correctChars, currentIncorrectChars } = compareCharacters(typedText, targetText);
  const totalTypedChars = typedText.length;

  const effectiveMs =
    stabilizeFirstHalfSecond && clampedElapsedMs > 0 && clampedElapsedMs < 500
      ? 500
      : clampedElapsedMs;

  const elapsedMinutes = effectiveMs / 60000;

  const grossWpm =
    elapsedMinutes > 0 ? roundToTwo((totalTypedChars / 5) / elapsedMinutes) : 0;

  const rawNetWpm =
    elapsedMinutes > 0
      ? grossWpm - totalIncorrectAttempts / elapsedMinutes
      : 0;

  const netWpm = roundToTwo(Math.max(0, rawNetWpm));

  const accuracy =
    totalTypedChars > 0
      ? roundToTwo((correctChars / totalTypedChars) * 100)
      : 0;

  const completionPercentage =
    targetText.length > 0
      ? roundToTwo(Math.min(100, (totalTypedChars / targetText.length) * 100))
      : 0;

  return {
    correctChars,
    currentIncorrectChars,
    totalTypedChars,
    totalIncorrectAttempts,
    totalKeystrokes,
    backspaceCorrections,
    grossWpm,
    netWpm,
    accuracy,
    completionPercentage,
    elapsedMs: clampedElapsedMs,
    remainingMs,
  };
}

export function roundToTwo(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatErrorCharLabel(char: string): string {
  if (char === ' ') return 'Space';
  if (char === '\n') return 'Enter';
  if (char === '\t') return 'Tab';
  return char;
}

export interface ErrorDistributionItem {
  char: string;
  label: string;
  count: number;
  percentage: number;
}

export function getSortedErrorDistribution(
  errorDistribution: Record<string, number>
): ErrorDistributionItem[] {
  const entries = Object.entries(errorDistribution).filter(([, count]) => count > 0);
  const totalErrors = entries.reduce((sum, [, count]) => sum + count, 0);

  return entries
    .map(([char, count]) => ({
      char,
      label: formatErrorCharLabel(char),
      count,
      percentage: totalErrors > 0 ? roundToTwo((count / totalErrors) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

/**
 * Evaluates performance considering both accuracy and Net WPM.
 */
export function getPerformanceFeedback(
  netWpm: number,
  accuracy: number
): PerformanceFeedback {
  if (accuracy >= 98) {
    if (netWpm >= 60) {
      return {
        rating: 'Excellent',
        headline: 'Exceptional speed and surgical precision',
        summary: `You maintained ${accuracy.toFixed(2)}% accuracy at ${netWpm.toFixed(1)} WPM. Your muscle memory and error control are operating at a high standard.`,
        tone: 'emerald',
      };
    }
    if (netWpm >= 35) {
      return {
        rating: 'Excellent',
        headline: 'Outstanding accuracy with steady pacing',
        summary: `Your ${accuracy.toFixed(2)}% accuracy is top tier. With precision already locked in, gradually push your rhythm to lift your ${netWpm.toFixed(1)} WPM pace.`,
        tone: 'emerald',
      };
    }
    return {
      rating: 'Very Good',
      headline: 'High accuracy, ready to build velocity',
      summary: `Great control at ${accuracy.toFixed(2)}% accuracy. Now try linking common letter pairs smoothly to raise your speed beyond ${netWpm.toFixed(1)} WPM.`,
      tone: 'indigo',
    };
  }

  if (accuracy >= 95) {
    if (netWpm >= 50) {
      return {
        rating: 'Very Good',
        headline: 'Strong velocity with dependable control',
        summary: `At ${netWpm.toFixed(1)} WPM and ${accuracy.toFixed(2)}% accuracy, you are balancing pace and reliability well. Review your top mistyped keys to cross 98%.`,
        tone: 'indigo',
      };
    }
    return {
      rating: 'Very Good',
      headline: 'Solid accuracy and consistent flow',
      summary: `You posted ${accuracy.toFixed(2)}% accuracy at ${netWpm.toFixed(1)} WPM. Keep your eyes one word ahead of your cursor to build faster rhythm.`,
      tone: 'indigo',
    };
  }

  if (accuracy >= 90) {
    if (netWpm >= 65) {
      return {
        rating: 'Good',
        headline: 'Fast pace, tighten keystroke control',
        summary: `Your ${netWpm.toFixed(1)} WPM pace is brisk, though ${accuracy.toFixed(2)}% accuracy shows occasional slips. Slowing down by 5% will raise your Net WPM.`,
        tone: 'amber',
      };
    }
    return {
      rating: 'Good',
      headline: 'Steady foundation with room to sharpen',
      summary: `You completed the session at ${netWpm.toFixed(1)} WPM and ${accuracy.toFixed(2)}% accuracy. Focus on clean finger placement on frequent error characters.`,
      tone: 'amber',
    };
  }

  return {
    rating: 'Needs Improvement',
    headline: 'Prioritize accuracy before chasing speed',
    summary: `Accuracy finished at ${accuracy.toFixed(2)}% (${netWpm.toFixed(1)} WPM). Slow down slightly to eliminate repeat typos; clean keystrokes automatically accelerate Net WPM.`,
    tone: 'rose',
  };
}

/**
 * Evaluates a completed test against prior personal bests and returns
 * updated records plus breakthrough indicators (never overwrites with lower scores).
 */
export function evaluatePersonalBests(
  current: PersonalBests,
  result: TestResult
): {
  updated: PersonalBests;
  breakthrough: RecordBreakthrough;
} {
  const next: PersonalBests = { ...current };

  const previousOverallWpm = current.bestOverallWpm;
  const previousAccuracy = current.highestAccuracy;
  let previousDurationWpm: number | null = null;
  let brokeDurationWpm = false;

  if (result.duration === 30) {
    previousDurationWpm = current.best30sWpm;
    if (current.best30sWpm === null || result.netWpm > current.best30sWpm) {
      next.best30sWpm = result.netWpm;
      next.best30sDate = result.completedAt;
      brokeDurationWpm = true;
    }
  } else if (result.duration === 60) {
    previousDurationWpm = current.best60sWpm;
    if (current.best60sWpm === null || result.netWpm > current.best60sWpm) {
      next.best60sWpm = result.netWpm;
      next.best60sDate = result.completedAt;
      brokeDurationWpm = true;
    }
  } else if (result.duration === 120) {
    previousDurationWpm = current.best120sWpm;
    if (current.best120sWpm === null || result.netWpm > current.best120sWpm) {
      next.best120sWpm = result.netWpm;
      next.best120sDate = result.completedAt;
      brokeDurationWpm = true;
    }
  }

  let brokeOverallWpm = false;
  if (current.bestOverallWpm === null || result.netWpm > current.bestOverallWpm) {
    next.bestOverallWpm = result.netWpm;
    next.bestOverallDate = result.completedAt;
    next.bestOverallDuration = result.duration;
    brokeOverallWpm = true;
  }

  let brokeAccuracy = false;
  if (
    result.totalTypedChars > 0 &&
    (current.highestAccuracy === null || result.accuracy > current.highestAccuracy)
  ) {
    next.highestAccuracy = result.accuracy;
    next.highestAccuracyDate = result.completedAt;
    brokeAccuracy = true;
  }

  return {
    updated: next,
    breakthrough: {
      brokeOverallWpm,
      brokeDurationWpm,
      brokeAccuracy,
      previousOverallWpm,
      previousDurationWpm,
      previousAccuracy,
    },
  };
}

export function formatTimerMs(ms: number): string {
  const totalSeconds = Math.ceil(Math.max(0, ms) / 1000);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatElapsedSec(ms: number): string {
  const secs = Math.max(0, ms) / 1000;
  return `${secs.toFixed(1)}s`;
}
