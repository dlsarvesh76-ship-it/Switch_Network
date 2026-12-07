/**
 * Core Puzzle Logic for Switch Network (Puzzle G0020).
 * Separates deterministic game rules from rendering and DOM.
 */

export class PuzzleLogic {
  /**
   * @param {import('./switches.js').SwitchManager} switchManager
   * @param {import('./network.js').NetworkGraph} networkGraph
   */
  constructor(switchManager, networkGraph) {
    this.switchManager = switchManager;
    this.networkGraph = networkGraph;
    this.movesUsed = 0;
    this.moveLimit = 10;
    this.moveHistory = [];
  }

  /**
   * Configure move limit and reset counters.
   * @param {number} moveLimit
   */
  configure(moveLimit) {
    this.moveLimit = moveLimit;
    this.movesUsed = 0;
    this.moveHistory = [];
  }

  /**
   * Attempt to activate a switch by ID.
   * Checks for locked state and dangerous hazard state before toggling.
   * Ensures every affected switch toggles at most once per move.
   *
   * @param {string} switchId
   * @returns {{
   *   ok: boolean,
   *   reason?: 'NOT_FOUND'|'LOCKED'|'HAZARD_DANGER',
   *   affected?: string[],
   *   solved?: boolean,
   *   outOfMoves?: boolean
   * }}
   */
  activateSwitch(switchId) {
    const targetNode = this.switchManager.get(switchId);
    if (!targetNode) {
      return { ok: false, reason: 'NOT_FOUND' };
    }

    if (targetNode.hazardState === 'danger') {
      return { ok: false, reason: 'HAZARD_DANGER', affected: [] };
    }

    if (targetNode.locked) {
      targetNode.shakeTimer = 0.35;
      return { ok: false, reason: 'LOCKED', affected: [] };
    }

    const affectedIds = this.networkGraph.getAffectedSwitches(switchId);
    const toggledOnce = new Set();

    for (const id of affectedIds) {
      if (toggledOnce.has(id)) continue;
      const node = this.switchManager.get(id);
      if (node) {
        node.toggle();
        toggledOnce.add(id);
      }
    }

    this.movesUsed += 1;
    this.moveHistory.push(switchId);
    this.networkGraph.spawnPulses(switchId);

    const solved = this.isSolved();
    const outOfMoves = !solved && this.movesUsed >= this.moveLimit;

    return {
      ok: true,
      affected: Array.from(toggledOnce),
      solved,
      outOfMoves,
    };
  }

  /**
   * Check whether every switch matches its target state.
   * @returns {boolean}
   */
  isSolved() {
    const all = this.switchManager.getAll();
    if (all.length === 0) return false;
    return all.every((node) => node.isMatched());
  }

  /**
   * Return count of matched switches and percentage (0..100).
   * @returns {{ matched: number, total: number, percent: number }}
   */
  getProgress() {
    const all = this.switchManager.getAll();
    const total = all.length;
    if (total === 0) return { matched: 0, total: 0, percent: 0 };
    const matched = all.filter((n) => n.isMatched()).length;
    return {
      matched,
      total,
      percent: Math.round((matched / total) * 100),
    };
  }

  /**
   * Remaining moves before limit is reached.
   * @returns {number}
   */
  getRemainingMoves() {
    return Math.max(0, this.moveLimit - this.movesUsed);
  }
}
