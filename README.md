# Kids Daily Routine

An interactive, kid-friendly morning and evening routine app with illustrated task cards, spoken voice encouragement, playful completion animations, collectible milestone tokens, and PIN-protected parent customization.

---

## Features

- **Automatic Morning & Evening Switching**:
  - **Morning Routine** (`00:00` – `11:59`) with a warm, sunny cream palette.
  - **Evening Routine** (`12:00` – `23:59`) with a calm twilight palette.
  - Automatically resets checkmarks at **12:00 PM (Midday)** and **12:00 AM (Midnight)** so each routine starts fresh.
- **Multi-Child Profiles & Gender-Matched Illustrations**:
  - Create a custom profile for each child with their name, photo (live camera or gallery), color theme, and preferred **Female Kid** or **Male Kid** routine illustrations across all 17 built-in tasks.
- **Playful Animations, Chimes & Voice Encouragement**:
  - **Non-Repeating Screen Celebrations**: Every completed task triggers a distinct full-screen animation (Rocket Blast-Off, Balloon Bouquet, Golden Star Shower, Comic Stamp Slam, Magic Rainbow, or Confetti Cannon) paired with a matching musical chime.
  - **Grand Finale Celebration**: Completing all tasks launches a multi-wave fireworks and trophy celebration.
  - **Spoken Praise (TTS)**: Encouraging voice feedback powered by the Web Speech API in browsers and a native `android.speech.tts.TextToSpeech` bridge on Android.
- **60 Collectible Milestone Tokens (Treasure Box)**:
  - Kids unlock a unique figurine or treasure every **15 completed tasks** (up to 900 tasks across *Common*, *Rare*, *Epic*, *Legendary*, and *Mythic* tiers), each with its own story that can be read aloud.
- **PIN-Protected Parent Edit Mode**:
  - First-time device setup lets parents choose a private 6-digit PIN (stored locally on the device only).
  - Customize morning and evening task lists per child, reorder steps, create custom photo tasks, adjust star/token counts, or update the Parent PIN anytime.
- **Immersive Fullscreen Android App**:
  - Packaged with Capacitor for Android with sticky immersive fullscreen mode, camera permissions, and automatic native TTS service lifecycle management.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 6, Tailwind CSS 4, Lucide Icons, `canvas-confetti`
- **Audio & Speech**: Web Audio API synthesizer + Web Speech API / Native Android `TextToSpeech` bridge
- **Testing**: Vitest
- **Mobile Wrapper**: Capacitor 7 (`@capacitor/android`)

---

## Getting Started (Web)

### Prerequisites
- Node.js 18+ and npm

### Install & Run
```bash
npm install
npm run dev
```

### Run Tests & Production Build
```bash
npm run test
npm run build
```

---

## Building the Android APK

### Prerequisites
- Android Studio / Android SDK (API 35)
- Java 17+

### Sync Web Assets & Assemble Debug APK
```bash
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
```

The generated APK will be output to:
```text
android/app/build/outputs/apk/debug/app-debug.apk
```

To install onto a connected Android device via ADB:
```bash
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
```

---

## Privacy & Data Storage

All child profiles, custom photos, routine progress, token stats, and the parent's 6-digit PIN are stored **100% locally on the device** (`localStorage`). No external servers, analytics, or API keys are used.
