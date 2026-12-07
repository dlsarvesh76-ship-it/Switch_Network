/**
 * Switch Appearance Theme Manager for Switch Network (Puzzle G0020).
 * Manages 6 switch visual themes, unlock eligibility, and localStorage persistence.
 */

export const SWITCH_THEMES = [
  {
    id: 'antique_brass',
    name: 'Antique Brass',
    description: 'Classic cartoon antique brass toggle plate with side screws.',
    unlockRequiredLevels: 0,
    unlockLabel: 'DEFAULT',
  },
  {
    id: 'wooden',
    name: 'Wooden',
    description: 'Hand-carved oak medallion with warm timber grain.',
    unlockRequiredLevels: 1,
    unlockLabel: 'CLEAR 1 LEVEL',
  },
  {
    id: 'stone',
    name: 'Stone',
    description: 'Ancient carved granite plate with iron toggle lever.',
    unlockRequiredLevels: 2,
    unlockLabel: 'CLEAR 2 LEVELS',
  },
  {
    id: 'royal_gold',
    name: 'Royal Gold',
    description: 'Ornate gilded plate with burnished crown highlights.',
    unlockRequiredLevels: 3,
    unlockLabel: 'CLEAR 3 LEVELS',
  },
  {
    id: 'steampunk',
    name: 'Steampunk',
    description: 'Cogwheel gear-rimmed copper and brass mechanism.',
    unlockRequiredLevels: 4,
    unlockLabel: 'CLEAR 4 LEVELS',
  },
  {
    id: 'ceramic',
    name: 'Ceramic',
    description: 'Glazed vintage porcelain plate with cobalt trim.',
    unlockRequiredLevels: 5,
    unlockLabel: 'CLEAR 5 LEVELS',
  },
];

export class SwitchThemeManager {
  /**
   * @param {import('./saveManager.js').SaveManager} saveManager
   */
  constructor(saveManager) {
    this.saveManager = saveManager;
  }

  getThemes() {
    return SWITCH_THEMES;
  }

  getActiveThemeId() {
    const id = this.saveManager.getData().selectedSwitchTheme || 'antique_brass';
    return SWITCH_THEMES.some((t) => t.id === id) ? id : 'antique_brass';
  }

  isThemeUnlocked(themeId) {
    const theme = SWITCH_THEMES.find((t) => t.id === themeId);
    if (!theme) return false;
    if (theme.unlockRequiredLevels === 0) return true;
    const completedCount = this.saveManager.getData().completedLevels.length;
    return completedCount >= theme.unlockRequiredLevels;
  }

  applyTheme(themeId) {
    if (!this.isThemeUnlocked(themeId)) {
      return { ok: false, reason: 'Theme is still locked.' };
    }
    this.saveManager.getData().selectedSwitchTheme = themeId;
    this.saveManager.save();
    return { ok: true, themeId };
  }

  resetToDefault() {
    this.saveManager.getData().selectedSwitchTheme = 'antique_brass';
    this.saveManager.save();
    return 'antique_brass';
  }
}
