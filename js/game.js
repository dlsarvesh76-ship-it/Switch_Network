/**
 * Main Game Engine & HTML5 Canvas Renderer for Switch Network (Puzzle G0020).
 * Vintage Parchment / Medieval Inventory Edition with SaveManager, Tutorial, Rewards & Badge Shop.
 */

import { SwitchManager } from './switches.js';
import { NetworkGraph } from './network.js';
import { PuzzleLogic } from './puzzleLogic.js';
import { HazardManager } from './hazards.js';
import {
  findSwitchAtPoint,
  checkHazardPointCollision,
  checkSwitchHazardCollision,
} from './collision.js';
import { LevelManager } from './levelManager.js';
import { ScoreManager } from './scoring.js';
import { PlayerController } from './player.js';
import { HudManager } from './hud.js';
import { InputHandler } from './input.js';
import { AudioFeedback } from './audio.js';
import { SaveManager } from './saveManager.js';
import { RewardManager } from './rewardManager.js';
import { AchievementManager } from './achievementManager.js';
import { BadgeShop } from './badgeShop.js';
import { LogoScreen } from './logoScreen.js';
import { TutorialManager } from './tutorialManager.js';
import { SwitchThemeManager } from './switchThemeManager.js';
import { renderSwitchNode, renderSwitchPreview } from './switchRenderer.js';
import { solveNetwork } from './solver.js';

export const GAME_STATES = {
  LOGO_SCREEN: 'LOGO_SCREEN',
  MAIN_MENU: 'MAIN_MENU',
  TUTORIAL: 'TUTORIAL',
  TUTORIAL_COMPLETE: 'TUTORIAL_COMPLETE',
  SETTINGS: 'SETTINGS',
  LEVEL_SELECT: 'LEVEL_SELECT',
  BADGE_SHOP: 'BADGE_SHOP',
  LEVEL_INSTRUCTIONS: 'LEVEL_INSTRUCTIONS',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  LEVEL_COMPLETE: 'LEVEL_COMPLETE',
  GAME_OVER: 'GAME_OVER',
  FINAL_VICTORY: 'FINAL_VICTORY',
};

const TUTORIAL_STEPS = [
  'Hover or use Arrow Keys to select any switch. Notice its linked connections.',
  'Left-click (or press ENTER / SPACE) to toggle the selected switch and all linked neighbors once.',
  'Check the outer target ring on each node (and TARGET CONFIG on the left) to see desired states.',
  'Synchronize all 5 switches to match the target configuration before time runs out!',
];

export class SwitchNetworkGame {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {Storage|null} [customStorage=null]
   */
  constructor(canvas, customStorage = null) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');

    this.saveManager = new SaveManager(customStorage);
    this.switchManager = new SwitchManager();
    this.networkGraph = new NetworkGraph();
    this.puzzleLogic = new PuzzleLogic(this.switchManager, this.networkGraph);
    this.hazardManager = new HazardManager(this.switchManager);
    this.levelManager = new LevelManager(this.saveManager);
    this.scoreManager = new ScoreManager(this.saveManager);
    this.rewardManager = new RewardManager(this.saveManager);
    this.achievementManager = new AchievementManager(this.saveManager);
    this.badgeShop = new BadgeShop(this.saveManager, this.achievementManager);
    this.switchThemeManager = new SwitchThemeManager(this.saveManager);
    this.pendingThemeId = this.switchThemeManager.getActiveThemeId();
    this.player = new PlayerController();
    this.hud = new HudManager();
    this.audio = new AudioFeedback();
    this.audio.enabled = this.saveManager.getData().settings.sfxEnabled;

    this.state = GAME_STATES.LOGO_SCREEN;
    this.returnStateAfterShop = GAME_STATES.MAIN_MENU;
    this.returnStateAfterSettings = GAME_STATES.LOGO_SCREEN;

    this.timeRemaining = 0;
    this.ambientTime = 0;
    this.particles = [];
    this.tutorialStep = 1;
    this.hazardTouched = false;
    this.levelAwarded = false;
    this.hintActive = false;

