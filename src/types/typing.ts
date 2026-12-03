export type TestDuration = 30 | 60 | 120;

export type PassageCategory =
  | 'General English'
  | 'Technology'
  | 'Computer Science'
  | 'Artificial Intelligence'
  | 'Education'
  | 'Science'
  | 'Motivation'
  | 'Everyday Communication';

export type PassageDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export type AppSection =
  | 'home'
  | 'test'
  | 'progress'
  | 'history'
  | 'records'
  | 'settings';

export type ThemeMode = 'light' | 'dark';

export type TestStatus = 'idle' | 'running' | 'completed';

export interface Passage {
  id: string;
  title: string;
  category: PassageCategory;
  difficulty: PassageDifficulty;
  text: string;
}

export interface WpmSample {
  second: number;
  netWpm: number;
  grossWpm: number;
  accuracy: number;
}

export interface TypingMetrics {
  correctChars: number;
  currentIncorrectChars: number;
  totalTypedChars: number;
  totalIncorrectAttempts: number;
  totalKeystrokes: number;
  backspaceCorrections: number;
  grossWpm: number;
  netWpm: number;
  accuracy: number;
  completionPercentage: number;
  elapsedMs: number;
  remainingMs: number;
}

export interface TestResult {
  id: string;
  completedAt: string;
  duration: TestDuration;
  passageId: string;
  passageTitle: string;
  passageCategory: PassageCategory;
  grossWpm: number;
  netWpm: number;
  accuracy: number;
  totalTypedChars: number;
  correctChars: number;
  currentIncorrectChars: number;
  totalIncorrectAttempts: number;
  backspaceCorrections: number;
  completionPercentage: number;
  actualElapsedSeconds: number;
  errorDistribution: Record<string, number>;
  wpmTimeline: WpmSample[];
  endReason: 'timer' | 'completed';
}

export interface PersonalBests {
  best30sWpm: number | null;
  best30sDate: string | null;
  best60sWpm: number | null;
  best60sDate: string | null;
  best120sWpm: number | null;
  best120sDate: string | null;
  bestOverallWpm: number | null;
  bestOverallDate: string | null;
  bestOverallDuration: TestDuration | null;
  highestAccuracy: number | null;
  highestAccuracyDate: string | null;
}

export interface RecordBreakthrough {
  brokeOverallWpm: boolean;
  brokeDurationWpm: boolean;
  brokeAccuracy: boolean;
  previousOverallWpm: number | null;
  previousDurationWpm: number | null;
  previousAccuracy: number | null;
}

export interface AppSettings {
  theme: ThemeMode;
  defaultDuration: TestDuration;
  defaultCategory: PassageCategory | 'All';
  soundEffects: boolean;
  showLiveAnalytics: boolean;
}
