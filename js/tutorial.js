/**
 * 10-Step Tutorial Content for Switch Network (Puzzle G0020).
 */

export const TUTORIAL_TOPICS = [
  {
    step: 1,
    title: 'Welcome to Switch Network',
    body: 'Welcome, Engineer! Your mission is to synchronize interconnected mechanical switches across six progressively challenging sectors.',
    highlightId: 'game-canvas',
    visualIcon: '🧭',
  },
  {
    step: 2,
    title: 'Understanding the Switches',
    body: 'Each circular medallion on the board is a switch with a unique letter ID (A, B, C...). Select switches by clicking or using the Arrow Keys.',
    highlightId: 'game-canvas',
    visualIcon: '🔘',
  },
  {
    step: 3,
    title: 'How ON/OFF Switching Works',
    body: 'Every switch has two states: Olive Green means ON (1) and Coral Red means OFF (0). Activating a switch flips its state.',
    highlightId: 'game-canvas',
    visualIcon: '⚡',
  },
  {
    step: 4,
    title: 'Understanding Connected Switches',
    body: 'Leather-tan lines between medallions show network links. Hovering or selecting a switch highlights all of its connected neighbors in gold.',
    highlightId: 'game-canvas',
    visualIcon: '🔗',
  },
  {
    step: 5,
    title: 'How Linked Switches Change Together',
    body: 'When you toggle a switch, it flips itself AND every linked neighbor at the same time—each affected switch changes exactly once per move.',
    highlightId: 'game-canvas',
    visualIcon: '🔄',
  },
  {
    step: 6,
    title: 'Understanding the Move Counter',
    body: 'Every switch activation counts as 1 move. Watch your remaining moves in the top HUD—running out of moves ends the attempt.',
    highlightId: 'hud-moves',
    visualIcon: '🎯',
  },
  {
    step: 7,
    title: 'Understanding the Timer',
    body: 'Each sector has a countdown clock. Solve the network before time reaches 00:00. Faster completions earn higher time bonuses!',
    highlightId: 'hud-timer',
    visualIcon: '⏳',
  },
  {
    step: 8,
    title: 'Understanding the Target Configuration',
    body: 'Compare the LIVE board with the TARGET CONFIG panel on the left (and the dashed outer rings on each switch) to see which nodes must be ON or OFF.',
    highlightId: 'state-panel',
    visualIcon: '📜',
  },
  {
    step: 9,
    title: 'Understanding Hazards in Advanced Levels',
    body: 'From Level 4 onward, timed hazards lock switches (golden shield) or create red danger zones. Wait for warnings to clear before touching danger nodes!',
    highlightId: 'hud-bar',
    visualIcon: '🛡️',
  },
  {
    step: 10,
    title: 'Completing a Puzzle & Earning Rewards',
    body: 'Match all switches to the target configuration to win! Earn up to 3 Stars, Coins, and Achievement Badges to collect in the Badge Shop.',
    highlightId: 'hud-score',
    visualIcon: '🏆',
  },
];
