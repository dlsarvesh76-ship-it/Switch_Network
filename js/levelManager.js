/**
 * Level Progression & Unlocking Manager for Switch Network (Puzzle G0020).
 * Persists unlocked and completed levels via SaveManager when provided.
 */

import { LEVELS } from './levels.js';

export class LevelManager {
  /**
   * @param {import('./saveManager.js').SaveManager|null} [saveManager=null]
   */
  constructor(saveManager = null) {
    this.levels = LEVELS;
    this.saveManager = saveManager;
    this.currentLevelIndex = 0; // 0-based

    if (this.saveManager) {
      const data = this.saveManager.getData();
      this.unlockedIds = new Set(data.unlockedLevels);
      this.completedIds = new Set(data.completedLevels);
    } else {
      this.unlockedIds = new Set([1]);
      this.completedIds = new Set();
    }
  }

  getAllLevels() {
    return this.levels;
  }

  getCurrentLevel() {
    return this.levels[this.currentLevelIndex];
  }

  getLevelById(id) {
    return this.levels.find((lvl) => lvl.id === id) || null;
  }

  selectLevelById(id) {
    if (!this.isUnlocked(id)) return false;
    const idx = this.levels.findIndex((lvl) => lvl.id === id);
    if (idx === -1) return false;
    this.currentLevelIndex = idx;
    return true;
  }

  isUnlocked(id) {
    return this.unlockedIds.has(id);
  }

  isCompleted(id) {
    return this.completedIds.has(id);
  }

  syncToSave() {
    if (!this.saveManager) return;
    const data = this.saveManager.getData();
    data.unlockedLevels = Array.from(this.unlockedIds);
    data.completedLevels = Array.from(this.completedIds);
    this.saveManager.save();
  }

  /**
   * Mark current level completed and unlock the next level if one exists.
   * @returns {{ hasNextLevel: boolean, nextLevelId: number|null }}
   */
  completeCurrentLevel() {
    const current = this.getCurrentLevel();
    this.completedIds.add(current.id);

    const next = this.levels[this.currentLevelIndex + 1];
    if (next) {
      this.unlockedIds.add(next.id);
      this.syncToSave();
      return { hasNextLevel: true, nextLevelId: next.id };
    }

    this.syncToSave();
    return { hasNextLevel: false, nextLevelId: null };
  }

  advanceToNextLevel() {
    const next = this.levels[this.currentLevelIndex + 1];
    if (!next) return false;
    this.unlockedIds.add(next.id);
    this.syncToSave();
    this.currentLevelIndex += 1;
    return true;
  }

  resetProgress() {
    this.currentLevelIndex = 0;
    this.unlockedIds = new Set([1]);
    this.completedIds.clear();
    this.syncToSave();
  }
}
