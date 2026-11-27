export type RoutineTimeOfDay = 'morning' | 'evening';

export type RoutineCategory = 'morning' | 'evening' | 'both';

export type KidThemeColor = 'peach' | 'sky' | 'mint' | 'lavender' | 'berry' | 'sunshine';

export type KidCharacterGender = 'female' | 'male';

export interface RoutineCatalogItem {
  id: string;
  title: string;
  subtitle?: string;
  imageUrl: string;
  femaleImageUrl?: string;
  maleImageUrl?: string;
  category: RoutineCategory;
  encouragementPhrases: string[];
  isCustom?: boolean;
}

export interface KidProfile {
  id: string;
  name: string;
  avatarUrl: string;
  themeColor: KidThemeColor;
  gender?: KidCharacterGender;
  morningItemIds: string[];
  eveningItemIds: string[];
}

/**
 * Maps periodKey (e.g. "2026-10-12-morning" or "2026-10-12-evening")
 * to a map of kidId -> array of completed routine item IDs.
 */
export type CompletionState = Record<string, Record<string, string[]>>;

export interface FeedbackMessage {
  id: string;
  kidName: string;
  completedItemTitle: string;
  headline: string;
  subtext: string;
  nextItem?: RoutineCatalogItem;
  remainingCount: number;
}

export type TokenRarity = 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';

export interface CollectibleToken {
  id: string;
  name: string;
  category: string;
  icon: string;
  description: string;
  story: string;
  rarity: TokenRarity;
  requiredTasks: number;
}

export interface KidTokenStats {
  totalTasksCompleted: number;
  unlockedTokenIds: string[];
}
