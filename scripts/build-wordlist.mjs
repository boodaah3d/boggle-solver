// Builds data/words.txt: lowercase a-z only, 3+ letters, deduplicated, sorted.
// Accepted input formats (auto-detected per line):
//   - NASPA NWL2023 "word + definition" file:  "TAB a muscle [n TABS]"  (first token is the word)
//   - legacy brace list:                        "{word}"  (only entries already lowercase are kept,
//                                               which drops proper nouns like {Aaron})
//   - plain list:                               "word"
// The source file is NOT committed (NWL2023 definitions are NASPA's, see README).
// Usage: node scripts/build-wordlist.mjs <input> <output>
import { readFileSync, writeFileSync } from 'node:fs';

const [input, output] = process.argv.slice(2);
if (!input || !output) {
  console.error('usage: node scripts/build-wordlist.mjs <legacy-wordlist> <output>');
  process.exit(1);
}
const words = new Set();
for (const line of readFileSync(input, 'utf8').split(/\r?\n/)) {
  const token = line.trim().split(/\s+/)[0];
  let word = null;
  if (/^[A-Z]+$/.test(token)) word = token.toLowerCase(); // NWL2023 (uppercase headwords)
  else {
    const m = /^\{?([a-z]+)\}?$/.exec(token); // legacy brace list / plain list
    if (m) word = m[1];
  }
  if (word && word.length >= 3) words.add(word);
}
writeFileSync(output, [...words].sort().join('\n') + '\n');
console.log(`${words.size} words -> ${output}`);
