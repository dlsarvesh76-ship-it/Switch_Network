/**
 * HUD & UI Screen Controller for Switch Network (Puzzle G0020).
 * Updates DOM HUD elements, state comparison grids, tutorial instructions, rewards, and modal screens.
 */

export class HudManager {
  constructor() {
    this.stageContainer = document.getElementById('stage-container');
    this.hudBar = document.getElementById('hud-bar');
    this.statePanel = document.getElementById('state-panel');
    this.controlsFooter = document.getElementById('controls-footer');
    this.hazardBanner = document.getElementById('hazard-banner');
    this.hazardBannerText = document.getElementById('hazard-banner-text');
    this.hintBanner = document.getElementById('hint-banner');
    this.hintBannerText = document.getElementById('hint-banner-text');
    this.tutorialBanner = document.getElementById('tutorial-banner');
    this.tutorialStepBadge = document.getElementById('tutorial-step-badge');
    this.tutorialText = document.getElementById('tutorial-text');
    this.toastEl = document.getElementById('toast-message');

    // HUD Metrics
    this.levelLabel = document.getElementById('hud-level-label');
    this.difficultyBadge = document.getElementById('hud-difficulty-badge');
    this.coinsEl = document.getElementById('hud-coins');
    this.scoreEl = document.getElementById('hud-score');
    this.timerEl = document.getElementById('hud-timer');
    this.movesEl = document.getElementById('hud-moves');
    this.remainingMovesEl = document.getElementById('hud-remaining-moves');
    this.progressPctEl = document.getElementById('hud-progress-pct');
    this.progressFillEl = document.getElementById('hud-progress-fill');

    // Side State Grids
    this.targetGrid = document.getElementById('target-state-grid');
    this.currentGrid = document.getElementById('current-state-grid');

    // Overlay Screens
    this.screens = {
      LOGO_SCREEN: document.getElementById('screen-logo'),
      MAIN_MENU: document.getElementById('screen-main-menu'),
      TUTORIAL: document.getElementById('screen-tutorial'),
      TUTORIAL_COMPLETE: document.getElementById('screen-tutorial-complete'),
      SETTINGS: document.getElementById('screen-settings'),
      LEVEL_SELECT: document.getElementById('screen-level-select'),
      BADGE_SHOP: document.getElementById('screen-badge-shop'),
      LEVEL_INSTRUCTIONS: document.getElementById('screen-level-instructions'),
      PAUSED: document.getElementById('screen-pause'),
      LEVEL_COMPLETE: document.getElementById('screen-level-complete'),
      GAME_OVER: document.getElementById('screen-game-over'),
      FINAL_VICTORY: document.getElementById('screen-final-victory'),
    };

    this.toastTimer = null;
  }

  /**
   * Show the requested overlay screen or hide all overlays during active gameplay.
   * @param {string} state
   */
  setScreen(state) {
    for (const [key, el] of Object.entries(this.screens)) {
      if (!el) continue;
      el.classList.toggle('hidden', key !== state);
    }

    if (this.stageContainer) {
      this.stageContainer.classList.toggle('opening-screen-active', state === 'LOGO_SCREEN');
    }

    const inArena =
      state === 'PLAYING' ||
      state === 'PAUSED' ||
      state === 'LEVEL_COMPLETE' ||
      state === 'GAME_OVER';

    this.hudBar.classList.toggle('hidden', !inArena);
    this.statePanel.classList.toggle('hidden', !inArena);
    this.controlsFooter.classList.toggle('hidden', !inArena);

    if (!inArena) {
      this.hazardBanner.classList.add('hidden');
      if (this.hintBanner) this.hintBanner.classList.add('hidden');
      this.tutorialBanner.classList.add('hidden');
    }
  }

