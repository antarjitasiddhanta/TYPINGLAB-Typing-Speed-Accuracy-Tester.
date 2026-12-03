import {
  AppSettings,
  PersonalBests,
  TestDuration,
  TestResult,
  ThemeMode,
} from '../types/typing';
import { PASSAGE_CATEGORIES } from '../data/passages';

export const STORAGE_KEYS = {
  TEST_HISTORY: 'typinglab_test_history',
  PERSONAL_BESTS: 'typinglab_personal_bests',
  SETTINGS: 'typinglab_settings',
  THEME: 'typinglab_theme',
  SCHEMA_VERSION: 'typinglab_schema_version',
} as const;

const CURRENT_SCHEMA_VERSION = '2';

export function ensureCleanStorageInitialized(): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    const existingVersion = window.localStorage.getItem(STORAGE_KEYS.SCHEMA_VERSION);
    if (existingVersion !== CURRENT_SCHEMA_VERSION) {
      window.localStorage.removeItem(STORAGE_KEYS.TEST_HISTORY);
      window.localStorage.removeItem(STORAGE_KEYS.PERSONAL_BESTS);
      window.localStorage.removeItem(STORAGE_KEYS.SETTINGS);
      window.localStorage.removeItem(STORAGE_KEYS.THEME);
      window.localStorage.setItem(STORAGE_KEYS.SCHEMA_VERSION, CURRENT_SCHEMA_VERSION);
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export const DEFAULT_PERSONAL_BESTS: PersonalBests = {
  best30sWpm: null,
  best30sDate: null,
  best60sWpm: null,
  best60sDate: null,
  best120sWpm: null,
  best120sDate: null,
  bestOverallWpm: null,
  bestOverallDate: null,
  bestOverallDuration: null,
  highestAccuracy: null,
  highestAccuracyDate: null,
};

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  defaultDuration: 60,
  defaultCategory: 'All',
  soundEffects: false,
  showLiveAnalytics: true,
};

function isValidDuration(value: unknown): value is TestDuration {
  return value === 30 || value === 60 || value === 120;
}

function safeReadJson<T>(key: string): T | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function safeWriteJson(key: string, value: unknown): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function loadTestHistory(): TestResult[] {
  const parsed = safeReadJson<unknown>(STORAGE_KEYS.TEST_HISTORY);
  if (!Array.isArray(parsed)) return [];

  const seenIds = new Set<string>();
  const validResults: TestResult[] = [];

  for (const item of parsed) {
    if (!item || typeof item !== 'object') continue;
    const record = item as Partial<TestResult>;
    if (
      typeof record.id !== 'string' ||
      !record.id ||
      seenIds.has(record.id) ||
      typeof record.completedAt !== 'string' ||
      !isValidDuration(record.duration) ||
      typeof record.netWpm !== 'number' ||
      typeof record.grossWpm !== 'number' ||
      typeof record.accuracy !== 'number'
    ) {
      continue;
    }
    seenIds.add(record.id);
    validResults.push({
      id: record.id,
      completedAt: record.completedAt,
      duration: record.duration,
      passageId: typeof record.passageId === 'string' ? record.passageId : 'unknown',
      passageTitle:
        typeof record.passageTitle === 'string' ? record.passageTitle : 'Untitled Passage',
      passageCategory:
        typeof record.passageCategory === 'string' &&
        PASSAGE_CATEGORIES.includes(record.passageCategory as TestResult['passageCategory'])
          ? (record.passageCategory as TestResult['passageCategory'])
          : 'General English',
      grossWpm: Number.isFinite(record.grossWpm) ? Math.max(0, record.grossWpm) : 0,
      netWpm: Number.isFinite(record.netWpm) ? Math.max(0, record.netWpm) : 0,
      accuracy: Number.isFinite(record.accuracy)
        ? Math.min(100, Math.max(0, record.accuracy))
        : 0,
      totalTypedChars:
        typeof record.totalTypedChars === 'number' ? Math.max(0, record.totalTypedChars) : 0,
      correctChars:
        typeof record.correctChars === 'number' ? Math.max(0, record.correctChars) : 0,
      currentIncorrectChars:
        typeof record.currentIncorrectChars === 'number'
          ? Math.max(0, record.currentIncorrectChars)
          : 0,
      totalIncorrectAttempts:
        typeof record.totalIncorrectAttempts === 'number'
          ? Math.max(0, record.totalIncorrectAttempts)
          : 0,
      backspaceCorrections:
        typeof record.backspaceCorrections === 'number'
          ? Math.max(0, record.backspaceCorrections)
          : 0,
      completionPercentage:
        typeof record.completionPercentage === 'number'
          ? Math.min(100, Math.max(0, record.completionPercentage))
          : 0,
      actualElapsedSeconds:
        typeof record.actualElapsedSeconds === 'number'
          ? Math.max(0, record.actualElapsedSeconds)
          : record.duration,
      errorDistribution:
        record.errorDistribution && typeof record.errorDistribution === 'object'
          ? record.errorDistribution
          : {},
      wpmTimeline: Array.isArray(record.wpmTimeline) ? record.wpmTimeline : [],
      endReason: record.endReason === 'completed' ? 'completed' : 'timer',
    });
  }

  return validResults;
}

