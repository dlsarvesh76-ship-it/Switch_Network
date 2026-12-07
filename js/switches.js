/**
 * Switch entity and SwitchManager for Switch Network (Puzzle G0020).
 * Manages individual switch states (ON/OFF), lockouts, hazard states, and animations.
 */

export class SwitchNode {
  /**
   * @param {Object} config
   * @param {string} config.id - Unique switch ID (e.g., 'A', 'B', ...)
   * @param {number} config.x - Logical canvas X coordinate (0..1280)
   * @param {number} config.y - Logical canvas Y coordinate (0..720)
   * @param {boolean} config.initialState - Initial ON/OFF boolean state
   * @param {boolean} config.targetState - Target ON/OFF boolean state
   * @param {number} [config.radius=32] - Visual/hit radius in logical pixels
   */
  constructor({ id, x, y, initialState, targetState, radius = 32 }) {
    this.id = id;
    this.x = x;
    this.y = y;
    this.radius = radius;

    this.initialState = Boolean(initialState);
    this.isOn = Boolean(initialState);
    this.targetOn = Boolean(targetState);

    this.locked = false;
    this.hazardState = 'safe'; // 'safe' | 'warning' | 'danger'

    // Animation & interaction state
    this.hovered = false;
    this.selected = false;
    this.hinted = false;
    this.toggleAnim = 0; // 0..1 decays after toggle
    this.pulsePhase = Math.random() * Math.PI * 2;
    this.shakeTimer = 0;
  }

  /**
   * Flip ON/OFF state exactly once and trigger visual toggle animation.
   */
  toggle() {
    this.isOn = !this.isOn;
    this.toggleAnim = 1.0;
  }

  /**
   * Reset switch back to its initial level configuration.
   */
  reset() {
    this.isOn = this.initialState;
    this.locked = false;
    this.hazardState = 'safe';
    this.hinted = false;
    this.toggleAnim = 0;
    this.shakeTimer = 0;
  }

  /**
   * Whether current state matches target configuration.
   * @returns {boolean}
   */
  isMatched() {
    return this.isOn === this.targetOn;
  }

  /**
   * Advance smooth animations using delta time (seconds).
   * @param {number} dt
   */
  update(dt) {
    this.pulsePhase += dt * 3.0;
    if (this.toggleAnim > 0) {
      this.toggleAnim = Math.max(0, this.toggleAnim - dt * 2.8);
    }
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    }
  }
}

export class SwitchManager {
  constructor() {
    /** @type {Map<string, SwitchNode>} */
    this.switches = new Map();
    /** @type {string[]} */
    this.order = [];
  }

  /**
   * Load switches from level configuration.
   * @param {Array<Object>} switchConfigs
   */
  load(switchConfigs) {
    this.switches.clear();
    this.order = [];
    for (const cfg of switchConfigs) {
      const node = new SwitchNode(cfg);
      this.switches.set(node.id, node);
      this.order.push(node.id);
    }
  }

  /**
   * @param {string} id
   * @returns {SwitchNode|undefined}
   */
  get(id) {
    return this.switches.get(id);
  }

  /**
   * @returns {SwitchNode[]}
   */
  getAll() {
    return this.order.map((id) => this.switches.get(id));
  }

  /**
   * Return current boolean state map { A: true, B: false, ... }.
   * @returns {Record<string, boolean>}
   */
  getStateMap() {
    const map = {};
    for (const id of this.order) {
      map[id] = this.switches.get(id).isOn;
    }
    return map;
  }

  /**
   * Return target boolean state map.
   * @returns {Record<string, boolean>}
   */
  getTargetMap() {
    const map = {};
    for (const id of this.order) {
      map[id] = this.switches.get(id).targetOn;
    }
    return map;
  }

  resetAll() {
    for (const node of this.switches.values()) {
      node.reset();
    }
  }

  update(dt) {
    for (const node of this.switches.values()) {
      node.update(dt);
    }
  }
}
