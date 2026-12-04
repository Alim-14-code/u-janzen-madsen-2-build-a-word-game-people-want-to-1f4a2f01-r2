// render.js — drawing WORDSPIRE: the tower of letter tiles, the word bar,
// the HUD (score / level / combo / best word / words), the next-row timer
// and the feedback line. The tower is plain DOM tiles positioned each
// frame, anchored to the bottom of its panel; overlays live in index.html.

import { COLS, MAX_ROWS } from "./tower.js";

export const TILE = 52;
export const GAP = 6;
export const CELL = TILE + GAP;

function tileXY(r, c, height) {
  // Rows anchor to the bottom: the tower's last row sits at the floor.
  const rowFromBottom = height - 1 - r;
  return { x: c * CELL, y: (MAX_ROWS - 1 - rowFromBottom) * CELL };
}

export function renderTower(towerEl, tower, selection) {
  const height = tower.rows.length;
  const selected = new Set(selection.map((p) => `${p.r},${p.c}`));
  const seen = new Set();
  for (let r = 0; r < tower.rows.length; r++) {
    for (let c = 0; c < COLS; c++) {
      const cell = tower.rows[r][c];
      if (!cell) continue;
      seen.add(cell.id);
      let tile = towerEl.querySelector(`[data-tile-id="${cell.id}"]`);
      if (!tile) {
        tile = document.createElement("div");
        tile.dataset.tileId = String(cell.id);
        tile.dataset.r = String(r);
        tile.dataset.c = String(c);
        towerEl.appendChild(tile);
      }
      tile.dataset.r = String(r);
      tile.dataset.c = String(c);
      tile.className =
        "tile" +
        (cell.golden ? " gold" : "") +
        (cell.bomb ? " bomb" : "") +
        (selected.has(`${r},${c}`) ? " sel" : "");
      // Letter face + a small corner mark (value, or 💣 for a bomb tile).
      tile.textContent = cell.ch.toUpperCase();
      const sub = document.createElement("span");
      sub.className = "sub";
      sub.textContent = cell.bomb ? "💣" : String(cell.value);
      tile.appendChild(sub);
      const { x, y } = tileXY(r, c, height);
      tile.style.transform = `translate(${x}px, ${y}px)`;
    }
  }
  for (const tile of towerEl.querySelectorAll(".tile")) {
    if (!seen.has(Number(tile.dataset.tileId))) tile.remove();
  }
}

export function renderWordBar(wordTextEl, validEl, word, isValid) {
  wordTextEl.textContent = word.toUpperCase();
  wordTextEl.classList.remove("valid", "invalid");
  if (word.length === 0) {
    validEl.textContent = "pick tiles…";
    return;
  }
  if (word.length < 3) {
    validEl.textContent = `${word.length}/3 letters…`;
    return;
  }
  if (isValid) {
    wordTextEl.classList.add("valid");
    validEl.textContent = "✓ real word — forge it!";
  } else {
    wordTextEl.classList.add("invalid");
    validEl.textContent = "✗ not a word";
  }
}

export function renderHud(els, state) {
  els.score.textContent = String(state.score);
  els.level.textContent = String(state.level);
  els.combo.textContent = "×" + state.comboMultiplier;
  els.comboPill.classList.toggle("hot", state.comboMultiplier > 1);
  els.bestWord.textContent = state.bestWord || "—";
  els.words.textContent = String(state.wordsForged);
}

export function renderRunLine(els, state) {
  els.bestLine.innerHTML =
    `Best word: <b>${state.bestWord || "—"}</b> (${state.bestWordScore} pts)<br>` +
    `Longest combo: <b>${state.longestCombo}</b><br>` +
    `Words forged: <b>${state.wordsForged}</b>`;
  els.lastWords.textContent = state.lastWords.length
    ? "Last forged: " + state.lastWords.join("  •  ")
    : "";
}

export function renderNextBar(nextBarEl, nextSecsEl, frac, secsLeft) {
  nextBarEl.style.width = `${Math.round(frac * 100)}%`;
  nextSecsEl.textContent = `${Math.max(0, secsLeft).toFixed(0)}s`;
}

export function renderDanger(dangerEl, height) {
  dangerEl.classList.toggle("hot", height >= MAX_ROWS - 2);
}

export function showMessage(msgEl, text, isBad) {
  msgEl.textContent = text;
  msgEl.classList.toggle("bad", Boolean(isBad));
}

export function shakeWordBar(wordTextEl) {
  wordTextEl.classList.remove("shake");
  void wordTextEl.offsetWidth;
  wordTextEl.classList.add("shake");
}

export function showOverlay(overlayEl, endStatsEl, startBtn, againBtn, mode, state) {
  overlayEl.classList.add("show");
  if (mode === "start") {
    startBtn.style.display = "inline-block";
    againBtn.style.display = "none";
    endStatsEl.textContent = "";
  } else {
    startBtn.style.display = "none";
    againBtn.style.display = "inline-block";
    endStatsEl.innerHTML =
      `<div class="big">GAME OVER</div>` +
      `The tower touched the danger line.<br>` +
      `Score: <b>${state.score}</b> &nbsp;•&nbsp; Best word: <b>${state.bestWord || "—"}</b> (${state.bestWordScore} pts)<br>` +
      `Words forged: <b>${state.wordsForged}</b> &nbsp;•&nbsp; Longest combo: <b>${state.longestCombo}</b> &nbsp;•&nbsp; Level reached: <b>${state.level}</b>`;
  }
}

export function hideOverlay(overlayEl) {
  overlayEl.classList.remove("show");
}
