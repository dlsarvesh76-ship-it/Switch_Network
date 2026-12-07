/**
 * Reward Manager for Switch Network (Puzzle G0020).
 * Calculates earned stars (1-3) and in-game coins on level completion.
 */

export class RewardManager {
  /**
   * @param {import('./saveManager.js').SaveManager} saveManager
   */
  constructor(saveManager) {
    this.saveManager = saveManager;
  }

  /**
   * Compute stars (1-3) and coins earned for a completed level, and persist them.
   *
   * @param {Object} params
   * @param {number} params.levelId
   * @param {number} params.movesUsed
   * @param {number} params.moveLimit
   * @param {number} params.timeRemaining
   * @param {number} params.timeLimit
   * @param {boolean} params.hasHazards
   * @param {boolean} params.hazardAvoided
   * @returns {{ stars: number, coinsEarned: number, totalCoins: number }}
   */
  awardLevelCompletion({
    levelId,
    movesUsed,
    moveLimit,
    timeRemaining,
    timeLimit,
    hasHazards,
    hazardAvoided,
    isFirstCompletion = true,
  }) {
    const moveRatio = moveLimit > 0 ? movesUsed / moveLimit : 1;
    const timeRatio = timeLimit > 0 ? timeRemaining / timeLimit : 0;

    let stars = 1;
    if (moveRatio <= 0.8 && timeRatio >= 0.25) {
      stars = 2;
    }
    if (moveRatio <= 0.65 && timeRatio >= 0.4 && (!hasHazards || hazardAvoided)) {
      stars = 3;
    }

    const baseCoins = 25 + levelId * 15;
    const starCoins = stars * 15;
    const efficiencyCoins = Math.max(0, moveLimit - movesUsed) * 5;
    const coinsEarned = isFirstCompletion ? baseCoins + starCoins + efficiencyCoins : 0;

    this.saveManager.recordLevelStars(levelId, stars);
    const totalCoins = isFirstCompletion
      ? this.saveManager.addCoins(coinsEarned)
      : this.saveManager.getCoins();

    return {
      stars,
      coinsEarned,
      totalCoins,
      isReplay: !isFirstCompletion,
    };
  }
}
