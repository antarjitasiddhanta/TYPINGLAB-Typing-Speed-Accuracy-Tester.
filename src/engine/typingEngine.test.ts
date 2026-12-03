import assert from 'node:assert/strict';
import {
  applyTypingTransition,
  calculateTypingMetrics,
  evaluatePersonalBests,
  getPerformanceFeedback,
  getSortedErrorDistribution,
} from './typingEngine';
import { DEFAULT_PERSONAL_BESTS } from '../services/localStorageService';
import { PASSAGES, selectRandomPassage } from '../data/passages';
import { TestResult } from '../types/typing';

// 1. Prompt's exact WPM calculation example:
// 250 correct characters in 1 minute (60000ms) with 5 incorrect attempts -> Gross WPM = 50, Net WPM = 45.
{
  const target = 'a'.repeat(300);
  const typed = 'a'.repeat(250);
  const metrics = calculateTypingMetrics({
    typedText: typed,
    targetText: target,
    totalIncorrectAttempts: 5,
    totalKeystrokes: 255,
    backspaceCorrections: 5,
    elapsedMs: 60000,
    durationSeconds: 60,
  });

  assert.equal(metrics.grossWpm, 50, 'Gross WPM should equal 50');
  assert.equal(metrics.netWpm, 45, 'Net WPM should equal 45');
  assert.equal(metrics.accuracy, 100, 'Current accuracy should be 100% after backspacing errors');
}

// 2. Net WPM cannot be negative when errors are high
{
  const metrics = calculateTypingMetrics({
    typedText: 'xyz',
    targetText: 'abcde',
    totalIncorrectAttempts: 50,
    totalKeystrokes: 50,
    backspaceCorrections: 0,
    elapsedMs: 30000,
    durationSeconds: 30,
  });
  assert.equal(metrics.netWpm, 0, 'Net WPM must clamp at 0');
  assert.equal(metrics.accuracy, 0, 'All 3 characters incorrect => 0% accuracy');
}

// 3. Division by zero safety on empty input & zero elapsed time
{
  const metrics = calculateTypingMetrics({
    typedText: '',
    targetText: 'Hello world',
    totalIncorrectAttempts: 0,
    totalKeystrokes: 0,
    backspaceCorrections: 0,
    elapsedMs: 0,
    durationSeconds: 60,
  });
  assert.equal(metrics.grossWpm, 0);
  assert.equal(metrics.netWpm, 0);
  assert.equal(metrics.accuracy, 0);
  assert.equal(metrics.completionPercentage, 0);
}

// 4. Character-by-character error tracking, Backspace correction, and error distribution
{
  const target = 'cat dog';
  let state = {
    typedText: '',
    totalIncorrectAttempts: 0,
    totalKeystrokes: 0,
    backspaceCorrections: 0,
    errorDistribution: {},
  };

  // Type 'c' (correct), 'x' (error expecting 'a'), Backspace, 'a' (correct), 't' (correct), 'z' (error expecting ' ')
  state = applyTypingTransition(state, 'c', target).nextState;
  state = applyTypingTransition(state, 'cx', target).nextState;
  state = applyTypingTransition(state, 'c', target).nextState; // Backspace
  state = applyTypingTransition(state, 'ca', target).nextState;
  state = applyTypingTransition(state, 'cat', target).nextState;
  state = applyTypingTransition(state, 'catz', target).nextState;

  assert.equal(state.totalKeystrokes, 5, 'Backspace must not count as keystroke');
  assert.equal(state.backspaceCorrections, 1, 'Backspace count should be 1');
  assert.equal(state.totalIncorrectAttempts, 2, 'Historical errors = 2 (a and space)');

  const metrics = calculateTypingMetrics({
    typedText: state.typedText,
    targetText: target,
    totalIncorrectAttempts: state.totalIncorrectAttempts,
    totalKeystrokes: state.totalKeystrokes,
    backspaceCorrections: state.backspaceCorrections,
    elapsedMs: 10000,
    durationSeconds: 30,
  });

  assert.equal(metrics.correctChars, 3, 'c, a, t are currently correct');
  assert.equal(metrics.currentIncorrectChars, 1, 'z at space index is currently incorrect');
  assert.equal(metrics.accuracy, 75, '3 / 4 = 75% accuracy');

  const sortedErrors = getSortedErrorDistribution(state.errorDistribution);
  assert.equal(sortedErrors.length, 2);
  assert.equal(sortedErrors[0].count, 1);
  assert.ok(sortedErrors.some((e) => e.label === 'Space'));
  assert.ok(sortedErrors.some((e) => e.label === 'a'));
}

// 5. Personal Best never overwrites higher record with lower score
{
  const baseResult: TestResult = {
    id: 'r1',
    completedAt: '2026-12-02T10:00:00.000Z',
    duration: 60,
    passageId: 'p1',
    passageTitle: 'Test',
    passageCategory: 'General English',
    grossWpm: 65,
    netWpm: 60,
    accuracy: 96.5,
    totalTypedChars: 325,
    correctChars: 314,
    currentIncorrectChars: 11,
    totalIncorrectAttempts: 5,
    backspaceCorrections: 2,
    completionPercentage: 100,
    actualElapsedSeconds: 60,
    errorDistribution: {},
    wpmTimeline: [],
    endReason: 'timer',
  };

  const first = evaluatePersonalBests(DEFAULT_PERSONAL_BESTS, baseResult);
  assert.equal(first.updated.best60sWpm, 60);
  assert.equal(first.updated.bestOverallWpm, 60);
  assert.equal(first.updated.highestAccuracy, 96.5);
  assert.equal(first.breakthrough.brokeOverallWpm, true);

  const slowerResult: TestResult = {
    ...baseResult,
    id: 'r2',
    netWpm: 42,
    accuracy: 92,
  };
  const second = evaluatePersonalBests(first.updated, slowerResult);
  assert.equal(second.updated.best60sWpm, 60, 'Must preserve higher 60s record');
  assert.equal(second.updated.bestOverallWpm, 60, 'Must preserve higher overall WPM');
  assert.equal(second.updated.highestAccuracy, 96.5, 'Must preserve higher accuracy');
  assert.equal(second.breakthrough.brokeOverallWpm, false);
}

// 6. Passages count & non-repeating random selection
{
  assert.ok(PASSAGES.length >= 15, 'Must have at least 15 passages');
  const first = PASSAGES[0];
  for (let i = 0; i < 20; i++) {
    const next = selectRandomPassage(PASSAGES, { excludeId: first.id });
    assert.notEqual(next.id, first.id, 'Random passage should not repeat excluded id');
  }
}

// 7. Performance feedback tiers consider both accuracy and WPM
{
  const fastAccurate = getPerformanceFeedback(72, 99.1);
  assert.equal(fastAccurate.rating, 'Excellent');
  const sloppyFast = getPerformanceFeedback(70, 88);
  assert.equal(sloppyFast.rating, 'Needs Improvement');
}

console.log('All TYPINGLAB calculation engine and domain assertions passed.');
