/**
 * Automatic & Interactive Tutorial Manager for Switch Network (Puzzle G0020).
 * Guides first-time players through all 10 topics without consuming gameplay time or moves,
 * and allows returning players to review instructions anytime via "How to Play".
 */

import { TUTORIAL_TOPICS } from './tutorial.js';

export class TutorialManager {
  /**
   * @param {import('./saveManager.js').SaveManager} saveManager
   * @param {Object} callbacks
   * @param {Function} callbacks.onOpenTutorialScreen
   * @param {Function} callbacks.onOpenTutorialCompleteScreen
   * @param {Function} callbacks.onFinishToDestination
   */
  constructor(saveManager, callbacks) {
    this.saveManager = saveManager;
    this.callbacks = callbacks;

    this.currentIndex = 0;
    this.autoTimer = null;
    this.completeRedirectTimer = null;
    this.autoAdvanceEnabled = true;
    this.stepDelayMs = 4500;
    this.completeDelayMs = 3500;
    this.returnDestination = 'LEVEL_SELECT';
    this.highlightedEl = null;

    this.bindButtons();
  }

  bindButtons() {
    const on = (id, fn) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', fn);
    };

    on('btn-tut-prev', () => this.prevStep());
    on('btn-tut-next', () => this.nextStep());
    on('btn-tut-skip', () => this.skip());
    on('btn-tut-replay', () => this.replay());
    on('btn-tut-enter-levels', () => this.finishNow());
    on('btn-tut-complete-replay', () => this.replay());
  }

  start({ returnDestination = 'LEVEL_SELECT', autoAdvance = true } = {}) {
    this.clearTimers();
    this.returnDestination = returnDestination;
    this.autoAdvanceEnabled = autoAdvance;
    this.currentIndex = 0;

    this.callbacks.onOpenTutorialScreen?.();
    this.renderStep();
    this.scheduleAutoAdvance();
  }

  replay() {
    this.start({
      returnDestination: this.returnDestination,
      autoAdvance: true,
    });
  }

  nextStep() {
    this.clearTimers();
    if (this.currentIndex < TUTORIAL_TOPICS.length - 1) {
      this.currentIndex += 1;
      this.renderStep();
      this.scheduleAutoAdvance();
    } else {
      this.completeTutorial();
    }
  }

  prevStep() {
    this.clearTimers();
    if (this.currentIndex > 0) {
      this.currentIndex -= 1;
    }
    this.renderStep();
    this.scheduleAutoAdvance();
  }

  skip() {
    this.clearTimers();
    this.clearHighlight();
    this.saveManager.setTutorialCompleted(true);
    this.callbacks.onFinishToDestination?.(this.returnDestination);
  }

  completeTutorial() {
    this.clearTimers();
    this.clearHighlight();
    this.saveManager.setTutorialCompleted(true);
    this.callbacks.onOpenTutorialCompleteScreen?.();

    this.completeRedirectTimer = setTimeout(() => {
      this.finishNow();
    }, this.completeDelayMs);
  }

  finishNow() {
    this.clearTimers();
    this.clearHighlight();
    this.callbacks.onFinishToDestination?.(this.returnDestination);
  }

  scheduleAutoAdvance() {
    if (!this.autoAdvanceEnabled) return;
    this.autoTimer = setTimeout(() => {
      this.nextStep();
    }, this.stepDelayMs);
  }

  clearTimers() {
    if (this.autoTimer) {
      clearTimeout(this.autoTimer);
      this.autoTimer = null;
    }
    if (this.completeRedirectTimer) {
      clearTimeout(this.completeRedirectTimer);
      this.completeRedirectTimer = null;
    }
  }

  clearHighlight() {
    if (this.highlightedEl) {
      this.highlightedEl.classList.remove('tutorial-highlight');
      this.highlightedEl = null;
    }
  }

  renderStep() {
    const topic = TUTORIAL_TOPICS[this.currentIndex];
    if (!topic) return;

    const badgeEl = document.getElementById('tut-modal-step');
    const iconEl = document.getElementById('tut-modal-icon');
    const titleEl = document.getElementById('tut-modal-title');
    const bodyEl = document.getElementById('tut-modal-body');
    const progressEl = document.getElementById('tut-modal-progress');
    const prevBtn = document.getElementById('btn-tut-prev');
    const nextBtn = document.getElementById('btn-tut-next');

    if (badgeEl) badgeEl.textContent = `STEP ${topic.step} OF ${TUTORIAL_TOPICS.length}`;
    if (iconEl) iconEl.textContent = topic.visualIcon;
    if (titleEl) titleEl.textContent = topic.title;
    if (bodyEl) bodyEl.textContent = topic.body;
    if (progressEl) {
      const pct = Math.round((topic.step / TUTORIAL_TOPICS.length) * 100);
      progressEl.style.width = `${pct}%`;
    }
    if (prevBtn) prevBtn.disabled = this.currentIndex === 0;
    if (nextBtn) {
      nextBtn.textContent =
        this.currentIndex === TUTORIAL_TOPICS.length - 1 ? 'FINISH' : 'NEXT';
    }

    this.clearHighlight();
    if (topic.highlightId) {
      const target = document.getElementById(topic.highlightId);
      if (target && !target.classList.contains('hidden')) {
        target.classList.add('tutorial-highlight');
        this.highlightedEl = target;
      }
    }
  }

  getTopicsCount() {
    return TUTORIAL_TOPICS.length;
  }
}