  /**
   * Update top HUD bar and side state grids.
   */
  updateGameplayHud({
    level,
    coins,
    score,
    timeRemaining,
    movesUsed,
    moveLimit,
    progress,
    switches,
    hazardBanner,
  }) {
    this.levelLabel.textContent = `LVL ${level.id} · ${level.name}`;
    this.difficultyBadge.textContent = level.difficulty;
    this.difficultyBadge.className = `badge ${level.badgeClass}`;

    if (this.coinsEl) this.coinsEl.textContent = String(coins ?? 0);
    this.scoreEl.textContent = score.toLocaleString();

    const secs = Math.max(0, Math.ceil(timeRemaining));
    const mm = String(Math.floor(secs / 60)).padStart(2, '0');
    const ss = String(secs % 60).padStart(2, '0');
    this.timerEl.textContent = `${mm}:${ss}`;
    this.timerEl.className = 'metric-value';
    if (secs <= 15) {
      this.timerEl.classList.add('red');
    } else if (secs <= 30) {
      this.timerEl.classList.add('amber');
    }

    this.movesEl.textContent = `${movesUsed} / ${moveLimit}`;
    const remaining = Math.max(0, moveLimit - movesUsed);
    this.remainingMovesEl.textContent = String(remaining);
    this.remainingMovesEl.className = 'metric-value';
    if (remaining <= 1) {
      this.remainingMovesEl.classList.add('red');
    } else if (remaining <= 3) {
      this.remainingMovesEl.classList.add('amber');
    } else {
      this.remainingMovesEl.classList.add('olive');
    }

    this.progressPctEl.textContent = `${progress.percent}%`;
    this.progressFillEl.style.width = `${progress.percent}%`;

    // Hazard banner
    if (hazardBanner && hazardBanner.state !== 'none') {
      this.hazardBanner.classList.remove('hidden');
      this.hazardBanner.classList.toggle('danger', hazardBanner.state === 'active');
      this.hazardBannerText.textContent = hazardBanner.message;
    } else {
      this.hazardBanner.classList.add('hidden');
    }

    this.renderStateGrids(switches);
  }

  renderStateGrids(switches) {
    this.targetGrid.innerHTML = '';
    this.currentGrid.innerHTML = '';

    for (const node of switches) {
      const tCell = document.createElement('div');
      tCell.className = `state-cell ${node.targetOn ? 'on' : 'off'}`;
      tCell.textContent = `${node.id}:${node.targetOn ? '1' : '0'}`;
      this.targetGrid.appendChild(tCell);

      const cCell = document.createElement('div');
      const matched = node.isMatched() ? 'matched' : '';
      cCell.className = `state-cell ${node.isOn ? 'on' : 'off'} ${matched}`;
      cCell.textContent = `${node.id}:${node.isOn ? '1' : '0'}`;
      this.currentGrid.appendChild(cCell);
    }
  }

  updateTutorial(visible, stepIndex = 1, text = '') {
    this.tutorialBanner.classList.toggle('hidden', !visible);
    if (visible) {
      this.tutorialStepBadge.textContent = `STEP ${stepIndex}/4`;
      this.tutorialText.textContent = text;
    }
  }

  showHintBanner(text) {
    if (!this.hintBanner || !this.hintBannerText) return;
    this.hintBannerText.textContent = text;
    this.hintBanner.classList.remove('hidden');
  }

  hideHintBanner() {
    if (!this.hintBanner) return;
    this.hintBanner.classList.add('hidden');
  }

