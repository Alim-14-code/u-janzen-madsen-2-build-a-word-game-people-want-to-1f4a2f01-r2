// main.js — WORDSPIRE game loop + state machine (start / play / end)
// and the ?shot= handling for reproducible screenshots.
// Flow: click touching tiles to trace a word path, ENTER forges it — a
// real word pops its tiles and the tower drops, a fake word fizzles and
// resets the combo. New rows rise from below on a timer; touching the
// danger line ends the run.

import { isValidWord } from "./words.js";
import { makeRng } from "./rng.js";
import {
  createTower, spawnRow, addRow, towerHeight, cellAt, isNeighbour,
  neighboursOf, popCells, wordOf, START_ROWS,
} from "./tower.js";
import { createScoreState, scoreValidWord, fizzle, riseIntervalSeconds, LEVEL_BONUS, LEVEL_EVERY_WORDS } from "./score.js";
import { bindInput, bindTowerClicks } from "./input.js";
import {
  renderTower, renderWordBar, renderHud, renderRunLine, renderNextBar,
  renderDanger, showMessage, shakeWordBar, showOverlay, hideOverlay,
} from "./render.js";
import { shotFromUrl, buildPlayTower, playSelection, seededStartTower } from "./shots.js";

const els = {
  tower: document.getElementById("tower"),
  danger: document.getElementById("dangerLine"),
  wordText: document.getElementById("wordText"),
  wordValid: document.getElementById("wordValid"),
  forgeBtn: document.getElementById("forgeBtn"),
  clearBtn: document.getElementById("clearBtn"),
  msg: document.getElementById("msg"),
  score: document.getElementById("score"),
  level: document.getElementById("level"),
  combo: document.getElementById("combo"),
  comboPill: document.getElementById("comboPill"),
  bestWord: document.getElementById("bestWord"),
  words: document.getElementById("words"),
  bestLine: document.getElementById("bestLine"),
  lastWords: document.getElementById("lastWords"),
  nextBar: document.getElementById("nextBar"),
  nextSecs: document.getElementById("nextSecs"),
  overlay: document.getElementById("overlay"),
  startBtn: document.getElementById("startBtn"),
  againBtn: document.getElementById("againBtn"),
  endStats: document.getElementById("endStats"),
};

let mode = "start"; // "start" | "play" | "end"
let state = createScoreState();
let tower = createTower();
let rng = makeRng((Math.random() * 1e9) | 0);
let selection = [];
let riseTimer = 0;
let riseInterval = riseIntervalSeconds(1);
let lastTime = 0;
let shotStatic = false;

function currentWord() {
  return wordOf(tower, selection);
}

function refreshWordBar() {
  const word = currentWord();
  renderWordBar(els.wordText, els.wordValid, word, word.length >= 3 && isValidWord(word));
}

function clickTile(r, c) {
  if (mode !== "play") return;
  const cell = cellAt(tower, r, c);
  if (!cell) return;
  const pos = { r, c };
  if (selection.length === 0) {
    selection = [pos];
  } else {
    const idx = selection.findIndex((p) => p.r === r && p.c === c);
    if (idx >= 0) {
      // Clicking the last tile undoes one step; clicking an earlier tile
      // in the path backs the path up to end at that tile.
      if (idx === selection.length - 1) selection.pop();
      else selection = selection.slice(0, idx + 1);
    } else if (isNeighbour(selection[selection.length - 1], pos)) {
      selection.push(pos);
    } else {
      // A far tile restarts the path from there.
      selection = [pos];
    }
  }
  refreshWordBar();
  renderTower(els.tower, tower, selection);
}

function undoStep() {
  if (mode !== "play" || selection.length === 0) return;
  selection.pop();
  refreshWordBar();
  renderTower(els.tower, tower, selection);
}

function clearSelection() {
  if (mode !== "play") return;
  selection = [];
  refreshWordBar();
  renderTower(els.tower, tower, selection);
}

function forgeWord() {
  if (mode !== "play") return;
  const word = currentWord();
  if (word.length < 3) {
    showMessage(els.msg, "Need at least 3 letters in the path to forge!", true);
    shakeWordBar(els.wordText);
    return;
  }
  if (!isValidWord(word)) {
    fizzle(state);
    showMessage(els.msg, `✗ “${word.toUpperCase()}” is not a word — combo reset!`, true);
    shakeWordBar(els.wordText);
    selection = [];
    refreshWordBar();
    renderTower(els.tower, tower, selection);
    renderHud(els, state);
    renderRunLine(els, state);
    return;
  }
  // A bomb tile in the word blasts its neighbours too.
  const popSet = new Map(selection.map((p) => [`${p.r},${p.c}`, p]));
  let bombs = 0;
  for (const p of selection) {
    const cell = cellAt(tower, p.r, p.c);
    if (cell && cell.bomb) {
      bombs++;
      for (const n of neighboursOf(tower, p)) {
        const key = `${n.r},${n.c}`;
        if (!popSet.has(key)) popSet.set(key, { r: n.r, c: n.c });
      }
    }
  }
  const popped = popCells(tower, [...popSet.values()]);
  const beforeLevel = state.level;
  const points = scoreValidWord(state, word, popped);
  const bombNote = bombs > 0 ? ` 💣 blast cleared ${popped.length - selection.length} extra tiles!` : "";
  const levelNote = state.level > beforeLevel
    ? ` LEVEL UP to ${state.level} — the tower rises faster! (+${LEVEL_BONUS} bonus)`
    : "";
  showMessage(els.msg, `✓ “${word.toUpperCase()}” forged! +${points} points — combo ×${state.comboMultiplier}${bombNote}${levelNote}`, false);
  selection = [];
  refreshWordBar();
  renderTower(els.tower, tower, selection);
  renderHud(els, state);
  renderRunLine(els, state);
  riseInterval = riseIntervalSeconds(state.level);
}

