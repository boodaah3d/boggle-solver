import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { shake } from '../src/dice.js';
import { normalizeTile } from '../src/tile.js';

const script = (path, ...args) =>
  spawnSync(process.execPath, [fileURLToPath(new URL(path, import.meta.url)), ...args], { encoding: 'utf8' });

function withTempFile(text, fn) {
  const dir = mkdtempSync(join(tmpdir(), 'boggle-'));
  try {
    const input = join(dir, 'in.txt');
    writeFileSync(input, text);
    fn(input, join(dir, 'out.txt'));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test('normalizeTile: a cell holds one letter or qu', () => {
  assert.equal(normalizeTile('A', 'A'), 'a');
  assert.equal(normalizeTile('q', 'q'), 'qu');
  assert.equal(normalizeTile('qu', null), 'qu');
  assert.equal(normalizeTile('ps', 's'), 's'); // typed after the old letter
  assert.equal(normalizeTile('sp', 's'), 's'); // typed before it
  assert.equal(normalizeTile('pq', 'q'), 'qu');
  assert.equal(normalizeTile('ab', 'ab'), 'b'); // paste
  assert.equal(normalizeTile('a1', '1'), 'a');
  assert.equal(normalizeTile('', null), '');
});

test('shake: 16 tiles, q shown as qu', () => {
  for (const r of [0, 0.5, 0.999]) {
    const tiles = shake(() => r);
    assert.equal(tiles.length, 16);
    for (const t of tiles) assert.match(t, /^([a-pr-z]|qu)$/);
  }
});

test('cli: solves with a custom word list', () => {
  withTempFile('cat\ndog\n', (words) => {
    const r = script('../src/cli.js', 'c a t x x x x x x', '--words', words, '--json');
    assert.equal(r.status, 0, r.stderr);
    assert.deepEqual(JSON.parse(r.stdout).map((x) => x.word), ['cat']);
  });
});

test('cli: prints usage for a missing board or --words path', () => {
  for (const args of [[], ['abcdefghijklmnop', '--words']]) {
    const r = script('../src/cli.js', ...args);
    assert.equal(r.status, 1);
    assert.match(r.stderr, /^usage:/);
  }
});

test('build-wordlist: handles each input format', () => {
  withTempFile('ZEBRA a striped animal [n -S]\n{apple}\n{Aaron}\nmango\nAT\nmango\n', (input, output) => {
    const r = script('../scripts/build-wordlist.mjs', input, output);
    assert.equal(r.status, 0, r.stderr);
    assert.equal(readFileSync(output, 'utf8'), 'apple\nmango\nzebra\n');
  });
});