    this.rafId = null;
    this.lastTimestamp = 0;

    this.tutorialManager = new TutorialManager(this.saveManager, {
      onOpenTutorialScreen: () => this.setState(GAME_STATES.TUTORIAL),
      onOpenTutorialCompleteScreen: () => this.setState(GAME_STATES.TUTORIAL_COMPLETE),
      onFinishToDestination: (dest) => {
        if (dest === GAME_STATES.LEVEL_SELECT) {
          this.openLevelSelect();
        } else {
          this.setState(dest || GAME_STATES.MAIN_MENU);
        }
      },
    });

    this.logoScreen = new LogoScreen({
      onContinue: () => {
        if (this.state === GAME_STATES.LOGO_SCREEN) {
          this.setState(GAME_STATES.MAIN_MENU);
        }
      },
    });

    this.input = new InputHandler(this.canvas, {
      onPointerMove: (x, y) => this.handlePointerMove(x, y),
      onPointerClick: (x, y) => this.handlePointerClick(x, y),
      onNavigate: (dir) => this.handleNavigate(dir),
      onActivateSelected: () => this.handleActivateSelected(),
      onRestart: () => this.handleRestartShortcut(),
      onTogglePause: () => this.handlePauseShortcut(),
      onToggleMute: () => this.toggleSound(),
      onHint: () => this.showHint(),
    });

