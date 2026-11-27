import { describe, expect, it } from 'vitest';
import { COLLECTIBLE_TOKENS, TASKS_PER_TOKEN } from '../collectibleTokens';

const ORIGINAL_20_IDS = [
  'cosmic-rocket',
  'fire-dragon',
  'turbo-bot',
  'rainbow-unicorn',
  'superhero-cape',
  'mini-trex',
  'starlight-wand',
  'moon-astronaut',
  'lightning-racer',
  'diamond-chest',
  'cuddly-panda',
  'alien-pal',
  'shadow-ninja',
  'gravity-hoverboard',
  'golden-phoenix',
  'wizard-hat',
  'space-citadel',
  'angelic-harp',
  'crystal-lion',
  'imperial-crown',
];

describe('COLLECTIBLE_TOKENS integrity and backward compatibility', () => {
  it('preserves all 20 original token IDs and milestone thresholds without resetting any', () => {
    expect(COLLECTIBLE_TOKENS.length).toBe(60);
    ORIGINAL_20_IDS.forEach((expectedId, idx) => {
      const token = COLLECTIBLE_TOKENS[idx];
      expect(token.id).toBe(expectedId);
      expect(token.requiredTasks).toBe((idx + 1) * TASKS_PER_TOKEN);
    });
  });

  it('has strictly unique IDs, names, icons, and 15-task increments across all 60 tokens', () => {
    const ids = new Set(COLLECTIBLE_TOKENS.map((t) => t.id));
    const names = new Set(COLLECTIBLE_TOKENS.map((t) => t.name));
    const icons = new Set(COLLECTIBLE_TOKENS.map((t) => t.icon));

    expect(ids.size).toBe(COLLECTIBLE_TOKENS.length);
    expect(names.size).toBe(COLLECTIBLE_TOKENS.length);
    expect(icons.size).toBe(COLLECTIBLE_TOKENS.length);

    COLLECTIBLE_TOKENS.forEach((token, idx) => {
      expect(token.requiredTasks).toBe((idx + 1) * TASKS_PER_TOKEN);
    });
  });
});
