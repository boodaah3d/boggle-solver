import { loadWords, parseBoard, solve } from './solver.js';
import { shake } from './dice.js';

const gridEl = document.getElementById('grid');
const resultsEl = document.getElementById('results');
const statsEl = document.getElementById('stats');
const statusEl = document.getElementById('status');
const inputs = [];
let words = null;
let current = [];

for (let i = 0; i < 16; i++) {
  const input = document.createElement('input');
  input.className = 'cell';
  input.maxLength = 2;
  input.autocomplete = 'off';
  input.autocapitalize = 'characters';
  input.setAttribute('aria-label', `Row ${(i / 4 | 0) + 1}, column ${i % 4 + 1}`);
  input.addEventListener('focus', () => input.select());
  input.addEventListener('input', () => {
    input.value = input.value.toLowerCase().replace(/[^a-z]/g, '');
    if (input.value === 'q') input.value = 'qu';
    if (input.value.length > 0 && input.value !== 'q') inputs[i + 1]?.focus();
    update();
  });
  gridEl.append(input);
  inputs.push(input);
}

function setBoard(tiles) {
  tiles.forEach((t, i) => (inputs[i].value = t));
  update();
}

function update() {
  clearHighlight();
  const text = inputs.map((c) => c.value || '?').join(' ');
  resultsEl.replaceChildren();
  if (!words) return;
  if (inputs.some((c) => !c.value)) {
    statsEl.textContent = 'Fill all 16 tiles.';
    return;
  }
  const board = parseBoard(text);
  const t0 = performance.now();
  current = solve(words, board);
  const ms = performance.now() - t0;
  const points = current.reduce((s, r) => s + r.score, 0);
  statsEl.textContent = `${current.length} words · ${points} points · ${ms.toFixed(1)} ms`;
  // Longest words first; they're the interesting ones.
  const sorted = [...current].sort((a, b) => b.word.length - a.word.length || (a.word < b.word ? -1 : 1));
  for (const r of sorted) {
    const li = document.createElement('li');
    li.textContent = r.word;
    li.title = `${r.score} pt${r.score === 1 ? '' : 's'}`;
    li.addEventListener('mouseenter', () => highlight(r.path));
    li.addEventListener('mouseleave', clearHighlight);
    resultsEl.append(li);
  }
}

function highlight(path) {
  path.forEach((cell, step) => {
    inputs[cell].classList.add('on');
    inputs[cell].dataset.step = step + 1;
  });
}
function clearHighlight() {
  for (const c of inputs) {
    c.classList.remove('on');
    delete c.dataset.step;
  }
}

document.getElementById('shake').addEventListener('click', () => setBoard(shake()));
document.getElementById('clear').addEventListener('click', () => {
  setBoard(Array(16).fill(''));
  inputs[0].focus();
});

setBoard(shake());
try {
  const res = await fetch(new URL('../data/words.txt', import.meta.url));
  if (!res.ok) throw new Error(res.statusText);
  words = loadWords(await res.text());
  statusEl.textContent = `${words.length.toLocaleString()} words loaded`;
  update();
} catch (e) {
  statusEl.textContent = `Could not load dictionary: ${e.message}`;
}
