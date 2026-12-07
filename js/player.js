/**
 * Player Cursor & Keyboard Navigation State for Switch Network (Puzzle G0020).
 */

export class PlayerController {
  constructor() {
    this.selectedSwitchId = null;
    this.hoveredSwitchId = null;
    this.pointerX = -1000;
    this.pointerY = -1000;
  }

  /**
   * Initialize selection to the first switch in the level.
   * @param {import('./switches.js').SwitchNode[]} switches
   */
  resetForLevel(switches) {
    this.hoveredSwitchId = null;
    this.selectedSwitchId = switches.length > 0 ? switches[0].id : null;
    this.syncSelectionFlags(switches);
  }

  /**
   * Update `selected` and `hovered` flags on SwitchNodes.
   * @param {import('./switches.js').SwitchNode[]} switches
   */
  syncSelectionFlags(switches) {
    for (const node of switches) {
      node.selected = node.id === this.selectedSwitchId;
      node.hovered = node.id === this.hoveredSwitchId;
    }
  }

  setHovered(switchId, switches) {
    this.hoveredSwitchId = switchId;
    this.syncSelectionFlags(switches);
  }

  setSelected(switchId, switches) {
    this.selectedSwitchId = switchId;
    this.syncSelectionFlags(switches);
  }

  /**
   * Navigate to the closest switch in the given arrow direction.
   * @param {'up'|'down'|'left'|'right'} direction
   * @param {import('./switches.js').SwitchNode[]} switches
   * @returns {string|null} New selected switch ID
   */
  navigateDirection(direction, switches) {
    if (switches.length === 0) return null;
    const current = switches.find((s) => s.id === this.selectedSwitchId) || switches[0];

    const dirVec = {
      up: { x: 0, y: -1 },
      down: { x: 0, y: 1 },
      left: { x: -1, y: 0 },
      right: { x: 1, y: 0 },
    }[direction];

    let bestNode = null;
    let bestScore = Infinity;

    for (const candidate of switches) {
      if (candidate.id === current.id) continue;
      const dx = candidate.x - current.x;
      const dy = candidate.y - current.y;
      const dist = Math.hypot(dx, dy);
      if (dist === 0) continue;

      const dot = (dx / dist) * dirVec.x + (dy / dist) * dirVec.y;
      if (dot <= 0.2) continue; // Must be generally in that direction

      // Favor alignment and proximity
      const score = dist * (1.6 - dot);
      if (score < bestScore) {
        bestScore = score;
        bestNode = candidate;
      }
    }

    // Fallback: cycle linearly if no node lies strictly in that cone
    if (!bestNode) {
      const idx = switches.findIndex((s) => s.id === current.id);
      const step = direction === 'left' || direction === 'up' ? -1 : 1;
      const nextIdx = (idx + step + switches.length) % switches.length;
      bestNode = switches[nextIdx];
    }

    this.selectedSwitchId = bestNode.id;
    this.syncSelectionFlags(switches);
    return this.selectedSwitchId;
  }
}
