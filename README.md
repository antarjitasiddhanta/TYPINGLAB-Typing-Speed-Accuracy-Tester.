# TYPINGLAB — Typing Speed & Accuracy Tester

> **Practice. Improve. Master Your Typing.**

**Live Deployment:** [https://typinglab-typing-speed-accuracy-tes-pied.vercel.app/](https://typinglab-typing-speed-accuracy-tes-pied.vercel.app/)

TYPINGLAB is a responsive, client-side typing speed, character accuracy, and performance analytics web application built with React, TypeScript, and Tailwind CSS. Every calculation, live metric, sound effect, and progress record runs locally in the browser with persistent `localStorage` storage—no backend, database, or external API required.

---

## Key Features

### Interactive Typing Engine
- **Three Timed Modes:** 30-second sprint, 60-second standard, and 120-second endurance tests.
- **First-Keystroke Activation:** The `performance.now()` countdown begins only when you type your first valid character and stops automatically on timer expiration or passage completion.
- **18 Curated Passages Across 8 Categories:** General English, Technology, Computer Science, Artificial Intelligence, Education, Science, Motivation, and Everyday Communication, with manual selection and non-repeating random selection.
- **Input Integrity Controls:** Character-by-character comparison, Backspace correction tracking, paste/drop blocking, duplicate key-hold prevention, and automatic passage scrolling.

### Real-Time Typing & Error Analytics
- **Live Analytics Panel:** Displays Live Net WPM, Gross WPM, two-decimal Accuracy, Elapsed Time, Remaining Time, Error Attempts, Correct Characters, Incorrect Characters, Completion Percentage, and a live WPM rhythm sparkline.
- **Error Distribution Chart:** Real-time horizontal bar breakdown of the most frequently mistyped target characters with counts and error percentages.
- **Post-Test Results Dashboard:** Detailed performance breakdown, session WPM progression curve, accuracy meter, coaching feedback combining speed and accuracy, and personal record breakthrough alerts.

### Fresh-Start Experience & Long-Term Tracking
- **Clean First-Time Onboarding:** New users start on an uncluttered dashboard focused on duration selection, passage browsing, and starting their first session—history and personal-record panels unlock automatically after the first completed test.
- **My Progress:** Real historical charts for WPM improvement over time, accuracy improvement over time, duration comparison (30s / 60s / 120s), and 10-day practice activity.
- **Test History:** Filterable by duration (`All`, `30s`, `60s`, `120s`) and sortable by newest, highest WPM, or highest accuracy, with confirmation-protected clearing.
- **Personal Best Records:** Automatically tracks best overall WPM, highest accuracy, and duration-specific records (30s, 60s, 120s) without overwriting higher records with lower scores.
- **Settings, Reset & Accessibility:** Light and Dark mode toggle, default duration and category preferences, optional locally synthesized Web Audio keystroke sounds, live analytics visibility toggle, one-click **Start Fresh** / full data reset, and responsive desktop/tablet/mobile layouts.

---

## Calculation Standards

TYPINGLAB separates calculation logic cleanly inside `src/engine/typingEngine.ts`:

- **Gross WPM** = `(Total Typed Characters / 5) / Elapsed Time in Minutes`
- **Net WPM** = `max(0, Gross WPM - (Total Incorrect Attempts / Elapsed Time in Minutes))`
- **Accuracy (%)** = `(Correct Characters / Total Typed Characters) * 100` (rounded to 2 decimal places, safely handling zero input)
- **Completion (%)** = `min(100, (Total Typed Characters / Passage Length) * 100)`

---

## LocalStorage Persistence

All user data stays private on the user's device under structured keys:

| Key | Purpose |
| :--- | :--- |
| `typinglab_test_history` | Completed test sessions and metrics |
| `typinglab_personal_bests` | Overall, accuracy, and duration-specific records |
| `typinglab_settings` | User preferences (duration, category, audio, analytics) |
| `typinglab_theme` | Active color theme (`light` or `dark`) |
| `typinglab_schema_version` | Ensures clean storage initialization for new visitors |

---

## Tech Stack

- **Frontend:** React 19, TypeScript
- **Styling:** Tailwind CSS v4, Lucide React icons
- **Build & Tooling:** Vite 8, `tsx`
- **Browser APIs:** `performance.now()`, `localStorage`, Web Audio API

---

## Project Structure

```text
├── index.html
├── metadata.json
├── package.json
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── App.tsx
    ├── index.css
    ├── main.tsx
    ├── components/
    │   ├── Dashboard.tsx
    │   ├── ErrorDistribution.tsx
    │   ├── LiveAnalytics.tsx
    │   ├── Logo.tsx
    │   ├── Navbar.tsx
    │   ├── PassageDisplay.tsx
    │   ├── PersonalBest.tsx
    │   ├── ProgressAnalytics.tsx
    │   ├── ProgressBar.tsx
    │   ├── ResultsDashboard.tsx
    │   ├── Settings.tsx
    │   ├── Sidebar.tsx
    │   ├── TestHistory.tsx
    │   ├── Timer.tsx
    │   ├── TypingInput.tsx
    │   └── TypingTest.tsx
    ├── data/
    │   └── passages.ts
    ├── engine/
    │   ├── typingEngine.ts
    │   └── typingEngine.test.ts
    ├── hooks/
    │   ├── useTypingTest.ts
    │   └── useTypingTimer.ts
    ├── services/
    │   ├── localStorageService.ts
    │   └── soundEngine.ts
    └── types/
        └── typing.ts
```

---

## Getting Started

### Prerequisites
- Node.js 18+ and npm

### Installation & Local Development

```bash
# 1. Clone the repository
git clone https://github.com/antarjitasiddhanta/TYPINGLAB-Typing-Speed-Accuracy-Tester.git
cd TYPINGLAB-Typing-Speed-Accuracy-Tester

# 2. Install dependencies
npm install

# 3. Start the development server (http://localhost:3000)
npm run dev
```

### Verification & Production Build

```bash
# Run TypeScript type checking
npm run lint

# Run typing calculation engine assertions
npx tsx src/engine/typingEngine.test.ts

# Create production bundle in dist/
npm run build
```

---

## Deployment

TYPINGLAB is deployed on Vercel as a static single-page application:

- **Live App:** [https://typinglab-typing-speed-accuracy-tes-pied.vercel.app/](https://typinglab-typing-speed-accuracy-tes-pied.vercel.app/)
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
