/**
 * Hazard Scheduler & State Manager for Switch Network (Puzzle G0020).
 * Implements deterministic Warning -> Active -> Recovery cycles for timed danger zones and switch lockouts.
 */

export class HazardManager {
  /**
   * @param {import('./switches.js').SwitchManager} switchManager
   */
  constructor(switchManager) {
    this.switchManager = switchManager;
    /** @type {Array<Object>} */
    this.hazards = [];
    this.elapsed = 0;
    this.hazardEncounters = 0;
  }

  /**
   * Load hazard definitions for the current level.
   * @param {Array<Object>} hazardConfigs
   */
  load(hazardConfigs = []) {
    this.elapsed = 0;
    this.hazardEncounters = 0;
    this.hazards = hazardConfigs.map((cfg) => ({
      ...cfg,
      phase: 'safe', // 'safe' | 'warning' | 'active' | 'recovery'
      phaseProgress: 0,
      cycleTime: 0,
    }));
    this.applyToSwitches();
  }

  reset() {
    this.elapsed = 0;
    this.hazardEncounters = 0;
    for (const h of this.hazards) {
      h.phase = 'safe';
      h.phaseProgress = 0;
      h.cycleTime = 0;
    }
    this.applyToSwitches();
  }

  /**
   * Advance hazard timers and update switch lock/danger states.
   * @param {number} dt
   */
  update(dt) {
    if (this.hazards.length === 0) return;

    this.elapsed += dt;

    for (const h of this.hazards) {
      const t = this.elapsed % h.cycleDuration;
      h.cycleTime = t;

      if (t < h.warningAt) {
        h.phase = 'safe';
        h.phaseProgress = t / h.warningAt;
      } else if (t < h.activeAt) {
        h.phase = 'warning';
        h.phaseProgress = (t - h.warningAt) / (h.activeAt - h.warningAt);
      } else if (t < h.recoveryAt) {
        h.phase = 'active';
        h.phaseProgress = (t - h.activeAt) / (h.recoveryAt - h.activeAt);
      } else {
        h.phase = 'recovery';
        h.phaseProgress = (t - h.recoveryAt) / (h.cycleDuration - h.recoveryAt);
      }
    }

    this.applyToSwitches();
  }

  /**
   * Synchronize hazard phases onto individual SwitchNode states.
   */
  applyToSwitches() {
    const allSwitches = this.switchManager.getAll();
    for (const node of allSwitches) {
      node.locked = false;
      node.hazardState = 'safe';
    }

    for (const h of this.hazards) {
      if (!h.affectedNodes) continue;
      for (const id of h.affectedNodes) {
        const node = this.switchManager.get(id);
        if (!node) continue;

        if (h.type === 'switch_lock') {
          if (h.phase === 'warning' && node.hazardState === 'safe') {
            node.hazardState = 'warning';
          } else if (h.phase === 'active') {
            node.locked = true;
            node.hazardState = 'warning';
          }
        } else if (h.type === 'danger_zone') {
          if (h.phase === 'warning' && node.hazardState === 'safe') {
            node.hazardState = 'warning';
          } else if (h.phase === 'active') {
            node.hazardState = 'danger';
          }
        }
      }
    }
  }

  /**
   * Return summary for HUD hazard banner.
   * @returns {{ state: 'none'|'warning'|'active', message: string }}
   */
  getBannerStatus() {
    if (this.hazards.length === 0) {
      return { state: 'none', message: '' };
    }

    const active = this.hazards.filter((h) => h.phase === 'active');
    if (active.length > 0) {
      const labels = active.map((h) => h.label).join(' + ');
      return {
        state: 'active',
        message: `HAZARD ACTIVE: ${labels} — AVOID RED NODES / WAIT FOR RECOVERY`,
      };
    }

    const warning = this.hazards.filter((h) => h.phase === 'warning');
    if (warning.length > 0) {
      const labels = warning.map((h) => h.label).join(' + ');
      return {
        state: 'warning',
        message: `HAZARD WARNING: ${labels} ACTIVATING SOON`,
      };
    }

    return { state: 'none', message: '' };
  }

  getHazards() {
    return this.hazards;
  }
}