function startGame() {
  state = createScoreState();
  rng = makeRng((Math.random() * 1e9) | 0);
  tower = seededStartTower(rng, 1);
  selection = [];
  riseTimer = 0;
  riseInterval = riseIntervalSeconds(1);
  shotStatic = false;
  mode = "play";
  hideOverlay(els.overlay);
  renderTower(els.tower, tower, selection);
  refreshWordBar();
  renderHud(els, state);
  renderRunLine(els, state);
  renderDanger(els.danger, towerHeight(tower));
  renderNextBar(els.nextBar, els.nextSecs, 0, riseInterval);
  showMessage(els.msg, "Click touching tiles to spell a word — forge before the tower rises!", false);
  lastTime = performance.now();
}

function endGame() {
  mode = "end";
  renderHud(els, state);
  renderRunLine(els, state);
  showOverlay(els.overlay, els.endStats, els.startBtn, els.againBtn, "end", state);
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000 || 0);
  lastTime = now;
  if (mode === "play" && !shotStatic) {
    riseTimer += dt;
    if (riseTimer >= riseInterval) {
      riseTimer = 0;
      const overflow = addRow(tower, spawnRow(tower, rng, state.level));
      renderDanger(els.danger, towerHeight(tower));
      if (overflow) {
        showMessage(els.msg, "The tower touched the danger line!", true);
        renderTower(els.tower, tower, selection);
        endGame();
        requestAnimationFrame(frame);
        return;
      }
      showMessage(els.msg, "A new row rises from below — keep forging!", false);
    }
    renderNextBar(els.nextBar, els.nextSecs, riseTimer / riseInterval, riseInterval - riseTimer);
    renderTower(els.tower, tower, selection);
  }
  requestAnimationFrame(frame);
}

// ---- deterministic screenshot states (?shot=start|play|end&seed=1) ----
function applyShot() {
  const { shot, seed } = shotFromUrl();
  if (!shot) return false;
  if (shot === "start") {
    showOverlay(els.overlay, els.endStats, els.startBtn, els.againBtn, "start", state);
    return true;
  }
  if (shot === "play") {
    tower = buildPlayTower();
    rng = makeRng(seed);
    selection = playSelection();
    state.score = 145;
    state.level = 2;
    state.combo = 2;
    state.comboMultiplier = 3;
    state.wordsForged = 4;
    state.bestWord = "BRAVE";
    state.bestWordScore = 58;
    state.longestCombo = 2;
    state.lastWords = ["BRAVE +58", "STONE +41"];
    riseInterval = riseIntervalSeconds(2);
    riseTimer = riseInterval * 0.5;
    mode = "play";
    shotStatic = true;
    hideOverlay(els.overlay);
    renderTower(els.tower, tower, selection);
    refreshWordBar();
    renderHud(els, state);
    renderRunLine(els, state);
    renderDanger(els.danger, towerHeight(tower));
    renderNextBar(els.nextBar, els.nextSecs, 0.5, riseInterval * 0.5);
    showMessage(els.msg, `“TOWER” is ready — press ENTER to forge it!`, false);
    return true;
  }
  if (shot === "end") {
    state.score = 612;
    state.level = 5;
    state.wordsForged = 11;
    state.bestWord = "WIZARD";
    state.bestWordScore = 104;
    state.longestCombo = 5;
    mode = "end";
    renderHud(els, state);
    renderRunLine(els, state);
    showOverlay(els.overlay, els.endStats, els.startBtn, els.againBtn, "end", state);
    return true;
  }
  return false;
}

bindInput({
  onConfirm: () => {
    if (mode === "start" || mode === "end") startGame();
    else forgeWord();
  },
  onUndo: undoStep,
  onClear: clearSelection,
});
bindTowerClicks(els.tower, clickTile);
els.forgeBtn.addEventListener("click", forgeWord);
els.clearBtn.addEventListener("click", clearSelection);
els.startBtn.addEventListener("click", startGame);
els.againBtn.addEventListener("click", startGame);

renderHud(els, state);
renderRunLine(els, state);
const isShot = applyShot();
if (!isShot) showOverlay(els.overlay, els.endStats, els.startBtn, els.againBtn, "start", state);
requestAnimationFrame(frame);
