#!/usr/bin/env node
// Usage: node src/cli.js <board> [--words path] [--json]
//   node src/cli.js "tapo rsen ilmd euna"
//   node src/cli.js tapoRsenilmdeuna --json
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadWords, solve } from './solver.js';

const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(name);
  if (i === -1) return null;
  return args.splice(i, name === '--json' ? 1 : 2);
};
const json = flag('--json');
const wordsFlag = flag('--words');
const wordsPath = wordsFlag ? wordsFlag[1] : fileURLToPath(new URL('../data/words.txt', import.meta.url));
const boardText = args.join(' ');
if (!boardText || (wordsFlag && !wordsPath)) {
  console.error('usage: node src/cli.js <board> [--words path] [--json]');
  process.exit(1);
}

try {
  const words = loadWords(readFileSync(wordsPath, 'utf8'));
  const t0 = performance.now();
  const results = solve(words, boardText);
  const ms = performance.now() - t0;
  if (json) {
    console.log(JSON.stringify(results));
  } else {
    for (const r of results) console.log(r.word);
    const total = results.reduce((s, r) => s + r.score, 0);
    console.error(`${results.length} words, ${total} points, solved in ${ms.toFixed(2)} ms`);
  }
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
