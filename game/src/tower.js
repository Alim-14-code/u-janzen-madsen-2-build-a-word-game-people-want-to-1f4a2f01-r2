// tower.js — the WORDSPIRE tower: a grid of letter tiles that rises from
// below. Rows are stored top-first (row 0 is the top). A new row is pushed
// at the bottom; when the tower is already MAX_ROWS tall the new row has
// nowhere to go and the game is over. Forging a word pops its tiles and
// gravity drops everything above into the gaps.

import { LETTER_VALUES } from "./words.js";

export const COLS = 7;
export const MAX_ROWS = 10;
export const START_ROWS = 4;

// Weighted letter frequencies so common letters appear more often.
const FREQUENCY = "aaaaaaaaabbccddeeeeeeeeeeeeefggghhiiiiiiiiiijkllllmmnnnnnnooooooooppqrrrrrrssssttttttuuuuvvwwxyyz";
const VOWELS = "aeiou";

export function randomLetter(rng) {
  return FREQUENCY[Math.floor(rng() * FREQUENCY.length)];
}

export function createTower() {
  return { rows: [], nextId: 1 };
}

function makeTile(tower, ch, rng, level) {
  const golden = rng() < 0.1;
  const bomb = !golden && level >= 2 && rng() < 0.04;
  return {
    id: tower.nextId++,
    ch,
    golden,
    bomb,
    value: LETTER_VALUES[ch] || 1,
  };
}

// One full row of 7 tiles. At least 2 vowels so words stay spellable;
// at most one bomb per row, never golden and bomb on the same tile.
export function spawnRow(tower, rng, level) {
  const row = [];
  let vowels = 0;
  let bombs = 0;
  for (let c = 0; c < COLS; c++) {
    const wantVowel = vowels < 2 && c >= COLS - 2;
    const ch = wantVowel
      ? VOWELS[Math.floor(rng() * VOWELS.length)]
      : randomLetter(rng);
    if (VOWELS.includes(ch)) vowels++;
    const tile = makeTile(tower, ch, rng, level);
    if (tile.bomb) {
      if (bombs >= 1) tile.bomb = false;
      else bombs++;
    }
    row.push(tile);
  }
  return row;
}

// Push a row at the bottom. Returns true when the tower overflowed.
export function addRow(tower, row) {
  tower.rows.push(row);
  return tower.rows.length > MAX_ROWS;
}

export function towerHeight(tower) {
  return tower.rows.length;
}

// The cell at (r, c), or null when empty / out of bounds.
export function cellAt(tower, r, c) {
  if (r < 0 || c < 0 || c >= COLS) return null;
  const row = tower.rows[r];
  return row ? row[c] : null;
}

// Are two positions neighbours (8 directions, not the same cell)?
export function isNeighbour(a, b) {
  return (
    a.r !== b.r || a.c !== b.c
  ) && Math.abs(a.r - b.r) <= 1 && Math.abs(a.c - b.c) <= 1;
}

// All 8 neighbours of a position that hold a tile.
export function neighboursOf(tower, pos) {
  const out = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const cell = cellAt(tower, pos.r + dr, pos.c + dc);
      if (cell) out.push({ r: pos.r + dr, c: pos.c + dc, cell });
    }
  }
  return out;
}

// Pop the tiles at the given positions, then let gravity drop everything
// above into the gaps and drop fully-empty rows off the top.
// Returns the popped tiles (with their positions) for scoring.
export function popCells(tower, positions) {
  const popped = [];
  const key = (p) => `${p.r},${p.c}`;
  const wanted = new Set(positions.map(key));
  for (const p of positions) {
    const cell = cellAt(tower, p.r, p.c);
    if (cell) popped.push({ ...p, cell });
  }
  for (let r = 0; r < tower.rows.length; r++) {
    for (let c = 0; c < COLS; c++) {
      if (wanted.has(key({ r, c }))) tower.rows[r][c] = null;
    }
  }
  // Gravity, column by column: compact non-null cells to the bottom.
  for (let c = 0; c < COLS; c++) {
    const stack = [];
    for (let r = tower.rows.length - 1; r >= 0; r--) {
      const cell = tower.rows[r][c];
      if (cell) stack.push(cell);
    }
    for (let r = tower.rows.length - 1, i = 0; r >= 0; r--, i++) {
      tower.rows[r][c] = stack[i] || null;
    }
  }
  // Drop rows that are now entirely empty (they sit at the top).
  while (tower.rows.length > 0 && tower.rows[0].every((cell) => cell === null)) {
    tower.rows.shift();
  }
  return popped;
}

// The word spelled by an ordered list of positions.
export function wordOf(tower, positions) {
  let word = "";
  for (const p of positions) {
    const cell = cellAt(tower, p.r, p.c);
    if (!cell) return "";
    word += cell.ch;
  }
  return word;
}
