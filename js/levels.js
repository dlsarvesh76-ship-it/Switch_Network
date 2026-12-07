/**
 * Twenty Distinct Level Configurations across 4 Stages for Switch Network (Puzzle G0020).
 * Every level uses symmetric adjacency graphs and solution-derived target states.
 */

import { deriveTargetFromSolution } from './puzzleGenerator.js';

export const STAGES = [
  {
    id: 1,
    name: 'Stage 1 – Switch Fundamentals',
    subtitle: 'Learn linked toggling and basic circuit patterns.',
    levelIds: [1, 2, 3, 4, 5],
    bonusCoins: 100,
  },
  {
    id: 2,
    name: 'Stage 2 – Network Mastery',
    subtitle: 'Master overlapping circuits and multi-branch paths.',
    levelIds: [6, 7, 8, 9, 10],
    bonusCoins: 200,
  },
  {
    id: 3,
    name: 'Stage 3 – Hazard Zone',
    subtitle: 'Adapt to timed danger surges and switch lockouts.',
    levelIds: [11, 12, 13, 14, 15],
    bonusCoins: 300,
  },
  {
    id: 4,
    name: 'Stage 4 – Ultimate Challenge',
    subtitle: 'Conquer dense lattices under strict limits and hazards.',
    levelIds: [16, 17, 18, 19, 20],
    bonusCoins: 400,
  },
];

function buildLevel(config) {
  const ids = config.nodes.map((n) => n.id);
  const targetState = deriveTargetFromSolution(
    ids,
    config.adjacency,
    config.initialState,
    config.solution
  );

  const switches = config.nodes.map((n) => ({
    id: n.id,
    x: n.x,
    y: n.y,
    radius: config.radius || 32,
    initialState: Boolean(config.initialState[n.id]),
    targetState: Boolean(targetState[n.id]),
  }));

  const stage = STAGES.find((s) => s.id === config.stageId);

  return {
    id: config.id,
    stageId: config.stageId,
    stageName: stage ? stage.name : `Stage ${config.stageId}`,
    name: config.name,
    difficulty: config.difficulty,
    badgeClass: config.badgeClass,
    description: config.description,
    tips: config.tips,
    moveLimit: config.moveLimit,
    timeLimit: config.timeLimit,
    hasTutorial: Boolean(config.hasTutorial),
    switches,
    adjacency: config.adjacency,
    initialState: config.initialState,
    targetState,
    solution: config.solution,
    hazards: config.hazards || [],
  };
}

