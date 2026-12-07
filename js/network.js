/**
 * Graph-based Adjacency List Network Manager.
 * Ensures every switch in a move toggles at most once and animates signal pulses along links.
 */

export class NetworkGraph {
  constructor() {
    /** @type {Map<string, string[]>} */
    this.adjacency = new Map();
    /** @type {Array<{from: string, to: string}>} */
    this.edges = [];
    /** @type {Array<{from: string, to: string, progress: number, color: string}>} */
    this.pulses = [];
  }

  /**
   * Build graph from adjacency object: { A: ['A', 'B', 'C'], ... }
   * Automatically guarantees each switch's toggle list is deduplicated and includes itself.
   * @param {Record<string, string[]>} adjacencyConfig
   */
  load(adjacencyConfig) {
    this.adjacency.clear();
    this.edges = [];
    this.pulses = [];

    const seenEdges = new Set();

    for (const [sourceId, targets] of Object.entries(adjacencyConfig)) {
      const uniqueTargets = new Set([sourceId, ...targets]);
      this.adjacency.set(sourceId, Array.from(uniqueTargets));

      for (const targetId of uniqueTargets) {
        if (targetId === sourceId) continue;
        const pairKey = [sourceId, targetId].sort().join('::');
        if (!seenEdges.has(pairKey)) {
          seenEdges.add(pairKey);
          this.edges.push({ from: sourceId, to: targetId });
        }
      }
    }
  }

  /**
   * Get the deduplicated list of switch IDs affected when `switchId` is clicked.
   * @param {string} switchId
   * @returns {string[]}
   */
  getAffectedSwitches(switchId) {
    return this.adjacency.get(switchId) ?? [switchId];
  }

  /**
   * Get neighbor IDs (excluding self) for visual highlighting.
   * @param {string} switchId
   * @returns {string[]}
   */
  getNeighbors(switchId) {
    return this.getAffectedSwitches(switchId).filter((id) => id !== switchId);
  }

  /**
   * Spawn animated energy pulses from the clicked switch to all linked neighbors.
   * @param {string} sourceId
   */
  spawnPulses(sourceId) {
    const neighbors = this.getNeighbors(sourceId);
    for (const targetId of neighbors) {
      this.pulses.push({
        from: sourceId,
        to: targetId,
        progress: 0,
        color: '#00e5ff',
      });
    }
  }

  /**
   * Update active signal pulses.
   * @param {number} dt
   */
  update(dt) {
    for (let i = this.pulses.length - 1; i >= 0; i--) {
      this.pulses[i].progress += dt * 3.2;
      if (this.pulses[i].progress >= 1) {
        this.pulses.splice(i, 1);
      }
    }
  }

  clearPulses() {
    this.pulses = [];
  }
}
