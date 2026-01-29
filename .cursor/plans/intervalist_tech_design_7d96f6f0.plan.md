---
name: Intervalist Tech Design
overview: A technical architecture recommendation for Intervalist, a mobile-first PWA interval timer app, covering framework selection, state management, styling, audio handling, and PWA setup.
todos:
  - id: setup-project
    content: Initialize Vite + React + TypeScript project with Tailwind CSS using bun
    status: completed
  - id: setup-testing
    content: Configure Vitest with React Testing Library and jsdom
    status: completed
  - id: setup-pwa
    content: Configure vite-plugin-pwa with manifest and service worker
    status: completed
  - id: define-types
    content: Create TypeScript interfaces for Set, Interval, Preferences with tests
    status: completed
  - id: setup-store
    content: Implement Zustand store with localStorage persistence and tests
    status: completed
  - id: build-components
    content: Build UI components (SetList, SetEditor, CircularProgress, ControlBar) with tests
    status: completed
  - id: implement-timer
    content: Implement timer logic with requestAnimationFrame and tests
    status: completed
  - id: implement-audio
    content: Set up Web Audio API service with preloaded sounds
    status: completed
  - id: implement-wakelock
    content: Add Screen Wake Lock API integration
    status: completed
  - id: setup-routing
    content: Configure React Router with all app routes
    status: completed
  - id: style-mobile
    content: Apply mobile-first responsive styling with Tailwind
    status: completed
  - id: setup-deployment
    content: Create GitHub Actions workflow for GitHub Pages deployment
    status: completed
isProject: false
---

# Intervalist Technical Design

## Executive Summary

Based on the PRD requirements (static web app, mobile-first, localStorage persistence, PWA capabilities, audio cues, wake lock), I recommend a **React + Vite** stack with **Tailwind CSS** and **Zustand** for state management. This provides the best balance of ecosystem maturity, developer experience, and performance for a timer application.

---

## Recommended Tech Stack

### Core Framework: React 19 + Vite

**Why React:**

- Mature ecosystem with extensive component libraries
- Large community support and documentation
- Excellent TypeScript integration
- Well-established patterns for timer/animation apps

**Why Vite:**

- Lightning-fast HMR (Hot Module Replacement)
- Native ES modules for faster dev server startup
- Built-in PWA plugin support
- Optimized production builds with tree-shaking

**Alternative Considered - Svelte:**
Svelte offers smaller bundle size (~~3KB vs ~45KB for React), but React's ecosystem and familiarity make it a safer choice. For a simple app, the bundle size difference is minimal (~~40KB) and won't significantly impact user experience.

### State Management: Zustand

**Why Zustand over Redux/Context:**

- Minimal boilerplate (feels like `useState`)
- Only 3.8KB minified
- No provider wrappers needed
- Excellent performance (only re-renders subscribed components)
- Built-in localStorage persistence middleware

```typescript
// Example store structure
interface TimerStore {
  sets: Set[];
  preferences: Preferences;
  currentSet: Set | null;
  timerState: 'idle' | 'countdown' | 'running' | 'paused' | 'rest' | 'complete';
  currentIntervalIndex: number;
  timeRemaining: number;
  // actions
  loadSets: () => void;
  saveSet: (set: Set) => void;
  startTimer: () => void;
  pauseTimer: () => void;
  // ...
}
```

### Styling: Tailwind CSS v4

**Why Tailwind:**

- Utility-first approach enables rapid UI development
- Mobile-first responsive design built-in (`sm:`, `md:`, `lg:` prefixes)
- Automatic purging removes unused CSS (tiny production bundle)
- Consistent design system out of the box
- Great for touch-friendly sizing (`p-4`, `min-h-[44px]`)

### PWA: vite-plugin-pwa

**Capabilities:**

- Auto-generated web manifest
- Service worker for offline support (Workbox under the hood)
- Cache strategies for assets
- Automatic update prompts

### TypeScript

Strongly recommended for:

- Type safety for the data model (Sets, Intervals)
- Better IDE support and autocomplete
- Catching errors at build time

---

## Architecture Overview

```mermaid
flowchart TB
    subgraph UI [UI Layer]
        Pages[Pages/Routes]
        Components[React Components]
    end
    
    subgraph State [State Layer]
        Zustand[Zustand Store]
        LocalStorage[(localStorage)]
    end
    
    subgraph Services [Services Layer]
        TimerService[Timer Service]
        AudioService[Audio Service]
        WakeLockService[Wake Lock Service]
    end
    
    Pages --> Components
    Components --> Zustand
    Zustand <--> LocalStorage
    Components --> TimerService
    TimerService --> AudioService
    TimerService --> WakeLockService
```



---

## Project Structure