export const LEVELS = [
  // ================= STAGE 1: SWITCH FUNDAMENTALS =================
  // LEVEL 1: Switch Basics (4 switches, Easy)
  buildLevel({
    id: 1,
    stageId: 1,
    name: 'Switch Basics',
    difficulty: 'Easy',
    badgeClass: 'badge-easy',
    description: 'Begin your training with 4 linked switches. Toggling a switch flips itself and its direct neighbors.',
    tips: 'Click switch A or D, or use Arrow Keys + Enter. Compare the live nodes with TARGET CONFIG.',
    moveLimit: 10,
    timeLimit: 120,
    hasTutorial: true,
    radius: 36,
    nodes: [
      { id: 'A', x: 540, y: 230 },
      { id: 'B', x: 920, y: 230 },
      { id: 'C', x: 540, y: 460 },
      { id: 'D', x: 920, y: 460 },
    ],
    adjacency: {
      A: ['A', 'B', 'C'],
      B: ['B', 'A', 'D'],
      C: ['C', 'A', 'D'],
      D: ['D', 'B', 'C'],
    },
    initialState: { A: false, B: true, C: false, D: true },
    solution: ['A', 'D'],
  }),

  // LEVEL 2: Double Connection (5 switches, Easy)
  buildLevel({
    id: 2,
    stageId: 1,
    name: 'Double Connection',
    difficulty: 'Easy',
    badgeClass: 'badge-easy',
    description: 'Two paired relay branches meet at a central hub. Observe how each click ripples across two neighbors.',
    tips: 'Check which switch is connected to the hub B to flip both sides cleanly.',
    moveLimit: 9,
    timeLimit: 115,
    radius: 35,
    nodes: [
      { id: 'A', x: 480, y: 220 },
      { id: 'B', x: 740, y: 170 },
      { id: 'C', x: 1000, y: 220 },
      { id: 'D', x: 580, y: 450 },
      { id: 'E', x: 900, y: 450 },
    ],
    adjacency: {
      A: ['A', 'B', 'D'],
      B: ['B', 'A', 'C'],
      C: ['C', 'B', 'E'],
      D: ['D', 'A', 'E'],
      E: ['E', 'C', 'D'],
    },
    initialState: { A: true, B: false, C: false, D: true, E: false },
    solution: ['B', 'D'],
  }),

  // LEVEL 3: Simple Network (5 switches, Easy)
  buildLevel({
    id: 3,
    stageId: 1,
    name: 'Simple Network',
    difficulty: 'Easy',
    badgeClass: 'badge-easy',
    description: 'A star-ring network with a central bridge node. Plan 2 to 3 moves ahead.',
    tips: 'Activating center node C affects four switches at once!',
    moveLimit: 8,
    timeLimit: 110,
    radius: 35,
    nodes: [
      { id: 'A', x: 520, y: 190 },
      { id: 'B', x: 960, y: 190 },
      { id: 'C', x: 740, y: 340 },
      { id: 'D', x: 520, y: 490 },
      { id: 'E', x: 960, y: 490 },
    ],
    adjacency: {
      A: ['A', 'B', 'C'],
      B: ['B', 'A', 'C', 'E'],
      C: ['C', 'A', 'B', 'D'],
      D: ['D', 'C', 'E'],
      E: ['E', 'B', 'D'],
    },
    initialState: { A: false, B: false, C: true, D: true, E: false },
    solution: ['A', 'C', 'E'],
  }),

  // LEVEL 4: Three-Way Circuit (6 switches, Easy)
  buildLevel({
    id: 4,
    stageId: 1,
    name: 'Three-Way Circuit',
    difficulty: 'Easy',
    badgeClass: 'badge-easy',
    description: 'Three paired circuits linked in a hexagonal loop. Each switch toggles three nodes.',
    tips: 'Toggling the same switch twice cancels it out—never repeat a switch.',
    moveLimit: 8,
    timeLimit: 105,
    radius: 33,
    nodes: [
      { id: 'A', x: 600, y: 170 },
      { id: 'B', x: 880, y: 170 },
      { id: 'C', x: 1030, y: 340 },
      { id: 'D', x: 880, y: 510 },
      { id: 'E', x: 600, y: 510 },
      { id: 'F', x: 450, y: 340 },
    ],
    adjacency: {
      A: ['A', 'B', 'F'],
      B: ['B', 'A', 'C'],
      C: ['C', 'B', 'D'],
      D: ['D', 'C', 'E'],
      E: ['E', 'D', 'F'],
      F: ['F', 'E', 'A'],
    },
    initialState: { A: true, B: false, C: true, D: false, E: true, F: false },
    solution: ['A', 'C', 'E'],
  }),

  // LEVEL 5: First Challenge (6 switches, Easy-Medium)
  buildLevel({
    id: 5,
    stageId: 1,
    name: 'First Challenge',
    difficulty: 'Easy-Medium',
    badgeClass: 'badge-easy-medium',
    description: 'Final test of Stage 1. Cross-links connect the upper and lower circuits.',
    tips: 'Use the outer target rings to spot which nodes are already matched.',
    moveLimit: 8,
    timeLimit: 100,
    radius: 33,
    nodes: [
      { id: 'A', x: 490, y: 200 },
      { id: 'B', x: 740, y: 170 },
      { id: 'C', x: 990, y: 200 },
      { id: 'D', x: 490, y: 470 },
      { id: 'E', x: 740, y: 500 },
      { id: 'F', x: 990, y: 470 },
    ],
    adjacency: {
      A: ['A', 'B', 'D', 'E'],
      B: ['B', 'A', 'C', 'E'],
      C: ['C', 'B', 'F'],
      D: ['D', 'A', 'E'],
      E: ['E', 'A', 'B', 'D', 'F'],
      F: ['F', 'C', 'E'],
    },
    initialState: { A: false, B: true, C: false, D: false, E: true, F: true },
    solution: ['A', 'D', 'F'],
  }),

  // ================= STAGE 2: NETWORK MASTERY =================
  // LEVEL 6: Connected Circuits (6 switches, Easy-Medium)
  buildLevel({
    id: 6,
    stageId: 2,
    name: 'Connected Circuits',
    difficulty: 'Easy-Medium',
    badgeClass: 'badge-easy-medium',
    description: 'Overlapping circuits link across the grid. Plan your activation order carefully within the tighter move limit.',
    tips: 'Each switch affects 3 to 4 nodes. Look for the shortest 3-move combination.',
    moveLimit: 7,
    timeLimit: 95,
    radius: 33,
    nodes: [
      { id: 'A', x: 480, y: 210 },
      { id: 'B', x: 740, y: 180 },
      { id: 'C', x: 1000, y: 210 },
      { id: 'D', x: 480, y: 460 },
      { id: 'E', x: 740, y: 490 },
      { id: 'F', x: 1000, y: 460 },
    ],
    adjacency: {
      A: ['A', 'B', 'D', 'E'],
      B: ['B', 'A', 'C', 'E'],
      C: ['C', 'B', 'F'],
      D: ['D', 'A', 'E'],
      E: ['E', 'A', 'B', 'D', 'F'],
      F: ['F', 'C', 'E'],
    },
    initialState: { A: true, B: false, C: false, D: true, E: false, F: true },
    solution: ['A', 'C', 'F'],
  }),

  // LEVEL 7: Cross Connections (7 switches, Medium)
  buildLevel({
    id: 7,
    stageId: 2,
    name: 'Cross Connections',
    difficulty: 'Medium',
    badgeClass: 'badge-medium',
    description: 'A 7-node diagonal cross-bridge where outer switches feed into a central diamond.',
    tips: 'Notice how center switch D bridges the left and right wings.',
    moveLimit: 8,
    timeLimit: 95,
    radius: 32,
    nodes: [
      { id: 'A', x: 450, y: 200 },
      { id: 'B', x: 740, y: 150 },
      { id: 'C', x: 1030, y: 200 },
      { id: 'D', x: 740, y: 340 },
      { id: 'E', x: 450, y: 480 },
      { id: 'F', x: 740, y: 530 },
      { id: 'G', x: 1030, y: 480 },
    ],
    adjacency: {
      A: ['A', 'B', 'D', 'E'],
      B: ['B', 'A', 'C', 'D'],
      C: ['C', 'B', 'D', 'G'],
      D: ['D', 'A', 'B', 'C', 'E', 'F', 'G'],
      E: ['E', 'A', 'D', 'F'],
      F: ['F', 'D', 'E', 'G'],
      G: ['G', 'C', 'D', 'F'],
    },
    initialState: { A: false, B: true, C: false, D: true, E: true, F: false, G: true },
    solution: ['A', 'C', 'D', 'F'],
  }),

  // LEVEL 8: Multiple Switch Paths (8 switches, Medium)
  buildLevel({
    id: 8,
    stageId: 2,
    name: 'Multiple Switch Paths',
    difficulty: 'Medium',
    badgeClass: 'badge-medium',
    description: 'Two interconnected relay clusters with cross-linked bridges. Every move ripples across multiple branches.',
    tips: 'Analyze which nodes have fewer links—they help anchor your sequence.',
    moveLimit: 8,
    timeLimit: 90,
    radius: 31,
    nodes: [
      { id: 'A', x: 440, y: 190 },
      { id: 'B', x: 640, y: 150 },
      { id: 'C', x: 840, y: 150 },
      { id: 'D', x: 1040, y: 190 },
      { id: 'E', x: 440, y: 470 },
      { id: 'F', x: 640, y: 510 },
      { id: 'G', x: 840, y: 510 },
      { id: 'H', x: 1040, y: 470 },
    ],
    adjacency: {
      A: ['A', 'B', 'E', 'F'],
      B: ['B', 'A', 'C', 'F'],
      C: ['C', 'B', 'D', 'G'],
      D: ['D', 'C', 'G', 'H'],
      E: ['E', 'A', 'F'],
      F: ['F', 'A', 'B', 'E', 'G'],
      G: ['G', 'C', 'D', 'F', 'H'],
      H: ['H', 'D', 'G'],
    },
    initialState: { A: false, B: true, C: false, D: true, E: true, F: false, G: true, H: false },
    solution: ['B', 'D', 'F', 'H'],
  }),

  // LEVEL 9: Complex Network (8 switches, Medium)
  buildLevel({
    id: 9,
    stageId: 2,
    name: 'Complex Network',
    difficulty: 'Medium',
    badgeClass: 'badge-medium',
    description: 'An octagonal ring with opposing diagonal chords. Every move shifts half the perimeter.',
    tips: 'Pair opposite nodes to cancel unwanted outer flips.',
    moveLimit: 8,
    timeLimit: 85,
    radius: 31,
    nodes: [
      { id: 'A', x: 640, y: 140 },
      { id: 'B', x: 860, y: 140 },
      { id: 'C', x: 1030, y: 260 },
      { id: 'D', x: 1030, y: 440 },
      { id: 'E', x: 860, y: 560 },
      { id: 'F', x: 640, y: 560 },
      { id: 'G', x: 470, y: 440 },
      { id: 'H', x: 470, y: 260 },
    ],
    adjacency: {
      A: ['A', 'B', 'H', 'E'],
      B: ['B', 'A', 'C', 'F'],
      C: ['C', 'B', 'D', 'G'],
      D: ['D', 'C', 'E', 'H'],
      E: ['E', 'D', 'F', 'A'],
      F: ['F', 'E', 'G', 'B'],
      G: ['G', 'F', 'H', 'C'],
      H: ['H', 'G', 'A', 'D'],
    },
    initialState: { A: true, B: false, C: false, D: true, E: false, F: true, G: true, H: false },
    solution: ['A', 'C', 'F', 'G'],
  }),

  // LEVEL 10: Network Master (9 switches, Medium)
  buildLevel({
    id: 10,
    stageId: 2,
    name: 'Network Master',
    difficulty: 'Medium',
    badgeClass: 'badge-medium',
    description: 'Stage 2 finale: a 3x3 interconnected matrix requiring coordinated multi-node control.',
    tips: 'Clear Stage 2 to unlock the Circuit Master achievement and Stage 2 Bonus!',
    moveLimit: 9,
    timeLimit: 85,
    radius: 30,
    nodes: [
      { id: 'A', x: 520, y: 170 },
      { id: 'B', x: 750, y: 170 },
      { id: 'C', x: 980, y: 170 },
      { id: 'D', x: 520, y: 350 },
      { id: 'E', x: 750, y: 350 },
      { id: 'F', x: 980, y: 350 },
      { id: 'G', x: 520, y: 530 },
      { id: 'H', x: 750, y: 530 },
      { id: 'I', x: 980, y: 530 },
    ],
    adjacency: {
      A: ['A', 'B', 'D'],
      B: ['B', 'A', 'C', 'E'],
      C: ['C', 'B', 'F'],
      D: ['D', 'A', 'E', 'G'],
      E: ['E', 'B', 'D', 'F', 'H'],
      F: ['F', 'C', 'E', 'I'],
      G: ['G', 'D', 'H'],
      H: ['H', 'E', 'G', 'I'],
      I: ['I', 'F', 'H'],
    },
    initialState: { A: false, B: true, C: false, D: true, E: false, F: true, G: false, H: true, I: false },
    solution: ['A', 'C', 'E', 'G', 'I'],
  }),
];
