// Usage: node scripts/bench.mjs [boards=1000]
import { readFileSync } from 'node:fs';
import { loadWords, solve } from '../src/solver.js';
import { shake } from '../src/dice.js';

const n = Number(process.argv[2] ?? 1000);
const t0 = performance.now();
const words = loadWords(readFileSync(new URL('../data/words.txt', import.meta.url), 'utf8'));
const load = performance.now() - t0;
const boards = Array.from({ length: n }, () => ({ tiles: shake(), size: 4 }));
solve(words, boards[0]); // warm up the JIT
const t1 = performance.now();
let found = 0;
for (const b of boards) found += solve(words, b).length;
const total = performance.now() - t1;
console.log(`dictionary: ${words.length} words, loaded in ${load.toFixed(0)} ms`);
console.log(`${n} random 4x4 boards: ${(total / n).toFixed(3)} ms/board, avg ${(found / n).toFixed(0)} words`);
