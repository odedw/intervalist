# Intervalist - Product Requirements Document

## Overview

**Intervalist** is a web application for defining and running custom sequences of interval timers with zero friction. Users can create reusable timer sets composed of multiple intervals and run them back-to-back with clear visual feedback and audio cues.

### Key Characteristics

- **Static web app** - No backend, purely client-side
- **Local storage** - All user data persisted in browser localStorage
- **Mobile-first** - Optimized for mobile devices with touch-friendly interface
- **Simple interface** - Minimal, focused UI with no unnecessary complexity

---

## Core Concepts

### Set

A named collection of intervals that run sequentially. Each set contains:

| Property | Description |
|----------|-------------|
| Name | User-defined title for the set |
| Intervals | Ordered list of interval definitions |
| Rest Duration | Global rest time (in seconds) between each interval, optional (0 = no rest) |

### Interval

A single timed segment within a set:

| Property | Description |
|----------|-------------|
| Name | User-defined label (e.g., "Work", "Sprint", "Hold") |
| Duration | Time in seconds (minimum 10 seconds, maximum 59:59) |
| Repeat Count | Number of times this interval repeats (≥1) |

**Note:** When an interval has a repeat count > 1, all repetitions share the same name.

### Example Set

**Set Name:** "HIIT Workout"  
**Rest Between Intervals:** 5 seconds

| Interval Name | Duration | Repeat |
|---------------|----------|--------|
| Warm Up | 60s | 1 |
| Sprint | 30s | 8 |
| Cool Down | 90s | 1 |

This produces: 1 warm-up → 8 sprints (with 5s rest between each) → 1 cool-down

---

## User Flows

### 1. Home / Set Library

The main screen displays the user's saved sets.

**Actions:**
- View list of saved sets
- Tap a set to view its summary
- Create a new set
- Edit an existing set
- Delete a set

### 2. Create / Edit Set

A simple form-based editor for defining sets.

**Fields:**
- Set name (required)
- Rest between intervals (seconds, default 0)
- List of intervals, each with:
  - Interval name (required)
  - Duration (minutes:seconds picker, minimum 10 seconds)
  - Repeat count (number input, minimum 1)

**Actions:**
- Add interval to the list
- Remove interval from the list
- Reorder intervals (drag or move up/down buttons)
- Save set
- Cancel / discard changes

### 3. Set Summary (Pre-Run)

Displays set details before running.

**Shows:**
- Set name
- List of all intervals with durations
- Total number of intervals (accounting for repeats)

**Actions:**
- Tap "Start" to begin the set
- Go back to library
- Edit set

### 4. Countdown to Start

After tapping "Start", a brief countdown prepares the user.

**Display:**
- Large 3-2-1 countdown
- Audio beep on each count

### 5. Running a Set

The main timer execution screen.

**Display Elements:**

| Element | Description |
|---------|-------------|
| Interval Counter | "X of Y" format showing current interval number out of total |
| Circular Progress | Clock-style progress ring showing time elapsed in current interval |
| Interval Name | Displayed in the center of the progress circle |
| Time Remaining | Large, prominent countdown in MM:SS format below the circle |
| Control Bar | Playback controls at the bottom |

**Controls:**

| Button | Action |
|--------|--------|
| ✕ (Abort) | Stop the set and return to set summary |
| ⏮ (Previous) | If >3s elapsed: restart current interval. If ≤3s elapsed: go to previous interval |
| ⏯ (Play/Pause) | Toggle between running and paused states |
| ⏭ (Next) | Skip to the next interval immediately |

**Behavior:**
- Rest periods (if configured) run automatically between intervals
- During rest, display should indicate it's a rest period
- Timer continues even if paused, showing paused state clearly

### 6. Set Complete

Displayed when all intervals have finished.

**Shows:**
- Completion message
- Set name

**Actions:**
- Return to set library
- Run the set again

---

## Audio System

### Sound Cues

| Event | Sound |
|-------|-------|
| Interval Start | Short, unobtrusive beep |
| 3-Second Countdown | Beep on each of the last 3 seconds (3, 2, 1) - same tone for all |
| Set Complete | Distinct completion sound |
| Pre-run Countdown | Beep on 3, 2, 1 before set begins |