  showToast(message, durationMs = 1800) {
    this.toastEl.textContent = message;
    this.toastEl.classList.remove('hidden');
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.toastEl.classList.add('hidden');
    }, durationMs);
  }

  renderLevelSelect(levels, levelManager, scoreManager, saveManager, onSelectLevel) {
    const grid = document.getElementById('level-grid');
    const totalEl = document.getElementById('select-total-score');
    const coinsEl = document.getElementById('select-total-coins');
    const starsEl = document.getElementById('select-total-stars');

    if (totalEl) totalEl.textContent = scoreManager.getTotalScore().toLocaleString();
    if (coinsEl) coinsEl.textContent = String(saveManager.getCoins());
    if (starsEl) starsEl.textContent = String(saveManager.getTotalStars());

    grid.innerHTML = '';

    for (const lvl of levels) {
      const unlocked = levelManager.isUnlocked(lvl.id);
      const completed = levelManager.isCompleted(lvl.id);
      const bestScore = scoreManager.getLevelScore(lvl.id);
      const stars = saveManager.getStars(lvl.id);
      const starDisplay = '★'.repeat(stars) + '☆'.repeat(3 - stars);

      const card = document.createElement('button');
      card.type = 'button';
      card.className = `level-card ${unlocked ? '' : 'locked'} ${completed ? 'completed' : ''}`;
      card.disabled = !unlocked;

      const statusText = completed
        ? `✓ COMPLETED · BEST ${bestScore}`
        : unlocked
          ? '● UNLOCKED · READY'
          : '🔒 LOCKED';
      const statusClass = completed ? 'status-done' : unlocked ? 'status-open' : 'status-lock';

      card.innerHTML = `
        <div class="level-card-top">
          <span class="level-card-num">SECTOR 0${lvl.id}</span>
          <span class="badge ${lvl.badgeClass}">${lvl.difficulty}</span>
        </div>
        <div class="level-card-name">${lvl.name}</div>
        <div class="level-card-stars">${unlocked ? starDisplay : '☆☆☆'}</div>
        <div class="level-card-meta">${lvl.switches.length} Switches · ${lvl.moveLimit} Moves · ${lvl.timeLimit}s</div>
        <div class="level-card-status ${statusClass}">${statusText}</div>
      `;

      if (unlocked) {
        card.addEventListener('click', () => onSelectLevel(lvl.id));
      }
      grid.appendChild(card);
    }
  }

  populateBriefing(level) {
    document.getElementById('brief-level-num').textContent = `LEVEL 0${level.id}`;
    const diff = document.getElementById('brief-difficulty');
    diff.textContent = level.difficulty;
    diff.className = `badge ${level.badgeClass}`;
    document.getElementById('brief-title').textContent = level.name;
    document.getElementById('brief-description').textContent = level.description;
    document.getElementById('brief-switches').textContent = String(level.switches.length);
    document.getElementById('brief-moves').textContent = String(level.moveLimit);
    document.getElementById('brief-time').textContent = `${level.timeLimit}s`;
    document.getElementById('brief-hazards').textContent =
      level.hazards.length > 0 ? `${level.hazards.length} ACTIVE` : 'NONE';
    document.getElementById('brief-tips').textContent = level.tips;
  }

  populateLevelComplete(level, breakdown, reward, newlyUnlockedBadges, timeUsed, movesUsed, hasNextLevel) {
    document.getElementById('complete-title').textContent = `LEVEL ${level.id} COMPLETE`;
    const starsEl = document.getElementById('complete-stars');
    if (starsEl) {
      starsEl.textContent = '★'.repeat(reward.stars) + '☆'.repeat(3 - reward.stars);
    }

    const coinsEarnedEl = document.getElementById('sc-coins-earned');
    const timeUsedEl = document.getElementById('sc-time-used');
    const movesUsedEl = document.getElementById('sc-moves-used');
    if (coinsEarnedEl) coinsEarnedEl.textContent = `+${reward.coinsEarned}`;
    if (timeUsedEl) timeUsedEl.textContent = `${Math.max(1, Math.round(timeUsed))}s`;
    if (movesUsedEl) movesUsedEl.textContent = String(movesUsed);

    const newBadgesEl = document.getElementById('complete-new-badges');
    if (newBadgesEl) {
      if (newlyUnlockedBadges && newlyUnlockedBadges.length > 0) {
        newBadgesEl.classList.remove('hidden');
        newBadgesEl.innerHTML = `<strong>NEW BADGE UNLOCKED:</strong> ${newlyUnlockedBadges
          .map((b) => `${b.icon} ${b.name}`)
          .join(' · ')} — Visit the Badge Shop!`;
      } else {
        newBadgesEl.classList.add('hidden');
      }
    }

    document.getElementById('sc-base').textContent = `+${breakdown.base}`;
    document.getElementById('sc-moves').textContent = `+${breakdown.moveBonus}`;
    document.getElementById('sc-time').textContent = `+${breakdown.timeBonus}`;
    document.getElementById('sc-hazard').textContent = `+${breakdown.hazardBonus}`;
    document.getElementById('sc-level-total').textContent = breakdown.levelTotal.toLocaleString();
    document.getElementById('sc-cumulative').textContent = breakdown.cumulativeTotal.toLocaleString();

    const nextBtn = document.getElementById('btn-next-level');
    nextBtn.classList.toggle('hidden', !hasNextLevel);
  }

  populateGameOver(reason) {
    document.getElementById('gameover-reason').textContent = reason;
  }

  populateFinalVictory(totalScore, rank, totalCoins, totalStars) {
    document.getElementById('victory-total-score').textContent = totalScore.toLocaleString();
    document.getElementById('victory-rank').textContent = rank;
    const coinsEl = document.getElementById('victory-total-coins');
    const starsEl = document.getElementById('victory-total-stars');
    if (coinsEl) coinsEl.textContent = String(totalCoins);
    if (starsEl) starsEl.textContent = `${totalStars} / 18`;
  }
}
