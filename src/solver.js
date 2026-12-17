// Boggle solver core. Pure ES module: runs unchanged in Node and the browser.
//
// Approach: keep the dictionary as one sorted array of words. A DFS over the board
// carries a [lo, hi) range of dictionary words sharing the current prefix; stepping
// onto a letter narrows the range with two binary searches. An empty range prunes the
// branch, so no trie needs to be built and startup cost is just a split + (already
// sorted) array.

/** Standard Boggle scoring by word length. */
export function scoreWord(word) {
  const n = word.length;
  if (n < 3) return 0;
  if (n <= 4) return 1;
  if (n === 5) return 2;
  if (n === 6) return 3;
  if (n === 7) return 5;
  return 11;
}

/** Parse dictionary text (one word per line) into a sorted, deduplicated array. */
export function loadWords(text, minLength = 3) {
  const set = new Set();
  for (const raw of text.split('\n')) {
    const w = raw.trim().toLowerCase();
    if (w.length >= minLength && /^[a-z]+$/.test(w)) set.add(w);
  }
  return [...set].sort();
}

/**
 * Parse a board description into an array of tiles (lowercase strings).
 * Letters are tiles; separators (whitespace, commas) are ignored, so "abcd efgh ..."
 * and "abcdefgh..." are equivalent. "q" and "qu" both mean the single Qu tile
 * (a "u" directly after a "q" in the same group is part of it; put a space between
 * them to get a Qu tile followed by a separate U tile).
 * The tile count must be a perfect square (4x4 normally, 5x5 for Big Boggle).
 */
export function parseBoard(input) {
  const text = String(input).toLowerCase().trim();
  const bad = text.match(/[^a-z\s,]/);
  if (bad) throw new Error(`Invalid tile "${bad[0]}".`);
  const tiles = [];
  for (const group of text.split(/[\s,]+/).filter(Boolean)) {
    for (const t of group.match(/qu|[a-z]/g)) tiles.push(t === 'q' ? 'qu' : t);
  }
  const size = Math.round(Math.sqrt(tiles.length));
  if (tiles.length === 0 || size * size !== tiles.length) {
    throw new Error(`Board must have a square number of tiles (got ${tiles.length}).`);
  }
  return { tiles, size };
}

// First index in [lo, hi) whose char at `depth` is >= code. A word with no char at
// `depth` (it ends exactly at the prefix) counts as -1, so it sorts before everything.
function lowerBound(words, lo, hi, depth, code) {
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    const c = depth < words[mid].length ? words[mid].charCodeAt(depth) : -1;
    if (c < code) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/**
 * Solve a board.
 * @param {string[]} words  sorted dictionary from loadWords()
 * @param {string|{tiles:string[],size:number}} board
 * @param {{minLength?: number}} [opts]
 * @returns {{word:string, path:number[], score:number}[]} sorted alphabetically;
 *   `path` is the tile indexes (row-major) of the first path found for the word.
 */
export function solve(words, board, { minLength = 3 } = {}) {
  const { tiles, size } = typeof board === 'string' ? parseBoard(board) : board;
  const cells = tiles.length;

  // Precompute neighbor indexes for each cell (8 directions).
  const neighbors = [];
  for (let i = 0; i < cells; i++) {
    const r = (i / size) | 0;
    const c = i % size;
    const list = [];
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < size && nc >= 0 && nc < size) list.push(nr * size + nc);
      }
    }
    neighbors.push(list);
  }

  const found = new Map();
  const path = [];
  let visited = 0; // bitmask; fine up to 31 cells (5x5 = 25)

  function visit(cell, lo, hi, depth) {
    // Apply this tile's letters (1, or 2 for "qu") to narrow the range.
    const tile = tiles[cell];
    for (let k = 0; k < tile.length; k++) {
      const code = tile.charCodeAt(k);
      lo = lowerBound(words, lo, hi, depth, code);
      hi = lowerBound(words, lo, hi, depth, code + 1);
      if (lo >= hi) return;
      depth++;
    }
    path.push(cell);
    visited |= 1 << cell;
    // The exact-match word, if any, sorts first in the range.
    if (depth >= minLength && words[lo].length === depth && !found.has(words[lo])) {
      found.set(words[lo], path.slice());
    }
    for (const n of neighbors[cell]) {
      if (!(visited & (1 << n))) visit(n, lo, hi, depth);
    }
    visited &= ~(1 << cell);
    path.pop();
  }

  for (let i = 0; i < cells; i++) visit(i, 0, words.length, 0);

  return [...found.entries()]
    .map(([word, p]) => ({ word, path: p, score: scoreWord(word) }))
    .sort((a, b) => (a.word < b.word ? -1 : 1));
}
