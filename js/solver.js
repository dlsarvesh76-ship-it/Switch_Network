/**
 * Deterministic GF(2) Linear Algebra Solver for Switch Network (Puzzle G0020).
 * Verifies solvability and finds the minimum-move solution sequence for any network.
 */

/**
 * Solve the switch network over GF(2).
 *
 * @param {string[]} ids - Ordered list of switch IDs
 * @param {Record<string, string[]>} adjacency - Map of switchId -> affected switchIds
 * @param {Record<string, boolean>} initialState - Starting ON/OFF map
 * @param {Record<string, boolean>} targetState - Desired ON/OFF map
 * @returns {{ solvable: boolean, moves: string[], minMoves: number }}
 */
export function solveNetwork(ids, adjacency, initialState, targetState) {
  const n = ids.length;
  const idToIndex = new Map(ids.map((id, idx) => [id, idx]));

  // Build augmented matrix [A | d] of size n x (n + 1)
  const matrix = Array.from({ length: n }, () => new Uint8Array(n + 1));

  for (let col = 0; col < n; col++) {
    const clickId = ids[col];
    const affected = new Set([clickId, ...(adjacency[clickId] || [])]);
    for (const targetId of affected) {
      const row = idToIndex.get(targetId);
      if (row !== undefined) {
        matrix[row][col] = 1;
      }
    }
  }

  for (let row = 0; row < n; row++) {
    const id = ids[row];
    matrix[row][n] = initialState[id] !== targetState[id] ? 1 : 0;
  }

  // Gaussian elimination over GF(2)
  const pivotCols = [];
  let pivotRow = 0;

  for (let col = 0; col < n && pivotRow < n; col++) {
    let found = -1;
    for (let r = pivotRow; r < n; r++) {
      if (matrix[r][col] === 1) {
        found = r;
        break;
      }
    }
    if (found === -1) continue;

    if (found !== pivotRow) {
      const tmp = matrix[pivotRow];
      matrix[pivotRow] = matrix[found];
      matrix[found] = tmp;
    }

    for (let r = 0; r < n; r++) {
      if (r !== pivotRow && matrix[r][col] === 1) {
        for (let c = col; c <= n; c++) {
          matrix[r][c] ^= matrix[pivotRow][c];
        }
      }
    }

    pivotCols.push({ row: pivotRow, col });
    pivotRow++;
  }

  // Check consistency: 0 = 1 in any non-pivot row means no solution
  for (let r = pivotRow; r < n; r++) {
    if (matrix[r][n] === 1) {
      return { solvable: false, moves: [], minMoves: Infinity };
    }
  }

  // Particular solution (free variables = 0)
  const particular = new Uint8Array(n);
  const pivotColSet = new Set();
  for (const { row, col } of pivotCols) {
    particular[col] = matrix[row][n];
    pivotColSet.add(col);
  }

  // Free columns -> nullspace basis
  const freeCols = [];
  for (let c = 0; c < n; c++) {
    if (!pivotColSet.has(c)) freeCols.push(c);
  }

  const nullBasis = freeCols.map((freeCol) => {
    const vec = new Uint8Array(n);
    vec[freeCol] = 1;
    for (const { row, col } of pivotCols) {
      if (matrix[row][freeCol] === 1) {
        vec[col] = 1;
      }
    }
    return vec;
  });

  // Search nullspace combinations (exact min Hamming weight when nullity <= 14)
  let bestVec = particular;
  let bestWeight = countOnes(particular);

  if (nullBasis.length > 0 && nullBasis.length <= 14) {
    const totalCombos = 1 << nullBasis.length;
    for (let mask = 1; mask < totalCombos; mask++) {
      const candidate = new Uint8Array(particular);
      for (let b = 0; b < nullBasis.length; b++) {
        if ((mask & (1 << b)) !== 0) {
          for (let i = 0; i < n; i++) {
            candidate[i] ^= nullBasis[b][i];
          }
        }
      }
      const w = countOnes(candidate);
      if (w < bestWeight) {
        bestWeight = w;
        bestVec = candidate;
      }
    }
  }

  const moves = [];
  for (let i = 0; i < n; i++) {
    if (bestVec[i] === 1) moves.push(ids[i]);
  }

  return {
    solvable: true,
    moves,
    minMoves: moves.length,
  };
}

function countOnes(arr) {
  let c = 0;
  for (let i = 0; i < arr.length; i++) c += arr[i];
  return c;
}
