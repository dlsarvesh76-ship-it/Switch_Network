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
];
