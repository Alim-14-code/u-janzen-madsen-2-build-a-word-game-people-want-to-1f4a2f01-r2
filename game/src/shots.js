// shots.js — deterministic ?shot= states so screenshots are reproducible.
// ?shot=start&seed=1 → the start / how-to-play screen.
// ?shot=play&seed=1  → a mid-round scene: a 7-row tower with the path
//                       T-O-W-E-R selected, score 145, combo ×3, level 2.
// ?shot=end&seed=1   → the game-over screen with final stats.
// The play tower is hand-built (not random) so the TOWER path is exact.

import { createTower, spawnRow } from "./tower.js";
import { LETTER_VALUES } from "./words.js";

// Hand-built play tower, top row first. The TOWER path runs:
// T(5,1) → O(5,2) → W(4,2) → E(4,3) → R(3,3).
const PLAY_ROWS = [
  "sunlite",
  "artpoed",
  "magical",
  "kinread",
  "abwesty",
  "gtonesa",
  "bravely",
];
const PLAY_GOLDEN = ["5,1"]; // the T of TOWER is golden (double value)
const PLAY_BOMB = ["2,2"]; // the G of MAGIC is a bomb tile

export function shotFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return {
    shot: params.get("shot"),
    seed: Number(params.get("seed") || "1"),
  };
}

export function buildPlayTower() {
  const tower = createTower();
  for (const line of PLAY_ROWS) {
    const row = [];
    for (const ch of line) {
      row.push({
        id: tower.nextId++,
        ch,
        golden: false,
        bomb: false,
        value: LETTER_VALUES[ch] || 1,
      });
    }
    tower.rows.push(row);
  }
  for (const key of PLAY_GOLDEN) {
    const [r, c] = key.split(",").map(Number);
    tower.rows[r][c].golden = true;
  }
  for (const key of PLAY_BOMB) {
    const [r, c] = key.split(",").map(Number);
    tower.rows[r][c].bomb = true;
  }
  return tower;
}

// The selected TOWER path, in order.
export function playSelection() {
  return [
    { r: 5, c: 1 },
    { r: 5, c: 2 },
    { r: 4, c: 2 },
    { r: 4, c: 3 },
    { r: 3, c: 3 },
  ];
}

// A fresh seeded tower for a real game start (4 starting rows).
export function seededStartTower(rng, level) {
  const tower = createTower();
  for (let i = 0; i < 4; i++) tower.rows.push(spawnRow(tower, rng, level));
  return tower;
}
