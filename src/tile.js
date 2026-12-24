// What a board cell should hold after an edit: one letter, "qu", or nothing.
// `typed` is the text just inserted (InputEvent.data), so a keystroke in an
// already filled cell replaces its letter instead of adding a second one.
export function normalizeTile(value, typed) {
  const letters = (s) => String(s ?? '').toLowerCase().replace(/[^a-z]/g, '');
  const v = letters(value);
  if (v === 'q' || v === 'qu') return 'qu';
  if (v.length <= 1) return v;
  const last = (letters(typed) || v).at(-1);
  return last === 'q' ? 'qu' : last;
}
