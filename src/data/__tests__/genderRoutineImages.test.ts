import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  getRoutineItemImage,
  PREDEFINED_ROUTINE_ITEMS,
} from '../defaultRoutines';

describe('Gender-specific routine task pictures', () => {
  it('provides distinct female and male illustrations for every predefined routine task and every file exists on disk', () => {
    const publicDir = path.resolve(__dirname, '../../../public');

    for (const item of PREDEFINED_ROUTINE_ITEMS) {
      expect(item.femaleImageUrl).toBeTruthy();
      expect(item.maleImageUrl).toBeTruthy();
      expect(item.femaleImageUrl).not.toBe(item.maleImageUrl);

      const femaleUrl = getRoutineItemImage(item, 'female');
      const maleUrl = getRoutineItemImage(item, 'male');

      expect(femaleUrl).toBe(item.femaleImageUrl);
      expect(maleUrl).toBe(item.maleImageUrl);

      const femaleCleanPath = femaleUrl.split('?')[0].replace(/^\//, '');
      const maleCleanPath = maleUrl.split('?')[0].replace(/^\//, '');

      expect(fs.existsSync(path.join(publicDir, femaleCleanPath))).toBe(true);
      expect(fs.existsSync(path.join(publicDir, maleCleanPath))).toBe(true);
    }
  });
});
