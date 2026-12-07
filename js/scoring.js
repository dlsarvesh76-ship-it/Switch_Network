/**
 * Scoring System for Switch Network (Puzzle G0020).
 * Computes level score breakdowns and persists best scores via SaveManager.
 */

export class ScoreManager {
  /**
   * @param {import('./saveManager.js').SaveManager|null} [saveManager=null]
   */
  constructor(saveManager = null) {
    this.saveManager = saveManager;
    /** @type {Map<number, number>} levelId -> best score for that level */
    this.levelScores = new Map();
    /** @type {Set<number>} */
    this.awardedCompletions = new Set();

    if (this.saveManager) {
      const savedScores = this.saveManager.getData().bestScores || {};
      for (const [k, v] of Object.entries(savedScores)) {
        const id = Number(k);
        const val = Number(v);
        if (Number.isInteger(id) && Number.isFinite(val) && val > 0) {
          this.levelScores.set(id, val);
          this.awardedCompletions.add(id);
        }
      }
    }
  }

  /**
   * Calculate score breakdown for a completed level.
   */
  calculateAndRecord({
    levelId,
    movesUsed,
    moveLimit,
    timeRemaining,
    hasHazards,
    hazardAvoided,
  }) {
    const base = 400 + levelId * 150;
    const unusedMoves = Math.max(0, moveLimit - movesUsed);
    const moveBonus = unusedMoves * 100;
    const timeBonus = Math.max(0, Math.round(timeRemaining)) * 10;
    const hazardBonus = hasHazards && hazardAvoided ? 250 + levelId * 50 : 0;

    const levelTotal = base + moveBonus + timeBonus + hazardBonus;

    const previousBest = this.levelScores.get(levelId) || 0;
    if (!this.awardedCompletions.has(levelId) || levelTotal > previousBest) {
      const best = Math.max(previousBest, levelTotal);
      this.levelScores.set(levelId, best);
      this.awardedCompletions.add(levelId);
      if (this.saveManager) {
        this.saveManager.getData().bestScores[levelId] = best;
        this.saveManager.save();
      }
    }

    return {
      base,
      moveBonus,
      timeBonus,
      hazardBonus,
      levelTotal,
      cumulativeTotal: this.getTotalScore(),
    };
  }

  getTotalScore() {
    let sum = 0;
    for (const val of this.levelScores.values()) {
      sum += val;
    }
    return sum;
  }

  getLevelScore(levelId) {
    return this.levelScores.get(levelId) || 0;
  }

  getRank() {
    const total = this.getTotalScore();
    if (total >= 42000) return 'S-CLASS';
    if (total >= 32000) return 'A-CLASS';
    if (total >= 22000) return 'B-CLASS';
    return 'C-CLASS';
  }

  resetAll() {
    this.levelScores.clear();
    this.awardedCompletions.clear();
    if (this.saveManager) {
      this.saveManager.getData().bestScores = {};
      this.saveManager.save();
    }
  }
}