```
intervalist/
├── .github/
│   └── workflows/
│       └── deploy.yml             # GitHub Pages deployment
├── src/
│   ├── components/
│   │   ├── ui/                    # Reusable UI components
│   │   │   ├── Button.tsx
│   │   │   ├── CircularProgress.tsx
│   │   │   └── DurationPicker.tsx
│   │   ├── SetList.tsx
│   │   ├── SetList.test.tsx       # Component tests colocated
│   │   ├── SetEditor.tsx
│   │   ├── SetSummary.tsx
│   │   ├── TimerScreen.tsx
│   │   └── ControlBar.tsx
│   ├── hooks/
│   │   ├── useTimer.ts            # Timer logic hook
│   │   ├── useTimer.test.ts       # Hook tests colocated
│   │   ├── useAudio.ts            # Audio playback hook
│   │   └── useWakeLock.ts         # Screen wake lock hook
│   ├── services/
│   │   ├── audio.ts               # Web Audio API wrapper
│   │   └── wakeLock.ts            # Wake Lock API wrapper
│   ├── store/
│   │   ├── index.ts               # Zustand store
│   │   └── index.test.ts          # Store tests
│   ├── types/
│   │   └── index.ts               # TypeScript interfaces
│   ├── utils/
│   │   ├── time.ts                # Time formatting utilities
│   │   └── time.test.ts           # Utility tests
│   ├── test/
│   │   └── setup.ts               # Test setup (jsdom, matchers)
│   ├── App.tsx
│   └── main.tsx
├── public/
│   └── sounds/                    # Audio files (beep, complete)
├── index.html
├── vite.config.ts
├── vitest.config.ts               # Vitest configuration
├── tsconfig.json
├── bun.lock                       # Bun lockfile
└── package.json
```

---

## Key Implementation Details

### 1. Timer Implementation

Use `requestAnimationFrame` + `performance.now()` for smooth, accurate timing:

```typescript
// hooks/useTimer.ts
const useTimer = () => {
  const frameRef = useRef<number>();
  const startTimeRef = useRef<number>(0);
  const remainingRef = useRef<number>(0);

  const tick = useCallback((timestamp: number) => {
    const elapsed = timestamp - startTimeRef.current;
    const remaining = Math.max(0, remainingRef.current - elapsed);
    
    setTimeRemaining(Math.ceil(remaining / 1000));
    
    if (remaining > 0) {
      frameRef.current = requestAnimationFrame(tick);
    } else {
      onIntervalComplete();
    }
  }, []);
  
  // ... start, pause, resume functions
};
```

**Why not setInterval:**

- `setInterval` drifts over time and can be blocked by main thread work
- `requestAnimationFrame` syncs with display refresh for smooth countdown
- `performance.now()` provides high-resolution timing

### 2. Audio System

Use Web Audio API for precise, low-latency audio cues:

```typescript
// services/audio.ts
class AudioService {
  private context: AudioContext;
  private buffers: Map<string, AudioBuffer> = new Map();

  async init() {
    this.context = new AudioContext();
    // Pre-load all sounds
    await this.loadSound('beep', '/sounds/beep.mp3');
    await this.loadSound('complete', '/sounds/complete.mp3');
  }

  play(soundName: string, when?: number) {
    const buffer = this.buffers.get(soundName);
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    source.connect(this.context.destination);
    source.start(when ?? this.context.currentTime);
  }

  // Schedule countdown beeps precisely
  scheduleCountdown(startTime: number) {
    this.play('beep', startTime);     // 3
    this.play('beep', startTime + 1); // 2
    this.play('beep', startTime + 2); // 1
  }
}
```

### 3. Wake Lock

```typescript
// services/wakeLock.ts
class WakeLockService {
  private wakeLock: WakeLockSentinel | null = null;

  async acquire() {
    if ('wakeLock' in navigator) {
      try {
        this.wakeLock = await navigator.wakeLock.request('screen');
      } catch (err) {
        console.log('Wake Lock not available:', err);
      }
    }
  }

  async release() {
    await this.wakeLock?.release();
    this.wakeLock = null;
  }
}
```

**Note:** Wake Lock API has 94%+ browser support including iOS Safari 18.4+.

### 4. Circular Progress Component

Use SVG for the progress ring:

```tsx
// components/ui/CircularProgress.tsx
const CircularProgress = ({ progress, children }) => {
  const radius = 120;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <svg viewBox="0 0 280 280" className="w-64 h-64">
      {/* Background circle */}
      <circle cx="140" cy="140" r={radius} 
        className="fill-none stroke-gray-200 stroke-[12]" />
      {/* Progress arc */}
      <circle cx="140" cy="140" r={radius}
        className="fill-none stroke-blue-500 stroke-[12]"
        strokeDasharray={circumference}
        strokeDashoffset={strokeDashoffset}
        strokeLinecap="round"
        transform="rotate(-90 140 140)" />
      {/* Center content */}
      <foreignObject x="40" y="60" width="200" height="160">
        {children}
      </foreignObject>
    </svg>
  );
};
```

### 5. LocalStorage Persistence

Zustand middleware for automatic persistence:

```typescript
// store/index.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useStore = create(
  persist(
    (set, get) => ({
      sets: [],
      preferences: { audioEnabled: true, volume: 0.8 },
      // ... actions
    }),
    {
      name: 'intervalist-storage',
      partialize: (state) => ({ 
        sets: state.sets, 
        preferences: state.preferences 
      }),
    }
  )
);
```

---

