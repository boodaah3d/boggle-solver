import { loadWords, parseBoard, solve } from './solver.js';
import { shake } from './dice.js';
import { normalizeTile } from './tile.js';

const gridEl = document.getElementById('grid');
const resultsEl = document.getElementById('results');
const statsEl = document.getElementById('stats');
const statusEl = document.getElementById('status');
const inputs = [];
let words = null;
let pinned = null; // the word whose path stays shown after a click or tap

for (let i = 0; i < 16; i++) {
  const input = document.createElement('input');
  input.className = 'cell';
  input.maxLength = 2;
  input.autocomplete = 'off';
  input.autocapitalize = 'characters';
  input.setAttribute('aria-label', `Row ${(i / 4 | 0) + 1}, column ${i % 4 + 1}`);
  input.addEventListener('focus', () => input.select());
  input.addEventListener('input', (e) => {
    input.value = normalizeTile(input.value, e.data);
    if (input.value) inputs[i + 1]?.focus();
    update();
  });
  // The wrapper carries the step number: an <input> can't draw ::after content.
  const tile = document.createElement('div');
  tile.className = 'tile';
  tile.append(input);
  gridEl.append(tile);
  inputs.push(input);
}

function setBoard(tiles) {
  tiles.forEach((t, i) => (inputs[i].value = t));
  update();
}

function update() {
  pinned = null;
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
  const current = solve(words, board);
  const ms = performance.now() - t0;
  const points = current.reduce((s, r) => s + r.score, 0);
  statsEl.textContent = `${current.length} words · ${points} points · ${ms.toFixed(1)} ms`;
  // Longest words first; they're the interesting ones.
  const sorted = [...current].sort((a, b) => b.word.length - a.word.length || (a.word < b.word ? -1 : 1));
  for (const r of sorted) {
    const li = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'word';
    button.textContent = r.word;
    button.title = `${r.score} pt${r.score === 1 ? '' : 's'}`;
    button.setAttribute('aria-pressed', 'false');
    // Hover and keyboard focus preview a path; click or tap keeps it shown.
    button.addEventListener('mouseenter', () => highlight(r.path));
    button.addEventListener('focus', () => highlight(r.path));
    button.addEventListener('mouseleave', showPinned);
    button.addEventListener('blur', showPinned);
    button.addEventListener('click', () => togglePin(button, r.path));
    li.append(button);
    resultsEl.append(li);
  }
}

function highlight(path) {
  clearHighlight();
  path.forEach((cell, step) => {
    inputs[cell].classList.add('on');
    inputs[cell].parentElement.dataset.step = step + 1;
  });
}
function clearHighlight() {
  for (const c of inputs) {
    c.classList.remove('on');
    delete c.parentElement.dataset.step;
  }
}
function showPinned() {
  if (pinned) highlight(pinned.path);
  else clearHighlight();
}
function togglePin(button, path) {
  const unpin = pinned?.button === button;
  pinned?.button.setAttribute('aria-pressed', 'false');
  pinned = unpin ? null : { button, path };
  button.setAttribute('aria-pressed', String(!unpin));
  showPinned();
}

document.getElementById('shake').addEventListener('click', () => setBoard(shake()));
document.getElementById('clear').addEventListener('click', () => {
  setBoard(Array(16).fill(''));
  inputs[0].focus();
});

setBoard(shake());
try {
  const res = await fetch(new URL('../data/words.txt', import.meta.url));
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  words = loadWords(await res.text());
  statusEl.textContent = `${words.length.toLocaleString()} words loaded`;
  update();
} catch (e) {
  statusEl.textContent = `Could not load dictionary: ${e.message}`;
}
