import { useCallback, useMemo, useRef, useState } from 'react';
import {
  applyTypingTransition,
  calculateTypingMetrics,
  getSortedErrorDistribution,
  roundToTwo,
  TypingInputState,
} from '../engine/typingEngine';
import { soundEngine } from '../services/soundEngine';
import { Passage, TestDuration, TestResult, WpmSample } from '../types/typing';
import { useTypingTimer } from './useTypingTimer';

const INITIAL_INPUT_STATE: TypingInputState = {
  typedText: '',
  totalIncorrectAttempts: 0,
  totalKeystrokes: 0,
  backspaceCorrections: 0,
  errorDistribution: {},
};

interface UseTypingTestOptions {
  passage: Passage;
  duration: TestDuration;
  soundEffects: boolean;
  onComplete: (result: TestResult) => void;
}

export function useTypingTest({
  passage,
  duration,
  soundEffects,
  onComplete,
}: UseTypingTestOptions) {
  const [inputState, setInputState] = useState<TypingInputState>(INITIAL_INPUT_STATE);
  const [wpmTimeline, setWpmTimeline] = useState<WpmSample[]>([]);
  const [pasteNotice, setPasteNotice] = useState<boolean>(false);

  const inputStateRef = useRef<TypingInputState>(INITIAL_INPUT_STATE);
  const timelineRef = useRef<WpmSample[]>([]);
  const lastSampleSecondRef = useRef<number>(0);
  const completedGuardRef = useRef<boolean>(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const finalizeTest = useCallback(
    (finalElapsedMs: number, endReason: 'timer' | 'completed', latestState?: TypingInputState) => {
      if (completedGuardRef.current) return;
      completedGuardRef.current = true;

      const stateToScore = latestState ?? inputStateRef.current;
      const metrics = calculateTypingMetrics({
        typedText: stateToScore.typedText,
        targetText: passage.text,
        totalIncorrectAttempts: stateToScore.totalIncorrectAttempts,
        totalKeystrokes: stateToScore.totalKeystrokes,
        backspaceCorrections: stateToScore.backspaceCorrections,
        elapsedMs: finalElapsedMs,
        durationSeconds: duration,
        stabilizeFirstHalfSecond: false,
      });

      const finalSecond = Math.max(1, Math.round(finalElapsedMs / 1000));
      const timeline = [...timelineRef.current];
      const lastRecorded = timeline[timeline.length - 1];
      if (!lastRecorded || lastRecorded.second < finalSecond) {
        timeline.push({
          second: finalSecond,
          netWpm: metrics.netWpm,
          grossWpm: metrics.grossWpm,
          accuracy: metrics.accuracy,
        });
      }

      soundEngine.playCompleteChime(soundEffects);

      const result: TestResult = {
        id:
          typeof crypto !== 'undefined' && crypto.randomUUID
            ? crypto.randomUUID()
            : `test_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
        completedAt: new Date().toISOString(),
        duration,
        passageId: passage.id,
        passageTitle: passage.title,
        passageCategory: passage.category,
        grossWpm: metrics.grossWpm,
        netWpm: metrics.netWpm,
        accuracy: metrics.accuracy,
        totalTypedChars: metrics.totalTypedChars,
        correctChars: metrics.correctChars,
        currentIncorrectChars: metrics.currentIncorrectChars,
        totalIncorrectAttempts: metrics.totalIncorrectAttempts,
        backspaceCorrections: metrics.backspaceCorrections,
        completionPercentage: metrics.completionPercentage,
        actualElapsedSeconds: roundToTwo(finalElapsedMs / 1000),
        errorDistribution: { ...stateToScore.errorDistribution },
        wpmTimeline: timeline,
        endReason,
      };

      onCompleteRef.current(result);
    },
    [duration, passage.category, passage.id, passage.text, soundEffects]
  );

  const {
    status,
    elapsedMs,
    remainingMs,
    startTimestampRef,
    startTimerOnce,
    stopTimer,
    resetTimer,
  } = useTypingTimer({
    duration,
    onExpire: (finalElapsedMs) => {
      finalizeTest(finalElapsedMs, 'timer');
    },
  });

  const resetTest = useCallback(() => {
    resetTimer();
    completedGuardRef.current = false;
    inputStateRef.current = INITIAL_INPUT_STATE;
    timelineRef.current = [];
    lastSampleSecondRef.current = 0;
    setInputState(INITIAL_INPUT_STATE);
    setWpmTimeline([]);
    setPasteNotice(false);
  }, [resetTimer]);

  const handleInputChange = useCallback(
    (nextRawValue: string) => {
      if (completedGuardRef.current || status === 'completed') return;

      const prevTyped = inputStateRef.current.typedText;
      // Ignore empty no-op on idle (e.g. Backspace when already empty)
      if (status === 'idle' && nextRawValue.length === 0) {
        return;
      }

      // Start timer ONLY on first valid non-empty character input
      let activeStartTs = startTimestampRef.current;
      if (activeStartTs === null && nextRawValue.length > 0 && nextRawValue !== prevTyped) {
        activeStartTs = startTimerOnce();
      }

      const { nextState, lastAction } = applyTypingTransition(
        inputStateRef.current,
        nextRawValue,
        passage.text
      );

      if (lastAction === 'noop') return;

      inputStateRef.current = nextState;
      setInputState(nextState);

      if (lastAction === 'insert-correct' || lastAction === 'backspace') {
        soundEngine.playKeyClick(soundEffects);
      } else if (lastAction === 'insert-error') {
        soundEngine.playErrorTap(soundEffects);
      }

      // Sample WPM timeline every 2 seconds while running
      if (activeStartTs !== null) {
        const currentElapsedMs = Math.max(0, performance.now() - activeStartTs);
        const currentWholeSec = Math.floor(currentElapsedMs / 1000);
        if (currentWholeSec >= lastSampleSecondRef.current + 2 && currentWholeSec > 0) {
          lastSampleSecondRef.current = currentWholeSec;
          const snapMetrics = calculateTypingMetrics({
            typedText: nextState.typedText,
            targetText: passage.text,
            totalIncorrectAttempts: nextState.totalIncorrectAttempts,
            totalKeystrokes: nextState.totalKeystrokes,
            backspaceCorrections: nextState.backspaceCorrections,
            elapsedMs: currentElapsedMs,
            durationSeconds: duration,
            stabilizeFirstHalfSecond: true,
          });
          const sample: WpmSample = {
            second: currentWholeSec,
            netWpm: snapMetrics.netWpm,
            grossWpm: snapMetrics.grossWpm,
            accuracy: snapMetrics.accuracy,
          };
          timelineRef.current = [...timelineRef.current, sample];
          setWpmTimeline(timelineRef.current);
        }
      }

      // Auto-complete immediately if full passage has been typed
      if (nextState.typedText.length >= passage.text.length) {
        const finalElapsedMs = stopTimer();
        finalizeTest(finalElapsedMs, 'completed', nextState);
      }
    },
    [
      duration,
      finalizeTest,
      passage.text,
      soundEffects,
      startTimerOnce,
      startTimestampRef,
      status,
      stopTimer,
    ]
  );

  const triggerPasteBlockedNotice = useCallback(() => {
    setPasteNotice(true);
    window.setTimeout(() => setPasteNotice(false), 2400);
  }, []);

  const metrics = useMemo(
    () =>
      calculateTypingMetrics({
        typedText: inputState.typedText,
        targetText: passage.text,
        totalIncorrectAttempts: inputState.totalIncorrectAttempts,
        totalKeystrokes: inputState.totalKeystrokes,
        backspaceCorrections: inputState.backspaceCorrections,
        elapsedMs,
        durationSeconds: duration,
        stabilizeFirstHalfSecond: status === 'running',
      }),
    [duration, elapsedMs, inputState, passage.text, status]
  );

  const sortedErrors = useMemo(
    () => getSortedErrorDistribution(inputState.errorDistribution),
    [inputState.errorDistribution]
  );

  return {
    status,
    typedText: inputState.typedText,
    metrics,
    remainingMs,
    elapsedMs,
    errorDistribution: inputState.errorDistribution,
    sortedErrors,
    wpmTimeline,
    pasteNotice,
    handleInputChange,
    triggerPasteBlockedNotice,
    resetTest,
  };
}