    this.bindUiButtons();
    this.syncSoundButtons();
    this.setState(GAME_STATES.LOGO_SCREEN);
  }

  bindUiButtons() {
    const on = (id, fn) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', fn);
    };

    // Main Menu
    on('btn-start-game', () => {
      if (!this.saveManager.isTutorialCompleted()) {
        this.tutorialManager.start({
          returnDestination: GAME_STATES.LEVEL_SELECT,
          autoAdvance: true,
        });
      } else {
        this.levelManager.selectLevelById(1);
        this.showLevelBriefing();
      }
    });
    on('btn-select-level', () => this.openLevelSelect());
    on('btn-main-shop', () => this.openBadgeShop(GAME_STATES.MAIN_MENU));
    on('btn-how-to-play', () => this.openHowToPlay(GAME_STATES.MAIN_MENU));
    on('btn-main-settings', () => this.openSettings(GAME_STATES.MAIN_MENU));

    // Settings
    on('btn-settings-sfx', () => this.toggleSound());
    on('btn-settings-tutorial', () => this.openHowToPlay(GAME_STATES.SETTINGS));
    on('btn-settings-reset', () => {
      this.saveManager.resetAll();
      this.levelManager = new LevelManager(this.saveManager);
      this.scoreManager = new ScoreManager(this.saveManager);
      this.pendingThemeId = this.switchThemeManager.getActiveThemeId();
      this.renderSwitchThemes();
      this.hud.showToast('SAVED PROGRESS RESET', 1600);
    });
    on('btn-theme-apply', () => {
      const res = this.switchThemeManager.applyTheme(this.pendingThemeId);
      if (res.ok) {
        this.renderSwitchThemes();
        this.hud.showToast('SWITCH THEME APPLIED', 1400);
      } else {
        this.hud.showToast(res.reason || 'THEME LOCKED', 1600);
      }
    });
    on('btn-theme-reset', () => {
      this.pendingThemeId = this.switchThemeManager.resetToDefault();
      this.renderSwitchThemes();
      this.hud.showToast('RESET TO ANTIQUE BRASS', 1400);
    });
    on('btn-settings-back', () => this.setState(this.returnStateAfterSettings));

    // Level Select
    on('btn-level-shop', () => this.openBadgeShop(GAME_STATES.LEVEL_SELECT));
    on('btn-level-howto', () => this.openHowToPlay(GAME_STATES.LEVEL_SELECT));
    on('btn-level-select-back', () => this.setState(GAME_STATES.MAIN_MENU));

    // Badge Shop
    on('btn-shop-back', () => {
      if (this.returnStateAfterShop === GAME_STATES.LEVEL_SELECT) {
        this.openLevelSelect();
      } else {
        this.setState(this.returnStateAfterShop);
      }
    });

    // Briefing
    on('btn-brief-start', () => this.startCurrentLevel());
    on('btn-brief-back', () => this.openLevelSelect());

    // HUD Buttons
    on('btn-hud-hint', () => this.showHint());
    on('btn-hint-close', () => this.clearHint());
    on('btn-hud-sound', () => this.toggleSound());
    on('btn-hud-pause', () => this.pauseGame());
    on('btn-hud-restart', () => this.restartCurrentLevel());
    on('btn-hud-menu', () => this.setState(GAME_STATES.MAIN_MENU));

    // Pause Screen
    on('btn-resume', () => this.resumeGame());
    on('btn-pause-restart', () => this.restartCurrentLevel());
    on('btn-pause-howto', () => this.openHowToPlay(GAME_STATES.PAUSED));
    on('btn-pause-levels', () => this.openLevelSelect());
    on('btn-pause-menu', () => this.setState(GAME_STATES.MAIN_MENU));

    // Level Complete
    on('btn-next-level', () => {
      if (this.levelManager.advanceToNextLevel()) {
        this.showLevelBriefing();
      } else {
        this.showFinalVictory();
      }
    });
    on('btn-complete-shop', () => this.openBadgeShop(GAME_STATES.LEVEL_COMPLETE));
    on('btn-complete-replay', () => this.restartCurrentLevel());
    on('btn-complete-levels', () => this.openLevelSelect());

    // Game Over
    on('btn-gameover-restart', () => this.restartCurrentLevel());
    on('btn-gameover-levels', () => this.openLevelSelect());
    on('btn-gameover-menu', () => this.setState(GAME_STATES.MAIN_MENU));

    // Final Victory
    on('btn-victory-shop', () => this.openBadgeShop(GAME_STATES.FINAL_VICTORY));
    on('btn-victory-play-again', () => {
      this.levelManager.selectLevelById(1);
      this.showLevelBriefing();
    });
    on('btn-victory-menu', () => this.setState(GAME_STATES.MAIN_MENU));
  }

  openHowToPlay(returnState = GAME_STATES.MAIN_MENU) {
    // Never reset progress, scores, or rewards when reopening How to Play
    this.tutorialManager.start({
      returnDestination: returnState,
      autoAdvance: false,
    });
  }

  openSettings(returnState = GAME_STATES.MAIN_MENU) {
    this.returnStateAfterSettings = returnState;
    this.pendingThemeId = this.switchThemeManager.getActiveThemeId();
    this.syncSoundButtons();
    this.renderSwitchThemes();
    this.setState(GAME_STATES.SETTINGS);
  }

  renderSwitchThemes() {
    const grid = document.getElementById('switch-theme-grid');
    const equippedLabel = document.getElementById('theme-equipped-label');
    const themes = this.switchThemeManager.getThemes();
    const activeId = this.switchThemeManager.getActiveThemeId();
    const activeTheme = themes.find((t) => t.id === activeId);

    if (equippedLabel && activeTheme) {
      equippedLabel.textContent = `EQUIPPED: ${activeTheme.name.toUpperCase()}`;
    }
    if (!grid) return;

    grid.innerHTML = '';
    for (const theme of themes) {
      const unlocked = this.switchThemeManager.isThemeUnlocked(theme.id);
      const equipped = theme.id === activeId;
      const selected = theme.id === this.pendingThemeId;

      const card = document.createElement('button');
      card.type = 'button';
      card.className = `switch-theme-card ${unlocked ? '' : 'locked'} ${equipped ? 'equipped' : ''} ${selected ? 'selected' : ''}`;
      card.disabled = !unlocked;
      card.title = theme.description;

      const preview = document.createElement('canvas');
      preview.width = 56;
      preview.height = 56;
      preview.className = 'switch-theme-preview';
      renderSwitchPreview(preview, theme.id, true);

      const nameEl = document.createElement('div');
      nameEl.className = 'switch-theme-name';
      nameEl.textContent = theme.name;

      const statusEl = document.createElement('div');
      statusEl.className = 'switch-theme-status';
      statusEl.textContent = equipped
        ? '✓ EQUIPPED'
        : unlocked
          ? selected ? '● SELECTED' : 'UNLOCKED'
          : `🔒 ${theme.unlockLabel}`;

      card.appendChild(preview);
      card.appendChild(nameEl);
      card.appendChild(statusEl);

      if (unlocked) {
        card.addEventListener('click', () => {
          this.pendingThemeId = theme.id;
          this.renderSwitchThemes();
        });
      }
      grid.appendChild(card);
    }
  }

  openBadgeShop(returnState = GAME_STATES.MAIN_MENU) {
    this.returnStateAfterShop = returnState;
    this.badgeShop.render((msg, ok) => {
      this.hud.showToast(msg, ok ? 1600 : 2000);
      if (ok) this.audio.playWin();
      else this.audio.playLocked();
    });
    this.setState(GAME_STATES.BADGE_SHOP);
  }

  toggleSound() {
    const enabled = this.audio.toggleMute();
    this.saveManager.getData().settings.sfxEnabled = enabled;
    this.saveManager.save();
    this.syncSoundButtons();
  }

  syncSoundButtons() {
    const enabled = this.audio.enabled;
    const hudBtn = document.getElementById('btn-hud-sound');
    const setBtn = document.getElementById('btn-settings-sfx');
    if (hudBtn) hudBtn.textContent = enabled ? 'SFX: ON' : 'SFX: OFF';
    if (setBtn) setBtn.textContent = enabled ? 'ON' : 'OFF';
  }

  setState(newState) {
    this.state = newState;
    this.hud.setScreen(newState);
  }

  openLevelSelect() {
    this.hud.renderLevelSelect(
      this.levelManager.getAllLevels(),
      this.levelManager,
      this.scoreManager,
      this.saveManager,
      (levelId) => {
        if (this.levelManager.selectLevelById(levelId)) {
          this.showLevelBriefing();
        }
      }
    );
    this.setState(GAME_STATES.LEVEL_SELECT);
  }

  showLevelBriefing() {
    const level = this.levelManager.getCurrentLevel();
    this.hud.populateBriefing(level);
    this.setState(GAME_STATES.LEVEL_INSTRUCTIONS);
  }

  startCurrentLevel() {
    const level = this.levelManager.getCurrentLevel();
    this.switchManager.load(level.switches);
    this.networkGraph.load(level.adjacency);
    this.puzzleLogic.configure(level.moveLimit);
    this.hazardManager.load(level.hazards);
    this.player.resetForLevel(this.switchManager.getAll());

    this.timeRemaining = level.timeLimit;
    this.particles = [];
    this.tutorialStep = 1;
    this.hazardTouched = false;
    this.levelAwarded = false;
    this.clearHint();

    this.setState(GAME_STATES.PLAYING);
    this.syncHud();
  }

  restartCurrentLevel() {
    this.startCurrentLevel();
    this.hud.showToast('LEVEL RESTARTED', 1200);
  }

  pauseGame() {
    if (this.state === GAME_STATES.PLAYING) {
      this.setState(GAME_STATES.PAUSED);
    }
  }

  resumeGame() {
    if (this.state === GAME_STATES.PAUSED) {
      this.setState(GAME_STATES.PLAYING);
    }
  }

  handlePauseShortcut() {
    if (this.state === GAME_STATES.PLAYING) {
      this.pauseGame();
    } else if (this.state === GAME_STATES.PAUSED) {
      this.resumeGame();
    }
  }

  handleRestartShortcut() {
    if (
      this.state === GAME_STATES.PLAYING ||
      this.state === GAME_STATES.PAUSED ||
      this.state === GAME_STATES.GAME_OVER
    ) {
      this.restartCurrentLevel();
    }
  }

  handlePointerMove(x, y) {
    this.player.pointerX = x;
    this.player.pointerY = y;
    if (this.state !== GAME_STATES.PLAYING) return;

    const switches = this.switchManager.getAll();
    const hit = findSwitchAtPoint(switches, x, y);
    this.player.setHovered(hit ? hit.id : null, switches);

    if (hit && this.levelManager.getCurrentLevel().hasTutorial && this.tutorialStep === 1) {
      this.tutorialStep = 2;
      this.syncHud();
    }
  }

  handlePointerClick(x, y) {
    if (this.state !== GAME_STATES.PLAYING) return;

    const switches = this.switchManager.getAll();
    const hit = findSwitchAtPoint(switches, x, y);

    if (!hit) {
      const dangerHit = checkHazardPointCollision(this.hazardManager.getHazards(), x, y);
      if (dangerHit) {
        this.triggerGameOver(`Hazard Collision: Triggered ${dangerHit.label} danger zone!`);
      }
      return;
    }

    this.player.setSelected(hit.id, switches);
    this.activateSwitch(hit.id);
  }

  handleNavigate(direction) {
    if (this.state !== GAME_STATES.PLAYING) return;
    const switches = this.switchManager.getAll();
    this.player.navigateDirection(direction, switches);

    if (this.levelManager.getCurrentLevel().hasTutorial && this.tutorialStep === 1) {
      this.tutorialStep = 2;
      this.syncHud();
    }
  }

  handleActivateSelected() {
    if (this.state === GAME_STATES.LOGO_SCREEN) {
      this.setState(GAME_STATES.MAIN_MENU);
      return;
    }
    if (this.state !== GAME_STATES.PLAYING) return;
    if (this.player.selectedSwitchId) {
      this.activateSwitch(this.player.selectedSwitchId);
    }
  }

  activateSwitch(switchId) {
    if (this.state !== GAME_STATES.PLAYING) return;

    const node = this.switchManager.get(switchId);
    if (!node) return;

    const hazardCollision = checkSwitchHazardCollision(node, this.hazardManager.getHazards());
    if (hazardCollision) {
      this.hazardTouched = true;
      this.spawnBurst(node.x, node.y, '#D96B55', 28);
      this.audio.playFail();
      this.triggerGameOver(
        `Hazard Collision: Activated Switch ${switchId} inside active ${hazardCollision.label}!`
      );
      return;
    }

    const result = this.puzzleLogic.activateSwitch(switchId);
    if (!result.ok) {
      if (result.reason === 'LOCKED') {
        this.audio.playLocked();
        this.hud.showToast(`SWITCH ${switchId} IS LOCKED`, 1400);
      } else if (result.reason === 'HAZARD_DANGER') {
        this.hazardTouched = true;
        this.audio.playFail();
        this.triggerGameOver(`Hazard Collision: Activated dangerous switch ${switchId}!`);
      }
      return;
    }

    this.audio.playToggle();
    for (const id of result.affected) {
      const affectedNode = this.switchManager.get(id);
      if (affectedNode) {
        this.spawnBurst(
          affectedNode.x,
          affectedNode.y,
          affectedNode.isOn ? '#71834B' : '#D96B55',
          12
        );
      }
    }

    if (this.levelManager.getCurrentLevel().hasTutorial && this.tutorialStep < 4) {
      this.tutorialStep = Math.min(4, this.tutorialStep + 1);
    }

    if (this.hintActive) {
      this.refreshHintIfActive();
    }

    this.syncHud();

    if (result.solved) {
      this.clearHint();
      this.handleLevelVictory();
    } else if (result.outOfMoves) {
      this.audio.playFail();
      this.triggerGameOver(
        `Move Limit Exceeded: Used all ${this.puzzleLogic.moveLimit} moves without matching target.`
      );
    }
  }

  handleLevelVictory() {
    if (this.levelAwarded) return;
    this.levelAwarded = true;

    const level = this.levelManager.getCurrentLevel();
    this.audio.playWin();

    for (const node of this.switchManager.getAll()) {
      this.spawnBurst(node.x, node.y, '#D6A91F', 18);
    }

    const timeUsed = Math.max(0, level.timeLimit - this.timeRemaining);
    const hasHazards = level.hazards.length > 0;
    const hazardAvoided = !this.hazardTouched;
    const isFirstCompletion = !this.levelManager.isCompleted(level.id);

    const breakdown = this.scoreManager.calculateAndRecord({
      levelId: level.id,
      movesUsed: this.puzzleLogic.movesUsed,
      moveLimit: level.moveLimit,
      timeRemaining: this.timeRemaining,
      timeLimit: level.timeLimit,
      hasHazards,
      hazardAvoided,
    });

    const reward = this.rewardManager.awardLevelCompletion({
      levelId: level.id,
      movesUsed: this.puzzleLogic.movesUsed,
      moveLimit: level.moveLimit,
      timeRemaining: this.timeRemaining,
      timeLimit: level.timeLimit,
      hasHazards,
      hazardAvoided,
      isFirstCompletion,
    });

    const { hasNextLevel } = this.levelManager.completeCurrentLevel();

    const newlyUnlockedBadges = this.achievementManager.evaluateOnLevelComplete({
      levelId: level.id,
      stars: reward.stars,
      timeRemaining: this.timeRemaining,
      timeLimit: level.timeLimit,
      hasHazards,
      hazardAvoided,
      completedLevelIds: Array.from(this.levelManager.completedIds),
    });

    this.syncHud();

    if (!hasNextLevel && level.id === this.levelManager.getAllLevels().length) {
      this.showFinalVictory();
    } else {
      this.hud.populateLevelComplete(
        level,
        breakdown,
        reward,
        newlyUnlockedBadges,
        timeUsed,
        this.puzzleLogic.movesUsed,
        hasNextLevel
      );
      this.setState(GAME_STATES.LEVEL_COMPLETE);
    }
  }

  showFinalVictory() {
    this.hud.populateFinalVictory(
      this.scoreManager.getTotalScore(),
      this.scoreManager.getRank(),
      this.saveManager.getCoins(),
      this.saveManager.getTotalStars()
    );
    this.setState(GAME_STATES.FINAL_VICTORY);
  }

  showHint() {
    if (this.state !== GAME_STATES.PLAYING) return;
    this.hintActive = true;
    this.refreshHintIfActive();
  }

  refreshHintIfActive() {
    if (!this.hintActive) return;
    const level = this.levelManager.getCurrentLevel();
    const switches = this.switchManager.getAll();
    const ids = switches.map((s) => s.id);
    const currentState = this.switchManager.getStateMap();
    const targetState = this.switchManager.getTargetMap();

    for (const node of switches) node.hinted = false;

    const solution = solveNetwork(ids, level.adjacency, currentState, targetState);
    if (!solution.solvable || solution.moves.length === 0) {
      this.hud.hideHintBanner();
      return;
    }

    const nextId = solution.moves[0];
    const nextNode = this.switchManager.get(nextId);
    if (nextNode) {
      nextNode.hinted = true;
      this.player.setSelected(nextId, switches);
    }

    this.hud.showHintBanner(
      `Level ${level.id} Answer: ${solution.moves.join(' → ')} (Next: ${nextId})`
    );
  }

  clearHint() {
    this.hintActive = false;
    for (const node of this.switchManager.getAll()) {
      node.hinted = false;
    }
    this.hud.hideHintBanner();
  }

  triggerGameOver(reason) {
    this.clearHint();
    this.audio.playFail();
    this.hud.populateGameOver(reason);
    this.setState(GAME_STATES.GAME_OVER);
  }

  syncHud() {
    const level = this.levelManager.getCurrentLevel();
    this.hud.updateGameplayHud({
      level,
      coins: this.saveManager.getCoins(),
      score: this.scoreManager.getTotalScore(),
      timeRemaining: this.timeRemaining,
      movesUsed: this.puzzleLogic.movesUsed,
      moveLimit: level.moveLimit,
      progress: this.puzzleLogic.getProgress(),
      switches: this.switchManager.getAll(),
      hazardBanner: this.hazardManager.getBannerStatus(),
    });

    const showTut = level.hasTutorial && this.state === GAME_STATES.PLAYING;
    this.hud.updateTutorial(
      showTut,
      this.tutorialStep,
      TUTORIAL_STEPS[this.tutorialStep - 1] || ''
    );
  }

  spawnBurst(x, y, color, count = 14) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 60 + Math.random() * 140;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.55 + Math.random() * 0.25,
        maxLife: 0.8,
        color,
        size: 2.5 + Math.random() * 3,
      });
    }
  }

  start() {
    this.lastTimestamp = performance.now();
    const tick = (now) => {
      const rawDt = (now - this.lastTimestamp) / 1000;
      this.lastTimestamp = now;
      const dt = Math.min(0.05, Math.max(0, rawDt));

      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  destroy() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.tutorialManager.clearTimers();
    this.input.destroy();
  }

  update(dt) {
    this.ambientTime += dt;

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    // Never tick gameplay timer or hazards during Tutorial or non-PLAYING states
    if (this.state !== GAME_STATES.PLAYING) return;

    this.timeRemaining = Math.max(0, this.timeRemaining - dt);
    this.switchManager.update(dt);
    this.networkGraph.update(dt);
    this.hazardManager.update(dt);
    this.syncHud();

    if (this.timeRemaining <= 0) {
      this.triggerGameOver('Time Expired: Countdown timer reached 00:00.');
    }
  }

  render() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    // On Opening Screen, render plain #2B1711 without grid, border, or 6-node backdrop
    if (this.state === GAME_STATES.LOGO_SCREEN) {
      ctx.fillStyle = '#2B1711';
      ctx.fillRect(0, 0, w, h);
      return;
    }

    // 1. Preserved Game Surface (#3A2118) & Dark Brown Vignette (#2B1711)
    const bgGrad = ctx.createRadialGradient(w * 0.55, h * 0.45, 50, w * 0.5, h * 0.5, 760);
    bgGrad.addColorStop(0, '#3A2118');
    bgGrad.addColorStop(1, '#2B1711');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. Subtle Parchment Drafting Grid
    this.renderGrid(ctx, w, h);

    if (
      this.state !== GAME_STATES.PLAYING &&
      this.state !== GAME_STATES.PAUSED &&
      this.state !== GAME_STATES.LEVEL_COMPLETE &&
      this.state !== GAME_STATES.GAME_OVER
    ) {
      this.renderAmbientBackdrop(ctx, w, h);
      return;
    }

    // 3. Hazard Zones
    this.renderHazards(ctx);

    // 4. Network Connection Lines & Golden Pulses
    this.renderConnections(ctx);

    // 5. Wooden/Stone Medallion Switch Nodes
    this.renderSwitches(ctx);

    // 6. Particles
    this.renderParticles(ctx);
  }

  renderGrid(ctx, w, h) {
    ctx.save();
    ctx.strokeStyle = '#4A2D20';
    ctx.lineWidth = 1;
    const step = 48;
    for (let x = 0; x <= w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y <= h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  renderAmbientBackdrop(ctx, w, h) {
    ctx.save();
    const cx = w * 0.5;
    const cy = h * 0.5;
    for (let i = 0; i < 6; i++) {
      const a1 = this.ambientTime * 0.22 + (i * Math.PI) / 3;
      const a2 = a1 + Math.PI / 3;
      const x1 = cx + Math.cos(a1) * 260;
      const y1 = cy + Math.sin(a1) * 180;
      const x2 = cx + Math.cos(a2) * 260;
      const y2 = cy + Math.sin(a2) * 180;

      ctx.strokeStyle = 'rgba(184, 141, 104, 0.28)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      ctx.fillStyle = i % 2 === 0 ? 'rgba(113, 131, 75, 0.45)' : 'rgba(214, 169, 31, 0.4)';
      ctx.beginPath();
      ctx.arc(x1, y1, 10, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  renderHazards(ctx) {
    const hazards = this.hazardManager.getHazards();
    for (const h of hazards) {
      if (h.type !== 'danger_zone') continue;
      if (h.phase === 'safe' || h.phase === 'recovery') continue;

      ctx.save();
      const isActive = h.phase === 'active';
      const pulse = 0.5 + 0.5 * Math.sin(this.ambientTime * (isActive ? 10 : 5));

      ctx.strokeStyle = isActive
        ? `rgba(217, 107, 85, ${0.7 + pulse * 0.3})`
        : `rgba(214, 169, 31, ${0.5 + pulse * 0.35})`;
      ctx.fillStyle = isActive
        ? `rgba(217, 107, 85, ${0.18 + pulse * 0.08})`
        : `rgba(214, 169, 31, ${0.1 + pulse * 0.05})`;
      ctx.lineWidth = isActive ? 3.5 : 2.5;
      if (!isActive) ctx.setLineDash([8, 6]);

      if (h.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = isActive ? '#F2E3C9' : '#D6A91F';
        ctx.font = '700 12px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText(
          isActive ? `⚠ ${h.label} ACTIVE` : `⚠ ${h.label} WARNING`,
          h.x,
          h.y - h.radius - 10
        );
      } else if (h.shape === 'rect') {
        ctx.beginPath();
        ctx.roundRect(h.x, h.y, h.width, h.height, 14);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = isActive ? '#F2E3C9' : '#D6A91F';
        ctx.font = '700 12px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText(
          isActive ? `⚠ ${h.label} ACTIVE` : `⚠ ${h.label} WARNING`,
          h.x + h.width / 2,
          h.y - 10
        );
      }

      ctx.restore();
    }
  }

  renderConnections(ctx) {
    const activeNodeId = this.player.hoveredSwitchId || this.player.selectedSwitchId;
    const highlightedNeighbors = activeNodeId
      ? new Set(this.networkGraph.getNeighbors(activeNodeId))
      : new Set();

    for (const edge of this.networkGraph.edges) {
      const a = this.switchManager.get(edge.from);
      const b = this.switchManager.get(edge.to);
      if (!a || !b) continue;

      const isHighlighted =
        activeNodeId &&
        ((edge.from === activeNodeId && highlightedNeighbors.has(edge.to)) ||
          (edge.to === activeNodeId && highlightedNeighbors.has(edge.from)));

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);

      if (isHighlighted) {
        ctx.strokeStyle = '#F2C94C';
        ctx.lineWidth = 4;
        ctx.shadowColor = '#F2C94C';
        ctx.shadowBlur = 10;
      } else {
        ctx.strokeStyle = '#8C7451';
        ctx.lineWidth = 2.6;
      }
      ctx.stroke();
      ctx.restore();
    }

    for (const pulse of this.networkGraph.pulses) {
      const a = this.switchManager.get(pulse.from);
      const b = this.switchManager.get(pulse.to);
      if (!a || !b) continue;

      const px = a.x + (b.x - a.x) * pulse.progress;
      const py = a.y + (b.y - a.y) * pulse.progress;

      ctx.save();
      ctx.fillStyle = '#F2E3C9';
      ctx.strokeStyle = '#D6A91F';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px, py, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  renderSwitches(ctx) {
    const switches = this.switchManager.getAll();
    const activeNodeId = this.player.hoveredSwitchId || this.player.selectedSwitchId;
    const linkedToActive = activeNodeId
      ? new Set(this.networkGraph.getNeighbors(activeNodeId))
      : new Set();
    const themeId = this.switchThemeManager.getActiveThemeId();

    for (const node of switches) {
      renderSwitchNode(ctx, node, themeId, this.ambientTime, linkedToActive.has(node.id));
    }
  }

  renderParticles(ctx) {
    for (const p of this.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}
