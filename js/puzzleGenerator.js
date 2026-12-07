/**
 * Deterministic Puzzle Generator & Verifier.
 * Builds guaranteed-solvable initial/target states from a known solution sequence
 * and validates them using the GF(2) solver.
 */

import { solveNetwork } from './solver.js';

/**
 * Compute target state by applying a known sequence of switch activations
 * starting from `initialState`.
 *
 * @param {string[]} ids
 * @param {Record<string, string[]>} adjacency
 * @param {Record<string, boolean>} initialState
 * @param {string[]} solutionSequence
 * @returns {Record<string, boolean>}
 */
export function deriveTargetFromSolution(ids, adjacency, initialState, solutionSequence) {
  const state = {};
  for (const id of ids) {
    state[id] = Boolean(initialState[id]);
  }

  for (const clickId of solutionSequence) {
    const affected = new Set([clickId, ...(adjacency[clickId] || [])]);
    for (const targetId of affected) {
      if (targetId in state) {
        state[targetId] = !state[targetId];
      }
    }
  }

  return state;
}

/**
 * Verify a puzzle definition is non-trivial and solvable within `moveLimit`.
 *
 * @param {Object} puzzle
 * @param {string[]} puzzle.ids
 * @param {Record<string, string[]>} puzzle.adjacency
 * @param {Record<string, boolean>} puzzle.initialState
 * @param {Record<string, boolean>} puzzle.targetState
 * @param {number} puzzle.moveLimit
 * @returns {{ valid: boolean, minMoves: number, optimalMoves: string[], reason?: string }}
 */
export function verifyPuzzle({ ids, adjacency, initialState, targetState, moveLimit }) {
  const alreadySolved = ids.every((id) => initialState[id] === targetState[id]);
  if (alreadySolved) {
    return {
      valid: false,
      minMoves: 0,
      optimalMoves: [],
      reason: 'Initial state already matches target state.',
    };
  }

  const result = solveNetwork(ids, adjacency, initialState, targetState);
  if (!result.solvable) {
    return {
      valid: false,
      minMoves: Infinity,
      optimalMoves: [],
      reason: 'Puzzle has no mathematical solution.',
    };
  }

  if (result.minMoves > moveLimit) {
    return {
      valid: false,
      minMoves: result.minMoves,
      optimalMoves: result.moves,
      reason: `Minimum moves (${result.minMoves}) exceeds move limit (${moveLimit}).`,
    };
  }

  return {
    valid: true,
    minMoves: result.minMoves,
    optimalMoves: result.moves,
  };
}
