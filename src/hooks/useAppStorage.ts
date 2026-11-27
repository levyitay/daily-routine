import { useState, useEffect, useCallback, useRef } from 'react';
import {
  CompletionState,
  KidCharacterGender,
  KidProfile,
  RoutineCatalogItem,
  KidTokenStats,
  CollectibleToken,
} from '../types/routine';
import {
  INITIAL_KID_PROFILES,
  PREDEFINED_ROUTINE_ITEMS,
} from '../data/defaultRoutines';
import {
  COLLECTIBLE_TOKENS,
  TASKS_PER_TOKEN,
} from '../data/collectibleTokens';

const STORAGE_KEYS = {
  KIDS: 'daily_routine_kids_v1',
  CUSTOM_ITEMS: 'daily_routine_custom_items_v1',
  COMPLETIONS: 'daily_routine_completions_v1',
  ACTIVE_KID: 'daily_routine_active_kid_v1',
  SOUND_ENABLED: 'daily_routine_sound_v1',
  VOICE_ENABLED: 'daily_routine_voice_v1',
  KID_STATS: 'daily_routine_kid_stats_v1',
  PARENT_PIN: 'daily_routine_parent_pin_v1',
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function saveJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`Failed to save ${key} to localStorage:`, err);
  }
}

export function useAppStorage() {
  const [kids, setKids] = useState<KidProfile[]>(() => {
    const saved = loadJson<KidProfile[]>(STORAGE_KEYS.KIDS, INITIAL_KID_PROFILES);
    const list = saved.length > 0 ? saved : INITIAL_KID_PROFILES;
    return list.map((k) => {
      if (
        k.avatarUrl === '/images/routines/get_dressed.jpg' ||
        k.avatarUrl === '/images/routines/avatar_maya.svg'
      ) {
        return { ...k, avatarUrl: '/images/routines/get_dressed.jpg?v=2' };
      }
      if (
        k.avatarUrl === '/images/routines/brush_teeth.jpg' ||
        k.avatarUrl === '/images/routines/avatar_leo.svg'
      ) {
        return { ...k, avatarUrl: '/images/routines/good_morning.jpg?v=2' };
      }
      let morning = k.morningItemIds;
      let evening = k.eveningItemIds;
      if (!morning.includes('wash-hands')) {
        const idx = morning.indexOf('toilette');
        morning =
          idx !== -1
            ? [...morning.slice(0, idx + 1), 'wash-hands', ...morning.slice(idx + 1)]
            : ['wash-hands', ...morning];
      }
      if (!evening.includes('wash-hands')) {
        const idx = evening.indexOf('toilette');
        evening =
          idx !== -1
            ? [...evening.slice(0, idx + 1), 'wash-hands', ...evening.slice(idx + 1)]
            : ['wash-hands', ...evening];
      }
      const inferredGender: KidCharacterGender =
        k.gender ??
        (k.id === 'kid-maya' ||
        k.avatarUrl.includes('get_dressed') ||
        k.avatarUrl.includes('brush_hair')
          ? 'female'
          : 'male');
      return {
        ...k,
        gender: inferredGender,
        morningItemIds: morning,
        eveningItemIds: evening,
      };
    });
  });

  const [customItems, setCustomItems] = useState<RoutineCatalogItem[]>(() =>
    loadJson<RoutineCatalogItem[]>(STORAGE_KEYS.CUSTOM_ITEMS, [])
  );

  const [completions, setCompletions] = useState<CompletionState>(() =>
    loadJson<CompletionState>(STORAGE_KEYS.COMPLETIONS, {})
  );

  const [selectedKidId, setSelectedKidId] = useState<string>(() => {
    const savedId = loadJson<string>(STORAGE_KEYS.ACTIVE_KID, '');
    return savedId || INITIAL_KID_PROFILES[0].id;
  });

  const [soundEnabled, setSoundEnabled] = useState<boolean>(() =>
    loadJson<boolean>(STORAGE_KEYS.SOUND_ENABLED, true)
  );

  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(() =>
    loadJson<boolean>(STORAGE_KEYS.VOICE_ENABLED, true)
  );

  const [parentPin, setParentPinState] = useState<string | null>(() => {
    const saved = loadJson<string>(STORAGE_KEYS.PARENT_PIN, '');
    return /^\d{6}$/.test(saved) ? saved : null;
  });

  const setParentPin = useCallback((nextPin: string) => {
    const cleaned = nextPin.replace(/\D/g, '').slice(0, 6);
    if (cleaned.length === 6) {
      setParentPinState(cleaned);
      saveJson(STORAGE_KEYS.PARENT_PIN, cleaned);
    }
  }, []);

  const [kidStats, setKidStats] = useState<Record<string, KidTokenStats>>(() => {
    const saved = loadJson<Record<string, KidTokenStats>>(STORAGE_KEYS.KID_STATS, {});
    const initialCompletions = loadJson<CompletionState>(STORAGE_KEYS.COMPLETIONS, {});
    const result: Record<string, KidTokenStats> = { ...saved };

    for (const kid of INITIAL_KID_PROFILES) {
      if (!result[kid.id]) {
        let total = 0;
        for (const pKey of Object.keys(initialCompletions)) {
          total += (initialCompletions[pKey]?.[kid.id] ?? []).length;
        }
        const unlocked = COLLECTIBLE_TOKENS.filter((t) => total >= t.requiredTasks).map((t) => t.id);
        result[kid.id] = {
          totalTasksCompleted: total,
          unlockedTokenIds: unlocked,
        };
      }
    }
    return result;
  });

  const kidStatsRef = useRef(kidStats);
  useEffect(() => {
    kidStatsRef.current = kidStats;
    saveJson(STORAGE_KEYS.KID_STATS, kidStats);
  }, [kidStats]);

  useEffect(() => {
    saveJson(STORAGE_KEYS.KIDS, kids);
  }, [kids]);

  useEffect(() => {
    saveJson(STORAGE_KEYS.CUSTOM_ITEMS, customItems);
  }, [customItems]);

  useEffect(() => {
    // Keep only the last 10 period keys so localStorage stays lightweight forever
    const keys = Object.keys(completions);
    if (keys.length > 12) {
      const sorted = keys.sort().slice(-10);
      const pruned: CompletionState = {};
      for (const k of sorted) {
        pruned[k] = completions[k];
      }
      saveJson(STORAGE_KEYS.COMPLETIONS, pruned);
    } else {
      saveJson(STORAGE_KEYS.COMPLETIONS, completions);
    }
  }, [completions]);

  useEffect(() => {
    saveJson(STORAGE_KEYS.ACTIVE_KID, selectedKidId);
  }, [selectedKidId]);

  useEffect(() => {
    saveJson(STORAGE_KEYS.SOUND_ENABLED, soundEnabled);
  }, [soundEnabled]);

  useEffect(() => {
    saveJson(STORAGE_KEYS.VOICE_ENABLED, voiceEnabled);
  }, [voiceEnabled]);

  // Ensure selectedKidId is always valid
  const activeKid =
    kids.find((k) => k.id === selectedKidId) ?? kids[0] ?? INITIAL_KID_PROFILES[0];

  const allCatalogItems: RoutineCatalogItem[] = [
    ...PREDEFINED_ROUTINE_ITEMS,
    ...customItems,
  ];

  const getCompletedItemIds = useCallback(
    (periodKey: string, kidId: string): string[] => {
      return completions[periodKey]?.[kidId] ?? [];
    },
    [completions]
  );

  const setItemCompleted = useCallback(
    (
      periodKey: string,
      kidId: string,
      itemId: string,
      completed: boolean
    ): CollectibleToken | null => {
      let newlyUnlockedToken: CollectibleToken | null = null;

      // Check current completion state to see if it actually changed
      const periodRecord = completions[periodKey] ?? {};
      const currentList = periodRecord[kidId] ?? [];
      const wasCompleted = currentList.includes(itemId);

      if (wasCompleted === completed) {
        return null;
      }

      setCompletions((prev) => {
        const pRec = prev[periodKey] ?? {};
        const cList = pRec[kidId] ?? [];
        const nextList = completed
          ? Array.from(new Set([...cList, itemId]))
          : cList.filter((id) => id !== itemId);

        return {
          ...prev,
          [periodKey]: {
            ...pRec,
            [kidId]: nextList,
          },
        };
      });

      // Synchronously compute if this crosses any 15-task token threshold
      const currentStats = kidStatsRef.current[kidId] ?? {
        totalTasksCompleted: 0,
        unlockedTokenIds: [],
      };

      const nextCount = completed
        ? currentStats.totalTasksCompleted + 1
        : Math.max(0, currentStats.totalTasksCompleted - 1);

      const unlocked = [...currentStats.unlockedTokenIds];

      if (completed) {
        for (const token of COLLECTIBLE_TOKENS) {
          if (nextCount >= token.requiredTasks && !unlocked.includes(token.id)) {
            unlocked.push(token.id);
            if (!newlyUnlockedToken) {
              newlyUnlockedToken = token;
            }
          }
        }
      }

      setKidStats((prev) => ({
        ...prev,
        [kidId]: {
          totalTasksCompleted: nextCount,
          unlockedTokenIds: unlocked,
        },
      }));

      return newlyUnlockedToken;
    },
    [completions]
  );

  const resetKidPeriodProgress = useCallback(
    (periodKey: string, kidId: string) => {
      setCompletions((prev) => {
        const periodRecord = prev[periodKey] ?? {};
        return {
          ...prev,
          [periodKey]: {
            ...periodRecord,
            [kidId]: [],
          },
        };
      });
    },
    []
  );

  const addOrUpdateKid = useCallback((profile: KidProfile) => {
    setKids((prev) => {
      const exists = prev.some((k) => k.id === profile.id);
      if (exists) {
        return prev.map((k) => (k.id === profile.id ? profile : k));
      }
      return [...prev, profile];
    });
    setSelectedKidId(profile.id);
  }, []);

  const setKidGender = useCallback(
    (kidId: string, gender: KidCharacterGender) => {
      setKids((prev) =>
        prev.map((k) => (k.id === kidId ? { ...k, gender } : k))
      );
    },
    []
  );

  const deleteKid = useCallback((kidId: string) => {
    setKids((prev) => {
      if (prev.length <= 1) return prev; // Always keep at least 1 kid profile
      const filtered = prev.filter((k) => k.id !== kidId);
      return filtered;
    });
  }, []);

  const addCustomCatalogItem = useCallback((item: RoutineCatalogItem) => {
    setCustomItems((prev) => [...prev, { ...item, isCustom: true }]);
  }, []);

  const getKidTokenInfo = useCallback(
    (kidId: string) => {
      const stats = kidStats[kidId] ?? {
        totalTasksCompleted: 0,
        unlockedTokenIds: [],
      };
      const total = stats.totalTasksCompleted;
      const unlocked = COLLECTIBLE_TOKENS.filter(
        (t) => stats.unlockedTokenIds.includes(t.id) || total >= t.requiredTasks
      );
      const nextToken =
        COLLECTIBLE_TOKENS.find((t) => total < t.requiredTasks) ?? null;
      const tasksUntilNext = nextToken ? nextToken.requiredTasks - total : 0;
      const prevThreshold = nextToken
        ? nextToken.requiredTasks - TASKS_PER_TOKEN
        : COLLECTIBLE_TOKENS[COLLECTIBLE_TOKENS.length - 1].requiredTasks;
      const currentInBucket = nextToken
        ? Math.max(0, total - prevThreshold)
        : TASKS_PER_TOKEN;
      const progressPercent = nextToken
        ? Math.min(100, Math.round((currentInBucket / TASKS_PER_TOKEN) * 100))
        : 100;

      return {
        totalTasksCompleted: total,
        unlockedTokens: unlocked,
        unlockedCount: unlocked.length,
        totalTokensCount: COLLECTIBLE_TOKENS.length,
        nextToken,
        tasksUntilNext,
        progressPercent,
      };
    },
    [kidStats]
  );

  const adjustKidTaskCount = useCallback(
    (kidId: string, delta: number): CollectibleToken | null => {
      let unlockedNow: CollectibleToken | null = null;
      setKidStats((prev) => {
        const stats = prev[kidId] ?? {
          totalTasksCompleted: 0,
          unlockedTokenIds: [],
        };
        const nextTotal = Math.max(0, stats.totalTasksCompleted + delta);
        const unlocked = [...stats.unlockedTokenIds];
        for (const token of COLLECTIBLE_TOKENS) {
          if (nextTotal >= token.requiredTasks && !unlocked.includes(token.id)) {
            unlocked.push(token.id);
            if (!unlockedNow) unlockedNow = token;
          }
        }
        return {
          ...prev,
          [kidId]: {
            totalTasksCompleted: nextTotal,
            unlockedTokenIds: unlocked,
          },
        };
      });
      return unlockedNow;
    },
    []
  );

  const setKidStarCount = useCallback((kidId: string, count: number) => {
    const safeCount = Math.max(0, Math.floor(count));
    const unlocked = COLLECTIBLE_TOKENS.filter((t) => safeCount >= t.requiredTasks).map(
      (t) => t.id
    );
    setKidStats((prev) => ({
      ...prev,
      [kidId]: {
        totalTasksCompleted: safeCount,
        unlockedTokenIds: unlocked,
      },
    }));
  }, []);

  const toggleKidToken = useCallback((kidId: string, tokenId: string) => {
    setKidStats((prev) => {
      const stats = prev[kidId] ?? {
        totalTasksCompleted: 0,
        unlockedTokenIds: [],
      };
      const isUnlocked = stats.unlockedTokenIds.includes(tokenId);
      const nextUnlocked = isUnlocked
        ? stats.unlockedTokenIds.filter((id) => id !== tokenId)
        : [...stats.unlockedTokenIds, tokenId];

      return {
        ...prev,
        [kidId]: {
          ...stats,
          unlockedTokenIds: nextUnlocked,
        },
      };
    });
  }, []);

  const resetKidTokenStats = useCallback((kidId: string) => {
    setKidStats((prev) => ({
      ...prev,
      [kidId]: {
        totalTasksCompleted: 0,
        unlockedTokenIds: [],
      },
    }));
  }, []);

  return {
    kids,
    activeKid,
    selectedKidId,
    setSelectedKidId,
    allCatalogItems,
    customItems,
    getCompletedItemIds,
    setItemCompleted,
    resetKidPeriodProgress,
    addOrUpdateKid,
    setKidGender,
    deleteKid,
    addCustomCatalogItem,
    soundEnabled,
    setSoundEnabled,
    voiceEnabled,
    setVoiceEnabled,
    parentPin,
    setParentPin,
    kidStats,
    getKidTokenInfo,
    adjustKidTaskCount,
    setKidStarCount,
    toggleKidToken,
    resetKidTokenStats,
  };
}
