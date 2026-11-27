import confetti from 'canvas-confetti';

const VIBRANT_COLORS = [
  '#FFD166', // Sunny Gold
  '#06D6A0', // Fresh Mint Emerald
  '#118AB2', // Ocean Sky Blue
  '#EF476F', // Vibrant Pink Coral
  '#7209B7', // Royal Purple
  '#FF9F1C', // Warm Orange
];

const CELEBRATION_STYLES = [
  // 0. Golden Star Fountain
  (origin: { x: number; y: number }) => {
    confetti({
      particleCount: 32,
      spread: 65,
      startVelocity: 32,
      origin,
      colors: ['#FFD700', '#FFA500', '#FFE600', '#FFFFFF', '#F59E0B'],
      shapes: ['star'],
      scalar: 1.3,
      gravity: 0.8,
      ticks: 130,
    });
    confetti({
      particleCount: 20,
      spread: 45,
      startVelocity: 22,
      origin,
      colors: ['#FFFBEB', '#FEF3C7'],
      shapes: ['circle'],
      scalar: 0.75,
      ticks: 90,
    });
  },
  // 1. Rainbow Circle Pop
  (origin: { x: number; y: number }) => {
    confetti({
      particleCount: 40,
      spread: 80,
      startVelocity: 28,
      origin,
      colors: VIBRANT_COLORS,
      shapes: ['circle'],
      scalar: 1.1,
      ticks: 140,
    });
    window.setTimeout(() => {
      try {
        confetti({
          particleCount: 20,
          spread: 95,
          startVelocity: 18,
          origin,
          colors: ['#FF69B4', '#00FFFF', '#76FF03', '#FFD700'],
          shapes: ['circle'],
          scalar: 0.8,
          ticks: 110,
        });
      } catch {
        // Safe catch
      }
    }, 110);
  },
  // 2. Rocket Plumes (Twin Diagonals)
  (origin: { x: number; y: number }) => {
    confetti({
      particleCount: 26,
      angle: 65,
      spread: 45,
      startVelocity: 36,
      origin,
      colors: ['#06D6A0', '#118AB2', '#FFD166'],
      shapes: ['star', 'circle'],
      ticks: 130,
    });
    confetti({
      particleCount: 26,
      angle: 115,
      spread: 45,
      startVelocity: 36,
      origin,
      colors: ['#EF476F', '#7209B7', '#FF9F1C'],
      shapes: ['star', 'circle'],
      ticks: 130,
    });
  },
  // 3. Cosmic Magic Sparkles
  (origin: { x: number; y: number }) => {
    confetti({
      particleCount: 30,
      spread: 90,
      startVelocity: 24,
      origin,
      colors: ['#C084FC', '#E879F9', '#38BDF8', '#F472B6', '#FFFFFF'],
      shapes: ['star'],
      gravity: 0.65,
      scalar: 1.35,
      ticks: 160,
    });
    confetti({
      particleCount: 25,
      spread: 70,
      startVelocity: 20,
      origin,
      colors: ['#F3E8FF', '#FAE8FF', '#E0F2FE'],
      shapes: ['circle'],
      gravity: 0.7,
      scalar: 0.75,
      ticks: 140,
    });
  },
  // 4. Party Carnival Blast
  (origin: { x: number; y: number }) => {
    confetti({
      particleCount: 45,
      spread: 85,
      startVelocity: 30,
      origin,
      colors: VIBRANT_COLORS,
      shapes: ['square', 'circle'],
      scalar: 1.0,
      ticks: 140,
    });
    confetti({
      particleCount: 18,
      spread: 50,
      startVelocity: 34,
      origin,
      colors: ['#FFD700', '#FFF'],
      shapes: ['star'],
      scalar: 1.25,
      ticks: 120,
    });
  },
];

/**
 * Fires an energetic particle burst right from the tapped card's location,
 * randomly selecting among 5 exciting animation styles!
 */
