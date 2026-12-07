/**
 * Opening Logo / Splash Screen Controller for Switch Network (Puzzle G0020).
 * Displays the game logo on entry and transitions to Main Menu when clicked anywhere.
 */

export class LogoScreen {
  /**
   * @param {Object} callbacks
   * @param {Function} callbacks.onContinue
   */
  constructor({ onContinue }) {
    this.onContinue = onContinue;
    this.bindEvents();
  }

  bindEvents() {
    const screen = document.getElementById('screen-logo');
    if (screen) {
      screen.addEventListener('click', () => this.onContinue?.());
    }
  }
}
