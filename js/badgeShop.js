/**
 * Badge Shop Manager & UI Renderer for Switch Network (Puzzle G0020).
 * Allows purchasing achievement-unlocked badges with in-game coins.
 */

import { BADGE_CATALOG } from './achievementManager.js';

export class BadgeShop {
  /**
   * @param {import('./saveManager.js').SaveManager} saveManager
   * @param {import('./achievementManager.js').AchievementManager} achievementManager
   */
  constructor(saveManager, achievementManager) {
    this.saveManager = saveManager;
    this.achievementManager = achievementManager;
  }

  /**
   * Attempt to purchase a badge by ID.
   * Prevents duplicate purchases, checks achievement eligibility, and verifies coin balance.
   *
   * @param {string} badgeId
   * @returns {{ ok: boolean, reason?: string, badge?: Object, remainingCoins?: number }}
   */
  purchaseBadge(badgeId) {
    const badge = BADGE_CATALOG.find((b) => b.id === badgeId);
    if (!badge) {
      return { ok: false, reason: 'Badge not found.' };
    }

    if (this.achievementManager.isPurchased(badgeId)) {
      return { ok: false, reason: 'Badge already owned.' };
    }

    if (!this.achievementManager.isUnlocked(badgeId)) {
      return { ok: false, reason: 'Unlock this badge via level achievements first.' };
    }

    const coins = this.saveManager.getCoins();
    if (coins < badge.price) {
      return { ok: false, reason: `Not enough coins (need ${badge.price}, have ${coins}).` };
    }

    const spent = this.saveManager.spendCoins(badge.price);
    if (!spent) {
      return { ok: false, reason: 'Insufficient coins.' };
    }

    const data = this.saveManager.getData();
    data.purchasedBadges.push(badgeId);
    this.saveManager.save();

    return {
      ok: true,
      badge,
      remainingCoins: this.saveManager.getCoins(),
    };
  }

  /**
   * Render the Badge Shop grid into the DOM.
   * @param {Function} onPurchaseFeedback - Callback(message, isSuccess)
   */
  render(onPurchaseFeedback) {
    const grid = document.getElementById('badge-shop-grid');
    const coinsEl = document.getElementById('shop-coin-balance');
    if (coinsEl) {
      coinsEl.textContent = String(this.saveManager.getCoins());
    }
    if (!grid) return;

    grid.innerHTML = '';
    const currentCoins = this.saveManager.getCoins();

    for (const badge of BADGE_CATALOG) {
      const unlocked = this.achievementManager.isUnlocked(badge.id);
      const owned = this.achievementManager.isPurchased(badge.id);
      const affordable = currentCoins >= badge.price;

      const card = document.createElement('div');
      card.className = `badge-card ${owned ? 'owned' : unlocked ? 'eligible' : 'locked'}`;

      let actionHtml = '';
      if (owned) {
        actionHtml = `<button class="btn btn-olive btn-sm" disabled>OWNED</button>`;
      } else if (!unlocked) {
        actionHtml = `<button class="btn btn-ghost btn-sm" disabled>LOCKED (${badge.price} 🪙)</button>`;
      } else if (!affordable) {
        actionHtml = `<button class="btn btn-ghost btn-sm" disabled>NEED ${badge.price} 🪙</button>`;
      } else {
        actionHtml = `<button class="btn btn-gold btn-sm" data-buy-badge="${badge.id}">BUY · ${badge.price} 🪙</button>`;
      }

      card.innerHTML = `
        <div class="badge-card-top">
          <span class="badge-icon">${badge.icon}</span>
          <span class="badge-price">${badge.price} COINS</span>
        </div>
        <div class="badge-name">${badge.name}</div>
        <p class="badge-desc">${badge.description}</p>
        <div class="badge-status-row">
          <span class="badge-status-tag">${owned ? '✓ COLLECTED' : unlocked ? '★ ELIGIBLE' : '🔒 ACHIEVEMENT LOCKED'}</span>
          ${actionHtml}
        </div>
      `;

      const buyBtn = card.querySelector('[data-buy-badge]');
      if (buyBtn) {
        buyBtn.addEventListener('click', () => {
          const result = this.purchaseBadge(badge.id);
          if (result.ok) {
            onPurchaseFeedback?.(`Purchased "${badge.name}"!`, true);
            this.render(onPurchaseFeedback);
          } else {
            onPurchaseFeedback?.(result.reason || 'Purchase failed.', false);
          }
        });
      }

      grid.appendChild(card);
    }
  }
}
