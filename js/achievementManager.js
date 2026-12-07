/**
 * Achievement & Badge Eligibility Manager for Switch Network (Puzzle G0020).
 * Tracks which collectible badges the player has unlocked through gameplay achievements.
 */

export const BADGE_CATALOG = [
  {
    id: 'first_victory',
    name: 'First Victory',
    icon: '🏅',
    description: 'Synchronize Sector 1 (Switch Basics) for the first time.',
    price: 30,
  },
  {
    id: 'circuit_master',
    name: 'Circuit Master',
    icon: '⚙️',
    description: 'Complete Stage 2 (Level 10: Network Master).',
    price: 60,
  },
  {
    id: 'speed_solver',
    name: 'Speed Solver',
    icon: '⏳',
    description: 'Finish any sector with at least 60% of the timer remaining.',
    price: 75,
  },
  {
    id: 'perfect_network',
    name: 'Perfect Network',
    icon: '⭐',
    description: 'Earn a 3-Star rating on any sector.',
    price: 90,
  },
  {
    id: 'hazard_survivor',
    name: 'Hazard Survivor',
    icon: '🛡️',
    description: 'Clear a hazard sector (Level 11–20) with zero hazard collisions.',
    price: 110,
  },
  {
    id: 'puzzle_champion',
    name: 'Puzzle Champion',
    icon: '👑',
    description: 'Complete all twenty sectors of Switch Network.',
    price: 150,
  },
];

export class AchievementManager {
  /**
   * @param {import('./saveManager.js').SaveManager} saveManager
   */
  constructor(saveManager) {
    this.saveManager = saveManager;
  }

  getCatalog() {
    return BADGE_CATALOG;
  }

  isUnlocked(badgeId) {
    return this.saveManager.getData().unlockedAchievements.includes(badgeId);
  }

  isPurchased(badgeId) {
    return this.saveManager.getData().purchasedBadges.includes(badgeId);
  }

  /**
   * Evaluate achievements after a level completion and return newly unlocked badge objects.
   *
   * @param {Object} params
   * @returns {Array<Object>} Newly unlocked badges
   */
  evaluateOnLevelComplete({
    levelId,
    stars,
    timeRemaining,
    timeLimit,
    hasHazards,
    hazardAvoided,
    completedLevelIds,
  }) {
    const newlyUnlocked = [];
    const data = this.saveManager.getData();

    const tryUnlock = (id, condition) => {
      if (!condition) return;
      if (!data.unlockedAchievements.includes(id)) {
        data.unlockedAchievements.push(id);
        const badge = BADGE_CATALOG.find((b) => b.id === id);
        if (badge) newlyUnlocked.push(badge);
      }
    };

    tryUnlock('first_victory', levelId >= 1);
    tryUnlock('circuit_master', levelId >= 10 || completedLevelIds.includes(10));
    tryUnlock('speed_solver', timeLimit > 0 && timeRemaining / timeLimit >= 0.6);
    tryUnlock('perfect_network', stars >= 3);
    tryUnlock('hazard_survivor', hasHazards && hazardAvoided);
    tryUnlock(
      'puzzle_champion',
      Array.from({ length: 20 }, (_, i) => i + 1).every((id) => completedLevelIds.includes(id))
    );

    if (newlyUnlocked.length > 0) {
      this.saveManager.save();
    }

    return newlyUnlocked;
  }
}