export function saveTestHistory(history: TestResult[]): boolean {
  return safeWriteJson(STORAGE_KEYS.TEST_HISTORY, history);
}

export function appendTestResult(
  existingHistory: TestResult[],
  newResult: TestResult
): { history: TestResult[]; saved: boolean; duplicate: boolean } {
  if (existingHistory.some((item) => item.id === newResult.id)) {
    return { history: existingHistory, saved: false, duplicate: true };
  }
  const updated = [newResult, ...existingHistory];
  const saved = saveTestHistory(updated);
  return { history: updated, saved, duplicate: false };
}

export function clearTestHistory(): boolean {
  return saveTestHistory([]);
}

export function loadPersonalBests(): PersonalBests {
  const parsed = safeReadJson<Partial<PersonalBests>>(STORAGE_KEYS.PERSONAL_BESTS);
  if (!parsed || typeof parsed !== 'object') {
    return { ...DEFAULT_PERSONAL_BESTS };
  }

  return {
    best30sWpm: typeof parsed.best30sWpm === 'number' ? parsed.best30sWpm : null,
    best30sDate: typeof parsed.best30sDate === 'string' ? parsed.best30sDate : null,
    best60sWpm: typeof parsed.best60sWpm === 'number' ? parsed.best60sWpm : null,
    best60sDate: typeof parsed.best60sDate === 'string' ? parsed.best60sDate : null,
    best120sWpm: typeof parsed.best120sWpm === 'number' ? parsed.best120sWpm : null,
    best120sDate: typeof parsed.best120sDate === 'string' ? parsed.best120sDate : null,
    bestOverallWpm:
      typeof parsed.bestOverallWpm === 'number' ? parsed.bestOverallWpm : null,
    bestOverallDate:
      typeof parsed.bestOverallDate === 'string' ? parsed.bestOverallDate : null,
    bestOverallDuration: isValidDuration(parsed.bestOverallDuration)
      ? parsed.bestOverallDuration
      : null,
    highestAccuracy:
      typeof parsed.highestAccuracy === 'number' ? parsed.highestAccuracy : null,
    highestAccuracyDate:
      typeof parsed.highestAccuracyDate === 'string'
        ? parsed.highestAccuracyDate
        : null,
  };
}

export function savePersonalBests(bests: PersonalBests): boolean {
  return safeWriteJson(STORAGE_KEYS.PERSONAL_BESTS, bests);
}

export function loadTheme(): ThemeMode {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return 'light';
    }
    const raw = window.localStorage.getItem(STORAGE_KEYS.THEME);
    if (raw === 'dark' || raw === 'light') return raw;
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed === 'dark' || parsed === 'light') return parsed;
    }
  } catch {
    // Fallback to light
  }
  return 'light';
}

export function saveTheme(theme: ThemeMode): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }
    window.localStorage.setItem(STORAGE_KEYS.THEME, theme);
    return true;
  } catch {
    return false;
  }
}

export function loadSettings(): AppSettings {
  const parsed = safeReadJson<Partial<AppSettings>>(STORAGE_KEYS.SETTINGS);
  const theme = loadTheme();

  if (!parsed || typeof parsed !== 'object') {
    return { ...DEFAULT_SETTINGS, theme };
  }

  return {
    theme: parsed.theme === 'dark' || parsed.theme === 'light' ? parsed.theme : theme,
    defaultDuration: isValidDuration(parsed.defaultDuration)
      ? parsed.defaultDuration
      : DEFAULT_SETTINGS.defaultDuration,
    defaultCategory:
      parsed.defaultCategory === 'All' ||
      (typeof parsed.defaultCategory === 'string' &&
        (PASSAGE_CATEGORIES as string[]).includes(parsed.defaultCategory))
        ? (parsed.defaultCategory as AppSettings['defaultCategory'])
        : DEFAULT_SETTINGS.defaultCategory,
    soundEffects:
      typeof parsed.soundEffects === 'boolean'
        ? parsed.soundEffects
        : DEFAULT_SETTINGS.soundEffects,
    showLiveAnalytics:
      typeof parsed.showLiveAnalytics === 'boolean'
        ? parsed.showLiveAnalytics
        : DEFAULT_SETTINGS.showLiveAnalytics,
  };
}

export function saveSettings(settings: AppSettings): boolean {
  saveTheme(settings.theme);
  return safeWriteJson(STORAGE_KEYS.SETTINGS, settings);
}

export function resetAllApplicationData(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }
    window.localStorage.removeItem(STORAGE_KEYS.TEST_HISTORY);
    window.localStorage.removeItem(STORAGE_KEYS.PERSONAL_BESTS);
    window.localStorage.removeItem(STORAGE_KEYS.SETTINGS);
    window.localStorage.removeItem(STORAGE_KEYS.THEME);
    return true;
  } catch {
    return false;
  }
}