export function triggerTaskCompletedCelebration(
  cardRect?: DOMRect | null
): void {
  try {
    const origin = cardRect
      ? {
          x: Math.max(0.1, Math.min(0.9, (cardRect.left + cardRect.width / 2) / window.innerWidth)),
          y: Math.max(0.1, Math.min(0.9, (cardRect.top + cardRect.height / 2) / window.innerHeight)),
        }
      : { x: 0.5, y: 0.7 };

    const randomStyle =
      CELEBRATION_STYLES[
        Math.floor(Math.random() * CELEBRATION_STYLES.length)
      ];
    randomStyle(origin);
  } catch {
    // Fail gracefully in test or headless environments
  }
}

/**
 * Launches an exciting multi-stage fireworks and confetti extravaganza
 * when a kid completes all tasks in their routine!
 */
export function triggerGrandFinaleCelebration(): () => void {
  let isCancelled = false;

  try {
    // 1. Initial Massive Center Explosion
    confetti({
      particleCount: 90,
      spread: 100,
      origin: { x: 0.5, y: 0.55 },
      colors: VIBRANT_COLORS,
      startVelocity: 42,
      ticks: 200,
    });

    confetti({
      particleCount: 50,
      spread: 80,
      origin: { x: 0.5, y: 0.5 },
      shapes: ['star'],
      colors: ['#FFD700', '#FF69B4', '#00FFFF', '#76FF03'],
      scalar: 1.35,
      startVelocity: 35,
      ticks: 180,
    });

    // 2. Staggered Left & Right Party Cannons
    const timers: number[] = [];

    timers.push(
      window.setTimeout(() => {
        if (isCancelled) return;
        confetti({
          particleCount: 65,
          angle: 60,
          spread: 55,
          origin: { x: 0.05, y: 0.75 },
          colors: ['#EF476F', '#FFD166', '#06D6A0'],
          startVelocity: 45,
          ticks: 200,
        });
      }, 260)
    );

    timers.push(
      window.setTimeout(() => {
        if (isCancelled) return;
        confetti({
          particleCount: 65,
          angle: 120,
          spread: 55,
          origin: { x: 0.95, y: 0.75 },
          colors: ['#118AB2', '#7209B7', '#FFD166'],
          startVelocity: 45,
          ticks: 200,
        });
      }, 480)
    );

    // 3. Golden Star Shower from top
    timers.push(
      window.setTimeout(() => {
        if (isCancelled) return;
        confetti({
          particleCount: 45,
          spread: 90,
          origin: { x: 0.5, y: 0.15 },
          shapes: ['star'],
          colors: ['#FFD700', '#FFE600', '#FF8C00', '#FFF'],
          gravity: 0.65,
          scalar: 1.3,
          startVelocity: 20,
          ticks: 240,
        });
      }, 750)
    );

    // 4. Double finale blast
    timers.push(
      window.setTimeout(() => {
        if (isCancelled) return;
        confetti({
          particleCount: 55,
          angle: 65,
          spread: 60,
          origin: { x: 0.15, y: 0.65 },
          colors: VIBRANT_COLORS,
          startVelocity: 38,
        });
        confetti({
          particleCount: 55,
          angle: 115,
          spread: 60,
          origin: { x: 0.85, y: 0.65 },
          colors: VIBRANT_COLORS,
          startVelocity: 38,
        });
      }, 1100)
    );

    return () => {
      isCancelled = true;
      timers.forEach((t) => window.clearTimeout(t));
    };
  } catch {
    return () => {};
  }
}

/**
 * Quick fun confetti blast when the child taps the trophy or the "More Confetti!" button
 */
export function triggerPartyPopperPop(origin = { x: 0.5, y: 0.5 }): void {
  try {
    confetti({
      particleCount: 60,
      spread: 75,
      origin,
      colors: VIBRANT_COLORS,
      startVelocity: 36,
      ticks: 160,
    });
    confetti({
      particleCount: 25,
      spread: 60,
      origin,
      shapes: ['star'],
      colors: ['#FFD700', '#FF4081', '#00E5FF'],
      scalar: 1.25,
      startVelocity: 32,
    });
  } catch {
    // Ignore
  }
}
