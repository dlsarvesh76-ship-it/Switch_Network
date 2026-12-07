/**
 * Persistent Save Manager using localStorage for Switch Network (Puzzle G0020).
 * Safely handles missing/corrupted data and provides in-memory fallback when localStorage is unavailable.
 */

const STORAGE_KEY = 'switch_network_g0020_save_v1';
const TUTORIAL_KEY = 'switchNetworkTutorialCompleted';

export function createDefaultSaveData() {
  return {
    tutorialCompleted: false,
    unlockedLevels: [1],
    completedLevels: [],
    bestScores: {},
    stars: {},
    coins: 0,
    purchasedBadges: [],
    unlockedAchievements: [],
    claimedStageRewards: [],
    selectedSwitchTheme: 'antique_brass',
    settings: {
      sfxEnabled: true,
    },
  };
}

export class SaveManager {
  constructor(storage = null) {
    this.storage = storage || (typeof window !== 'undefined' && window.localStorage ? window.localStorage : null);
    this.data = this.load();
  }

  load() {
    const defaults = createDefaultSaveData();
    if (!this.storage) return defaults;

    try {
      const raw = this.storage.getItem(STORAGE_KEY);
      const tutFlag = this.storage.getItem(TUTORIAL_KEY) === 'true';
      if (!raw) {
        defaults.tutorialCompleted = tutFlag;
        return defaults;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return defaults;

      return {
        tutorialCompleted: Boolean(parsed.tutorialCompleted) || tutFlag,
        unlockedLevels: Array.isArray(parsed.unlockedLevels) && parsed.unlockedLevels.length > 0
          ? Array.from(new Set([1, ...parsed.unlockedLevels.filter((n) => Number.isInteger(n) && n >= 1 && n <= 20)]))
          : [1],
        completedLevels: Array.isArray(parsed.completedLevels)
          ? Array.from(new Set(parsed.completedLevels.filter((n) => Number.isInteger(n) && n >= 1 && n <= 20)))
          : [],
        bestScores: parsed.bestScores && typeof parsed.bestScores === 'object' ? { ...parsed.bestScores } : {},
        stars: parsed.stars && typeof parsed.stars === 'object' ? { ...parsed.stars } : {},
        coins: typeof parsed.coins === 'number' && Number.isFinite(parsed.coins) && parsed.coins >= 0
          ? Math.floor(parsed.coins)
          : 0,
        purchasedBadges: Array.isArray(parsed.purchasedBadges)
          ? Array.from(new Set(parsed.purchasedBadges.filter((s) => typeof s === 'string')))
          : [],
        unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
          ? Array.from(new Set(parsed.unlockedAchievements.filter((s) => typeof s === 'string')))
          : [],
        claimedStageRewards: Array.isArray(parsed.claimedStageRewards)
          ? Array.from(new Set(parsed.claimedStageRewards.filter((n) => Number.isInteger(n) && n >= 1 && n <= 4)))
          : [],
        selectedSwitchTheme: typeof parsed.selectedSwitchTheme === 'string'
          ? parsed.selectedSwitchTheme
          : 'antique_brass',
        settings: {
          sfxEnabled: parsed.settings && typeof parsed.settings.sfxEnabled === 'boolean'
            ? parsed.settings.sfxEnabled
            : true,
        },
      };
    } catch {
      return defaults;
    }
  }

  save() {
    if (!this.storage) return;
    try {
      this.storage.setItem(STORAGE_KEY, JSON.stringify(this.data));
      this.storage.setItem(TUTORIAL_KEY, this.data.tutorialCompleted ? 'true' : 'false');
    } catch {
      // Ignore quota/storage errors gracefully
    }
  }

  getData() {
    return this.data;
  }

  isTutorialCompleted() {
    return this.data.tutorialCompleted;
  }

  setTutorialCompleted(val = true) {
    this.data.tutorialCompleted = Boolean(val);
    this.save();
  }

  getCoins() {
    return this.data.coins;
  }

  addCoins(amount) {
    const safeAmount = Math.max(0, Math.floor(amount));
    this.data.coins += safeAmount;
    this.save();
    return this.data.coins;
  }

  spendCoins(amount) {
    const cost = Math.max(0, Math.floor(amount));
    if (this.data.coins < cost) return false;
    this.data.coins -= cost;
    this.save();
    return true;
  }

  getStars(levelId) {
    return this.data.stars[levelId] || 0;
  }

  getTotalStars() {
    return Object.values(this.data.stars).reduce((acc, s) => acc + (Number(s) || 0), 0);
  }

  recordLevelStars(levelId, stars) {
    const prev = this.data.stars[levelId] || 0;
    if (stars > prev) {
      this.data.stars[levelId] = Math.min(3, Math.max(1, stars));
      this.save();
    }
    return this.data.stars[levelId] || 0;
  }

  resetAll() {
    this.data = createDefaultSaveData();
    this.save();
  }
}
