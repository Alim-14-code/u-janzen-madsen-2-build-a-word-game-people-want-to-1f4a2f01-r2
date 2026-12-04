// score.js — scoring, combo and levels for WORDSPIRE.
// A forged word scores (length squared + letter values) x combo multiplier.
// Golden tiles count double; a bomb's blasted neighbours add their values.
// Consecutive valid words grow the combo; an invalid word resets it.
// Every 5 forged words the level rises and the tower rises faster.

export const LEVEL_EVERY_WORDS = 5;
export const LEVEL_BONUS = 25;

export function createScoreState() {
  return {
    score: 0,
    level: 1,
    combo: 0,
    comboMultiplier: 1,
    wordsForged: 0,
    bestWord: "",
    bestWordScore: 0,
    longestCombo: 0,
    lastWords: [],
  };
}

// Score one valid forged word. `tiles` are the popped tiles (word tiles
// plus any bomb-blasted neighbours), each with {cell:{ch,value,golden}}.
// Returns the points awarded.
export function scoreValidWord(state, word, tiles) {
  const lengthBonus = word.length * word.length;
  let letterSum = 0;
  for (const t of tiles) {
    const base = t.cell.value || 1;
    letterSum += t.cell.golden ? base * 2 : base;
  }
  const points = (lengthBonus + letterSum) * state.comboMultiplier;
  state.score += points;
  state.wordsForged += 1;
  state.combo += 1;
  if (state.combo > state.longestCombo) state.longestCombo = state.combo;
  state.comboMultiplier = 1 + Math.min(state.combo, 8);
  if (points > state.bestWordScore) {
    state.bestWordScore = points;
    state.bestWord = word.toUpperCase();
  }
  state.lastWords.unshift(`${word.toUpperCase()} +${points}`);
  state.lastWords = state.lastWords.slice(0, 3);
  if (state.wordsForged % LEVEL_EVERY_WORDS === 0) {
    state.level += 1;
    state.score += LEVEL_BONUS;
  }
  return points;
}

// A fizzle: invalid word or too short. Combo resets, no points.
export function fizzle(state) {
  state.combo = 0;
  state.comboMultiplier = 1;
}

// Seconds between new rows at this level: 8s, shrinking to a 3.5s floor.
export function riseIntervalSeconds(level) {
  return Math.max(3.5, 8 - (level - 1) * 0.6);
}
