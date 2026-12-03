import { useCallback, useEffect, useState } from 'react';
import { Dashboard } from './components/Dashboard';
import { Navbar } from './components/Navbar';
import { PersonalBest } from './components/PersonalBest';
import { ProgressAnalytics } from './components/ProgressAnalytics';
import { Settings } from './components/Settings';
import { Sidebar } from './components/Sidebar';
import { TestHistory } from './components/TestHistory';
import { TypingTest } from './components/TypingTest';
import { PASSAGES, selectRandomPassage } from './data/passages';
import { evaluatePersonalBests } from './engine/typingEngine';
import {
  appendTestResult,
  clearTestHistory,
  DEFAULT_PERSONAL_BESTS,
  DEFAULT_SETTINGS,
  ensureCleanStorageInitialized,
  loadPersonalBests,
  loadSettings,
  loadTestHistory,
  resetAllApplicationData,
  savePersonalBests,
  saveSettings,
} from './services/localStorageService';
import {
  AppSection,
  AppSettings,
  Passage,
  PersonalBests,
  RecordBreakthrough,
  TestDuration,
  TestResult,
} from './types/typing';

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(() => {
    ensureCleanStorageInitialized();
    return loadSettings();
  });
  const [history, setHistory] = useState<TestResult[]>(() => loadTestHistory());
  const [personalBests, setPersonalBests] = useState<PersonalBests>(() =>
    loadPersonalBests()
  );

  const [activeSection, setActiveSection] = useState<AppSection>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  const [selectedDuration, setSelectedDuration] = useState<TestDuration>(
    () => loadSettings().defaultDuration
  );
  const [selectedPassage, setSelectedPassage] = useState<Passage>(() =>
    selectRandomPassage(PASSAGES, { category: loadSettings().defaultCategory })
  );

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  const handleUpdateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  }, []);

  const handleToggleTheme = useCallback(() => {
    handleUpdateSettings({
      theme: settings.theme === 'dark' ? 'light' : 'dark',
    });
  }, [handleUpdateSettings, settings.theme]);

  const handleTestCompleted = useCallback(
    (result: TestResult): RecordBreakthrough => {
      setHistory((prevHistory) => {
        const { history: updatedHistory } = appendTestResult(prevHistory, result);
        return updatedHistory;
      });

      const { updated, breakthrough } = evaluatePersonalBests(
        personalBests,
        result
      );
      setPersonalBests(updated);
      savePersonalBests(updated);
      return breakthrough;
    },
    [personalBests]
  );

  const handleClearHistory = useCallback(() => {
    clearTestHistory();
    setHistory([]);
  }, []);

  const handleResetAllData = useCallback(() => {
    resetAllApplicationData();
    setHistory([]);
    setPersonalBests({ ...DEFAULT_PERSONAL_BESTS });
    setSettings({ ...DEFAULT_SETTINGS });
    setSelectedDuration(DEFAULT_SETTINGS.defaultDuration);
    setSelectedPassage(selectRandomPassage(PASSAGES));
  }, []);

  const handleStartTest = useCallback(() => {
    setActiveSection('test');
    setMobileMenuOpen(false);
  }, []);

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] dark:bg-[#0B1120] text-[#1E293B] dark:text-[#F1F5F9]">
      <Sidebar
        activeSection={activeSection}
        onNavigate={setActiveSection}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar
          activeSection={activeSection}
          theme={settings.theme}
          onToggleTheme={handleToggleTheme}
          onStartQuickTest={handleStartTest}
          onNavigate={setActiveSection}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {activeSection === 'home' && (
            <Dashboard
              selectedDuration={selectedDuration}
              selectedPassage={selectedPassage}
              history={history}
              personalBests={personalBests}
              onChangeDuration={setSelectedDuration}
              onChangePassage={setSelectedPassage}
              onStartTest={handleStartTest}
              onNavigate={setActiveSection}
              onResetAllData={handleResetAllData}
            />
          )}

          {activeSection === 'test' && (
            <TypingTest
              selectedDuration={selectedDuration}
              selectedPassage={selectedPassage}
              showLiveAnalytics={settings.showLiveAnalytics}
              soundEffects={settings.soundEffects}
              onChangeDuration={setSelectedDuration}
              onChangePassage={setSelectedPassage}
              onTestCompleted={handleTestCompleted}
              onExitToDashboard={() => setActiveSection('home')}
              onViewHistory={() => setActiveSection('history')}
            />
          )}

          {activeSection === 'progress' && (
            <ProgressAnalytics
              history={history}
              onStartTest={handleStartTest}
            />
          )}

          {activeSection === 'history' && (
            <TestHistory
              history={history}
              onClearHistory={handleClearHistory}
              onStartTest={handleStartTest}
            />
          )}

          {activeSection === 'records' && (
            <PersonalBest
              personalBests={personalBests}
              onStartTest={handleStartTest}
            />
          )}

          {activeSection === 'settings' && (
            <Settings
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
              onResetAllData={handleResetAllData}
            />
          )}
        </main>
      </div>
    </div>
  );
}
