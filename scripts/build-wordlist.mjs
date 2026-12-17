// Converts the legacy brace-delimited wordlist ({word} per line) into data/words.txt:
// lowercase a-z only, 3+ letters, deduplicated, sorted. Only entries that were already
// lowercase in the legacy list are kept (the old solver matched case-sensitively, so
// proper nouns like {Aaron} never matched).
// Usage: node scripts/build-wordlist.mjs <legacy-wordlist> <output>
import { readFileSync, writeFileSync } from 'node:fs';

const [input, output] = process.argv.slice(2);
if (!input || !output) {
  console.error('usage: node scripts/build-wordlist.mjs <legacy-wordlist> <output>');
  process.exit(1);
}
const words = new Set();
for (const line of readFileSync(input, 'utf8').split(/\r?\n/)) {
  const m = /^\{?([a-z]{3,})\}?$/.exec(line.trim());
  if (m) words.add(m[1]);
}
writeFileSync(output, [...words].sort().join('\n') + '\n');
console.log(`${words.size} words -> ${output}`);
