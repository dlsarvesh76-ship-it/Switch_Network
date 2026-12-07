/**
 * Collision Detection Module for Switch Network (Puzzle G0020).
 * Handles mouse/switch hit-testing and active hazard zone overlap checks.
 */

export function pointInCircle(px, py, cx, cy, r) {
  const dx = px - cx;
  const dy = py - cy;
  return dx * dx + dy * dy <= r * r;
}

export function pointInRect(px, py, rx, ry, rw, rh) {
  return px >= rx && px <= rx + rw && py >= ry && py <= ry + rh;
}

export function circleIntersectsCircle(x1, y1, r1, x2, y2, r2) {
  const dx = x1 - x2;
  const dy = y1 - y2;
  const sumR = r1 + r2;
  return dx * dx + dy * dy <= sumR * sumR;
}

/**
 * Find the switch node under logical canvas coordinates (x, y).
 * @param {import('./switches.js').SwitchNode[]} switches
 * @param {number} x
 * @param {number} y
 * @returns {import('./switches.js').SwitchNode|null}
 */
export function findSwitchAtPoint(switches, x, y) {
  for (let i = switches.length - 1; i >= 0; i--) {
    const node = switches[i];
    if (pointInCircle(x, y, node.x, node.y, node.radius + 10)) {
      return node;
    }
  }
  return null;
}

/**
 * Check if a point (x, y) collides with any active danger_zone hazard.
 * @param {Array<Object>} activeHazards
 * @param {number} x
 * @param {number} y
 * @returns {Object|null} The colliding hazard or null
 */
export function checkHazardPointCollision(activeHazards, x, y) {
  for (const h of activeHazards) {
    if (h.type !== 'danger_zone' || h.phase !== 'active') continue;
    if (h.shape === 'circle' && pointInCircle(x, y, h.x, h.y, h.radius)) {
      return h;
    }
    if (h.shape === 'rect' && pointInRect(x, y, h.x, h.y, h.width, h.height)) {
      return h;
    }
  }
  return null;
}

/**
 * Check if a switch node overlaps an active danger_zone hazard.
 * @param {import('./switches.js').SwitchNode} node
 * @param {Array<Object>} activeHazards
 * @returns {Object|null}
 */
export function checkSwitchHazardCollision(node, activeHazards) {
  for (const h of activeHazards) {
    if (h.type !== 'danger_zone' || h.phase !== 'active') continue;
    if (h.affectedNodes && h.affectedNodes.includes(node.id)) {
      return h;
    }
    if (h.shape === 'circle' && circleIntersectsCircle(node.x, node.y, node.radius, h.x, h.y, h.radius)) {
      return h;
    }
    if (h.shape === 'rect') {
      const closestX = Math.max(h.x, Math.min(node.x, h.x + h.width));
      const closestY = Math.max(h.y, Math.min(node.y, h.y + h.height));
      if (pointInCircle(closestX, closestY, node.x, node.y, node.radius)) {
        return h;
      }
    }
  }
  return null;
}
