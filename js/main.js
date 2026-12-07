/**
 * Entrypoint for Switch Network (Puzzle G0020).
 */

import { SwitchNetworkGame } from './game.js';

window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('game-canvas');
  if (!canvas) {
    throw new Error('Could not find #game-canvas element.');
  }

  const game = new SwitchNetworkGame(canvas);
  game.start();

  // Expose for debugging/inspection if needed
  window.__switchNetworkGame = game;
});
