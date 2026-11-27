<div align="center">

# ☀️🌙 Kids Daily Routine

**Turn everyday morning rushes and bedtime wind-downs into playful, self-guided adventures!**

An interactive routine board for kids featuring custom illustrated task cards, spoken voice praise, musical screen celebrations, a 60-item collectible Treasure Box, and PIN-protected parent controls.

<p>
  <img src="https://img.shields.io/badge/React_18-61DAFB?style=for-the-badge&logo=react&logoColor=0B132B" alt="React 18" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
  <img src="https://img.shields.io/badge/Capacitor_Android-119EFF?style=for-the-badge&logo=capacitor&logoColor=white" alt="Capacitor Android" />
  <img src="https://img.shields.io/badge/100%25_Offline_%26_Private-10B981?style=for-the-badge&logo=shield&logoColor=white" alt="100% Offline & Private" />
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-Apache_2.0-F59E0B?style=for-the-badge" alt="Apache 2.0 License" /></a>
</p>

[**✨ Screenshots**](#-screenshots) · [**🎨 Features**](#-highlights) · [**🏆 Treasure Box**](#-60-collectible-milestone-tokens) · [**🚀 Quick Start**](#-getting-started-web) · [**📱 Android APK**](#-building-the-android-apk) · [**🔒 Privacy**](#-privacy-first)

</div>

---

## ✨ Screenshots

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/morning-routine.jpg" alt="Morning Routine Board" width="100%" />
      <br />
      <b>☀️ Sunny Morning Routine</b><br />
      <sub>Warm cream palette, clear "Next" task badge, progress counter, and female kid illustrations</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/evening-routine.jpg" alt="Evening Routine Board" width="100%" />
      <br />
      <b>🌙 Cozy Evening Routine</b><br />
      <sub>Calming twilight palette, bedtime tasks, spoken encouragement banner, and male kid illustrations</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/treasure-box.jpg" alt="Treasure Box Collectibles" width="100%" />
      <br />
      <b>🎁 Collectible Treasure Box</b><br />
      <sub>60 unlockable figurines across 5 rarity tiers with read-aloud origin stories</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/celebration-finale.jpg" alt="Milestone Celebration" width="100%" />
      <br />
      <b>🎉 Milestone &amp; Finale Celebrations</b><br />
      <sub>Confetti bursts, synthesized musical fanfares, and surprise token unlocks</sub>
    </td>
  </tr>
</table>

---

## 🎨 Highlights

### 🌅 Automatic Day & Night Rhythm
| Mode | Active Window | Visual Atmosphere | Auto-Reset |
| :--- | :--- | :--- | :--- |
| **☀️ Morning Routine** | `00:00 – 11:59` | Warm, sunny cream & amber palette | Fresh checkmarks at **12:00 AM** |
| **🌙 Evening Routine** | `12:00 – 23:59` | Calm, cozy indigo twilight palette | Fresh checkmarks at **12:00 PM** |

### 👧👦 Multi-Child Profiles & Matched Illustrations
- **Personal Kid Profiles**: Add each child with their name, photo (live camera capture or photo library), and signature color accent.
- **34 Custom Illustrations**: Choose **Female Kid** or **Male Kid** artwork per child in Kid Settings—every one of the **17 built-in morning & bedtime tasks** automatically adapts!

### 🎆 6 Non-Repeating Screen Celebrations & Musical Chimes
Every completed task triggers a different full-screen animation paired with its own Web Audio API musical motif—never repeating back-to-back:
- 🚀 **Rocket Blast-Off** · 🎈 **Balloon Bouquet** · ⭐ **Golden Star Shower**
- 💥 **Comic Stamp Slam** · 🌈 **Magic Rainbow** · 🎊 **Confetti Cannon**
- 🏆 **Grand Finale**: Completing every card on the board launches multi-wave fireworks and a celebratory trophy modal!

### 🗣️ Friendly Spoken Praise (Web + Native Android TTS)
- Speaks warm encouragement by name after tasks and reads collectible token stories aloud.
- Uses the **Web Speech API** in browsers and a dedicated **native `android.speech.tts.TextToSpeech` bridge** on Android with automatic service rebinding.

### 🔐 PIN-Protected Parent Studio
- **Device-Local PIN**: First-time setup prompts parents to create a private 6-digit PIN (stored strictly on the device).
- **Full Customization**: Reorder tasks, toggle built-in steps, snap custom photo tasks, configure kid gender illustrations, adjust star/token counters, or update your PIN anytime.

---

## 🏆 60 Collectible Milestone Tokens

Kids earn **1 Star** per completed task and unlock a surprise figurine every **15 tasks** (up to **900 tasks** total!):

| Rarity Tier | Card Theme | Real In-App Treasures |
| :--- | :--- | :--- |
| 🟢 **Common** | Mint Emerald | 🚀 *Cosmic Rocket* (`15` tasks) — kickstarts every explorer's shelf |
| 🔵 **Rare** | Sky Sapphire | 🐲 *Fire Dragon Figurine*, 🤖 *Turbo Robo-Pet*, 🐼 *Kung-Fu Bamboo Panda* |
| 🟣 **Epic** | Royal Amethyst | 🦄 *Prancing Rainbow Unicorn*, 🦸 *Hero Lightning Cape*, 🦖 *Mini Roaring T-Rex* |
| 🟡 **Legendary** | Sunburst Gold | 👨‍🚀 *Moon Explorer Helmet*, 💎 *Pirate Treasure Chest*, 🧞 *Jolly Starlight Genie* |
| 🌈 **Mythic** | Cosmic Prism | 🌟 *Eternal Supernova Medallion* (`900` tasks) &amp; ultra-rare milestone crowns |

---

## 🛠️ Tech Stack

- **UI & State**: React 18 · TypeScript 5.6 · Tailwind CSS 4 · Vite 6 · Lucide Icons · `canvas-confetti`
- **Audio & Voice**: Custom Web Audio API polyphonic chime synthesizer + Web Speech API / Native Android `TextToSpeech`
- **Testing**: Vitest unit & asset integrity test suites
- **Mobile Packaging**: Capacitor 7 (`@capacitor/android`) with sticky immersive fullscreen mode

---

## 🚀 Getting Started (Web)

### Prerequisites
- **Node.js** `18+` and `npm`

### Install & Run Locally
```bash
# Install dependencies
npm install

# Start local dev server with hot reload
npm run dev
```

### Run Tests & Production Build
```bash
npm run test
npm run build
```

---

## 📱 Building the Android APK

> [!TIP]
> Requires **Android Studio / Android SDK (API 35)** and **Java 17+**.

```bash
# Build web assets & sync into Capacitor Android project
npm run build
npx cap sync android

# Assemble debug APK
cd android
./gradlew assembleDebug
```

The built APK will be located at:
```text
android/app/build/outputs/apk/debug/app-debug.apk
```

Install directly onto a connected Android tablet or phone via ADB:
```bash
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
```

---

## 🔒 Privacy First

> [!IMPORTANT]
> **Zero Cloud · Zero Tracking · Zero Accounts**
>
> All child names, profile photos, custom routine cards, milestone progress, and the parent's 6-digit PIN are stored **100% locally on your device** (`localStorage`). Nothing ever leaves your browser or tablet.

---

<div align="center">
  <sub>Licensed under the <a href="./LICENSE">Apache License 2.0</a> · Built with ❤️ for happier mornings and peaceful bedtimes.</sub>
</div>