## Routing

Use **React Router v7** for client-side navigation:


| Route           | Component     | Description            |
| --------------- | ------------- | ---------------------- |
| `/`             | `SetList`     | Home / Set library     |
| `/set/new`      | `SetEditor`   | Create new set         |
| `/set/:id`      | `SetSummary`  | View set details       |
| `/set/:id/edit` | `SetEditor`   | Edit existing set      |
| `/run/:id`      | `TimerScreen` | Active timer execution |


---

## PWA Configuration

```typescript
// vite.config.ts
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Intervalist',
        short_name: 'Intervalist',
        description: 'Custom interval timer sequences',
        theme_color: '#3b82f6',
        background_color: '#ffffff',
        display: 'standalone',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,mp3}'],
      },
    }),
  ],
});
```

---

## Dependencies

All packages will be installed at their **latest stable versions** using `bun add`:

**Runtime dependencies:**

- `react` - UI framework
- `react-dom` - React DOM renderer
- `react-router-dom` - Client-side routing
- `zustand` - State management
- `uuid` - Unique ID generation

**Dev dependencies:**

- `@types/react` - React TypeScript types
- `@types/react-dom` - React DOM TypeScript types
- `@types/uuid` - UUID TypeScript types
- `@vitejs/plugin-react` - Vite React plugin
- `tailwindcss` - Utility-first CSS
- `typescript` - Type checking
- `vite` - Build tool
- `vite-plugin-pwa` - PWA support
- `vitest` - Test runner
- `@testing-library/react` - Component testing
- `@testing-library/jest-dom` - DOM matchers
- `jsdom` - DOM environment for tests

**Installation:**

```bash
bun add react react-dom react-router-dom zustand uuid
bun add -d @types/react @types/react-dom @types/uuid @vitejs/plugin-react tailwindcss typescript vite vite-plugin-pwa vitest @testing-library/react @testing-library/jest-dom jsdom
```

---

## Mobile Considerations

- **Touch targets:** Minimum 44x44px for all interactive elements (Tailwind: `min-h-11 min-w-11`)
- **Viewport:** Use `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`
- **Safe areas:** Account for notches with `env(safe-area-inset-*)`
- **Font scaling:** Use relative units (`rem`) for accessibility
- **Haptic feedback:** Consider `navigator.vibrate()` for button presses (Android only)

---

## Package Manager: Bun

Use **Bun** as the package manager for faster installs and script execution:

```bash
# Initialize project
bun create vite intervalist --template react-ts

# Install dependencies
bun install

# Run dev server
bun run dev

# Run tests
bun test

# Build for production
bun run build
```

**Why Bun:**

- Significantly faster package installation than npm/yarn
- Built-in test runner compatible with Jest/Vitest syntax
- Native TypeScript support
- Drop-in replacement for npm scripts

---

## Testing Strategy

Tests are built incrementally alongside features for continuous validation:

- **Unit tests:** Vitest for utility functions, hooks, and store logic
- **Component tests:** React Testing Library for UI components
- **Test-as-you-build:** Each feature includes corresponding tests before moving to the next

**Test files location:**

```
src/
├── utils/
│   ├── time.ts
│   └── time.test.ts          # Unit tests alongside source
├── hooks/
│   ├── useTimer.ts
│   └── useTimer.test.ts
├── store/
│   ├── index.ts
│   └── index.test.ts
├── components/
│   ├── SetList.tsx
│   └── SetList.test.tsx
└── __tests__/                 # Integration tests
    └── timer-flow.test.tsx
```

**Running tests:**

```bash
bun test              # Run all tests
bun test --watch      # Watch mode during development
bun test src/utils    # Run tests in specific directory
```

---

## Deployment: GitHub Pages

**Configuration for GitHub Pages:**

1. **Set base path in vite.config.ts:**

```typescript
export default defineConfig({
  base: '/intervalist/',  // Repository name
  plugins: [
    react(),
    VitePWA({
      // ... PWA config
    }),
  ],
});
```

1. **Create GitHub Actions workflow** (`.github/workflows/deploy.yml`):

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [main]

permissions:
  contents: read
  pages: write
  id-token: write

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: oven-sh/setup-bun@v2
      - run: bun install
      - run: bun test
      - run: bun run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist

  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - uses: actions/deploy-pages@v4
        id: deployment
```

1. **Enable GitHub Pages** in repository settings:
  - Go to Settings > Pages
  - Source: GitHub Actions

**URL:** `https://<username>.github.io/intervalist/`

---

## Summary

- **Framework:** React + Vite (latest versions)
- **Language:** TypeScript
- **Package Manager:** Bun
- **Styling:** Tailwind CSS (latest)
- **State:** Zustand with persist middleware
- **Routing:** React Router
- **PWA:** vite-plugin-pwa
- **Timer:** requestAnimationFrame + performance.now()
- **Audio:** Web Audio API
- **Wake Lock:** Screen Wake Lock API
- **Storage:** localStorage via Zustand
- **Testing:** Vitest + React Testing Library (built alongside features)
- **Deployment:** GitHub Pages via GitHub Actions


