import { useCallback, useEffect, useRef, useState } from 'react';
import { TestDuration, TestStatus } from '../types/typing';

interface UseTypingTimerOptions {
  duration: TestDuration;
  onExpire: (finalElapsedMs: number) => void;
}

export function useTypingTimer({ duration, onExpire }: UseTypingTimerOptions) {
  const [status, setStatus] = useState<TestStatus>('idle');
  const [elapsedMs, setElapsedMs] = useState<number>(0);

  const startTimestampRef = useRef<number | null>(null);
  const intervalRef = useRef<number | null>(null);
  const expiredRef = useRef<boolean>(false);
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;

  const clearTick = useCallback(() => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const syncTime = useCallback(() => {
    if (startTimestampRef.current === null || expiredRef.current) return;
    const now = performance.now();
    const durationMs = duration * 1000;
    const rawElapsed = Math.max(0, now - startTimestampRef.current);

    if (rawElapsed >= durationMs) {
      expiredRef.current = true;
      clearTick();
      setElapsedMs(durationMs);
      setStatus('completed');
      onExpireRef.current(durationMs);
    } else {
      setElapsedMs(rawElapsed);
    }
  }, [clearTick, duration]);

  const startTimerOnce = useCallback((): number => {
    if (startTimestampRef.current !== null) {
      return startTimestampRef.current;
    }
    const now = performance.now();
    startTimestampRef.current = now;
    expiredRef.current = false;
    setStatus('running');
    setElapsedMs(0);

    clearTick();
    intervalRef.current = window.setInterval(syncTime, 50);
    return now;
  }, [clearTick, syncTime]);

  const stopTimer = useCallback((): number => {
    clearTick();
    if (startTimestampRef.current === null) {
      setStatus('completed');
      return 0;
    }
    const durationMs = duration * 1000;
    const finalElapsed = Math.max(
      0,
      Math.min(performance.now() - startTimestampRef.current, durationMs)
    );
    expiredRef.current = true;
    setElapsedMs(finalElapsed);
    setStatus('completed');
    return finalElapsed;
  }, [clearTick, duration]);

  const resetTimer = useCallback(() => {
    clearTick();
    startTimestampRef.current = null;
    expiredRef.current = false;
    setElapsedMs(0);
    setStatus('idle');
  }, [clearTick]);

  // Handle tab/page visibility changes accurately with performance.now()
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && startTimestampRef.current !== null && !expiredRef.current) {
        syncTime();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [syncTime]);

  useEffect(() => {
    return () => clearTick();
  }, [clearTick]);

  const remainingMs = Math.max(0, duration * 1000 - elapsedMs);

  return {
    status,
    elapsedMs,
    remainingMs,
    startTimestampRef,
    startTimerOnce,
    stopTimer,
    resetTimer,
  };
}
