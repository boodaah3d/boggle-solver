// Classic 16-dice Boggle set; "q" is the Qu face.
const DICE = [
  'aaeegn', 'abbjoo', 'achops', 'affkps', 'aoottw', 'cimotu', 'deilrx', 'delrvy',
  'distty', 'eeghnw', 'eeinsu', 'ehrtvw', 'eiosst', 'elrtty', 'himnqu', 'hlnnrz',
];

/** Shake the dice: returns 16 tiles ("qu" for the Qu face). rng defaults to Math.random. */
export function shake(rng = Math.random) {
  const order = DICE.map((d, i) => [rng(), i]).sort((a, b) => a[0] - b[0]);
  return order.map(([, i]) => {
    const face = DICE[i][Math.floor(rng() * 6)];
    return face === 'q' ? 'qu' : face;
  });
}
