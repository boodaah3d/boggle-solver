import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadWords, parseBoard, scoreWord, solve } from '../src/solver.js';

const small = loadWords('cat\nact\ntac\ncart\nat\nquit\nquite\nqu\ncats\ncatalog\nCAT\nit\n');

test('parseBoard: spaced, contiguous, and qu handling', () => {
  assert.deepEqual(parseBoard('abcd efgh ijkl mnoq').tiles.at(-1), 'qu');
  assert.deepEqual(parseBoard('abcd efgh ijkl mnoqu').tiles.at(-1), 'qu');
  assert.deepEqual(parseBoard('q u a b c d e f g h i j k l m n').tiles.slice(0, 2), ['qu', 'u']);
  assert.deepEqual(parseBoard('abcdefghijklmnop').size, 4);
  assert.deepEqual(parseBoard('qu a b c d e f g h i j k l m n o').tiles[0], 'qu');
  assert.throws(() => parseBoard('abc'), /square/);
  assert.throws(() => parseBoard('a1cd efgh ijkl mnop'), /Invalid/);
});

test('loadWords: sorts, dedupes, lowercases, drops short/non-alpha', () => {
  assert.deepEqual(small.slice(0, 3), ['act', 'cart', 'cat']);
  assert.equal(small.filter((w) => w === 'cat').length, 1);
  assert.ok(!small.includes('at'));
});

test('finds words along adjacent paths, no cell reuse', () => {
  // c a t / x x x / x x x  (3x3)
  const r = solve(small, 'c a t x x x x x x');
  assert.deepEqual(r.map((x) => x.word), ['cat', 'tac']); // act needs c-t adjacent
});

test('act and tac are found when adjacency allows', () => {
  const r = solve(small, 'a c t x x x x x x');
  const w = r.map((x) => x.word);
  assert.ok(w.includes('act'));
  assert.ok(!w.includes('cat')); // c and a adjacent, a-t not
});

test('qu tile counts as two letters', () => {
  const r = solve(small, 'q i t e');
  const w = r.map((x) => x.word);
  assert.deepEqual(w, ['quit', 'quite']);
});

test('a cell cannot be reused within a word', () => {
  const r = solve(loadWords('aaa\naa\n'), 'a b b b'); // only one 'a'
  assert.equal(r.length, 0);
});

test('returned path spells the word', () => {
  const board = parseBoard('c a r t s x x x x x x x x x x x'.replace(/ x/g, ' x'));
  const r = solve(small, board);
  for (const { word, path } of r) {
    assert.equal(path.map((i) => board.tiles[i]).join(''), word);
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1], b = path[i];
      assert.ok(Math.abs(((a / 4) | 0) - ((b / 4) | 0)) <= 1 && Math.abs((a % 4) - (b % 4)) <= 1);
    }
  }
});

test('scoring', () => {
  assert.deepEqual(['cat', 'cart', 'quite', 'quiets', 'quieter', 'quietest'].map(scoreWord), [1, 1, 2, 3, 5, 11]);
});

// Cross-check against an independent, naive trie implementation on the real dictionary.
test('matches naive trie solver on random boards (full dictionary)', () => {
  const words = loadWords(readFileSync(new URL('../data/words.txt', import.meta.url), 'utf8'));
  const root = {};
  for (const w of words) {
    let n = root;
    for (const ch of w) n = n[ch] ??= {};
    n.$ = true;
  }
  const naive = (tiles, size) => {
    const out = new Set();
    const seen = new Set();
    const go = (cell, node, used) => {
      for (const ch of tiles[cell]) { node = node[ch]; if (!node) return; }
      if (node.$) out.add(tiles[cell] && collect.join(''));
      used.add(cell);
      const r = (cell / size) | 0, c = cell % size;
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        const nr = r + dr, nc = c + dc, n = nr * size + nc;
        if ((dr || dc) && nr >= 0 && nr < size && nc >= 0 && nc < size && !used.has(n)) {
          collect.push(tiles[n]); go(n, node, used); collect.pop();
        }
      }
      used.delete(cell);
    };
    const collect = [];
    for (let i = 0; i < tiles.length; i++) { collect.push(tiles[i]); go(i, root, new Set()); collect.pop(); }
    void seen;
    return [...out].sort();
  };
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const letters = 'eeeeaaaiiooutnrsldcmphbgfwykvxjqz';
  for (let t = 0; t < 25; t++) {
    const size = t % 5 === 0 ? 5 : 4;
    const tiles = Array.from({ length: size * size }, () => {
      const l = letters[(rnd() * letters.length) | 0];
      return l === 'q' ? 'qu' : l;
    });
    const expected = naive(tiles, size);
    const actual = solve(words, { tiles, size }).map((x) => x.word);
    assert.deepEqual(actual, expected, `board ${tiles.join('')}`);
  }
});
