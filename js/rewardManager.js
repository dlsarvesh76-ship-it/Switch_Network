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

  /**
   * Award a one-time bonus when all levels in a stage are completed.
   *
   * @param {number} stageId
   * @param {string} stageName
   * @param {number[]} stageLevelIds
   * @param {number[]} completedLevelIds
   * @returns {{ awarded: boolean, stageId: number, stageName: string, bonusCoins: number }}
   */
  awardStageCompletion(stageId, stageName, stageLevelIds, completedLevelIds) {
    const data = this.saveManager.getData();
    if (!Array.isArray(data.claimedStageRewards)) {
      data.claimedStageRewards = [];
    }
    if (data.claimedStageRewards.includes(stageId)) {
      return { awarded: false, stageId, stageName, bonusCoins: 0 };
    }

    const allCleared = stageLevelIds.every((id) => completedLevelIds.includes(id));
    if (!allCleared) {
      return { awarded: false, stageId, stageName, bonusCoins: 0 };
    }

    const bonusCoins = 100 * stageId;
    data.claimedStageRewards.push(stageId);
    this.saveManager.addCoins(bonusCoins);

    return {
      awarded: true,
      stageId,
      stageName,
      bonusCoins,
    };
  }
}