### Audio Controls

- Global mute/unmute toggle accessible from the running screen
- Volume preference saved in localStorage

---

## Screen & Device Behavior

### Wake Lock

- The app should request a screen wake lock when running a set
- Prevents the device screen from turning off during the workout
- Wake lock released when set completes or is aborted

### Background Execution (Nice-to-Have)

- Timer should continue running if the user switches apps or locks their phone
- Audio cues should still play in the background
- *Note: This is a nice-to-have feature, not critical for MVP*

---

## Data Model

### LocalStorage Schema

```json
{
  "sets": [
    {
      "id": "uuid-string",
      "name": "Set Name",
      "restBetweenIntervals": 5,
      "intervals": [
        {
          "id": "uuid-string",
          "name": "Interval Name",
          "durationSeconds": 30,
          "repeatCount": 1
        }
      ],
      "createdAt": "ISO-timestamp",
      "updatedAt": "ISO-timestamp"
    }
  ],
  "preferences": {
    "audioEnabled": true,
    "volume": 0.8
  }
}
```

---

## Technical Requirements

### Platform

- Static web application (HTML, CSS, JavaScript)
- No backend server required
- Hosted on any static file host (GitHub Pages, Netlify, Vercel, etc.)

### Browser Support

- Modern evergreen browsers (Chrome, Safari, Firefox, Edge)
- Primary target: Mobile Safari (iOS) and Chrome (Android)

### PWA Capabilities (Nice-to-Have)

- Service worker for offline support
- Web app manifest for "Add to Home Screen"
- Works without internet connection after initial load

### Responsive Design

- Mobile-first design approach
- Touch-friendly tap targets (minimum 44x44px)
- Works on tablet and desktop but optimized for phone screens

---

## UI/UX Guidelines

### Design Principles

1. **Clarity** - Large, readable text especially for countdown timer
2. **Focus** - Minimal distractions during timer execution
3. **Speed** - Quick access to start a saved set
4. **Forgiveness** - Easy to pause, go back, or abort

### Visual Style

- Clean, minimal interface
- High contrast for readability during workouts
- No unnecessary decorative elements

### Running Screen Layout (Reference)

```
┌─────────────────────────────┐
│  ✕           1 of 8      ≡  │  ← Header with abort, counter
│                             │
│      ┌─────────────┐        │
│     │   ○○○○○○○○   │        │  ← Circular progress ring
│     │             │        │
│     │  Interval   │        │  ← Interval name centered
│     │    Name     │        │
│     │             │        │
│      └─────────────┘        │
│                             │
│          0:29               │  ← Large countdown
│                             │
│                             │
│    ⏮      ⏯      ⏭        │  ← Control buttons
│                             │
└─────────────────────────────┘
```

---

## Constraints & Limitations

| Constraint | Value |
|------------|-------|
| Minimum interval duration | 10 seconds |
| Maximum interval duration | 59 minutes 59 seconds |
| Time unit granularity | Seconds (displayed as MM:SS) |

---

## Future Considerations

These features are explicitly out of scope for the initial version but may be added later:

- Set descriptions/notes
- Different visual styles per interval type
- Pre-built template sets
- Set duplication
- Set reordering in library
- Data export/import
- Sharing sets with others
- Total elapsed/remaining time display
- Preview of upcoming intervals
- Different sounds for different interval types
- Nested interval groups with different rest times
- Maximum set length limits

---

## Success Criteria

The app is successful when a user can:

1. Create a new set with multiple intervals in under 60 seconds
2. Start a saved set with 2 taps from the home screen
3. Clearly see the current interval and time remaining while exercising
4. Hear audio cues without looking at the screen
5. Control the timer (pause, skip, restart) during execution
6. Return to the app and find their sets preserved

---

## Appendix: Glossary

| Term | Definition |
|------|------------|
| Set | A complete workout/routine composed of multiple intervals |
| Interval | A single timed segment with a name and duration |
| Rest | Optional pause time between intervals |
| Repeat | Running the same interval multiple times in sequence |
