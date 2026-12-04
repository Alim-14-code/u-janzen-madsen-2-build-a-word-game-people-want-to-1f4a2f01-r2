// input.js — keyboard + mouse input for WORDSPIRE.
// Mouse: clicking a tower tile selects it (or undoes the last step, or
// restarts the path from that tile). Keys: Enter forges, Backspace undoes
// one step, Escape clears the path, Space/Enter starts the game.

export function bindInput(handlers) {
  const onKey = (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (key === "Enter" || key === " ") {
      event.preventDefault();
      handlers.onConfirm();
      return;
    }
    if (key === "Backspace") {
      event.preventDefault();
      handlers.onUndo();
      return;
    }
    if (key === "Escape") {
      handlers.onClear();
    }
  };
  document.addEventListener("keydown", onKey);
  return () => document.removeEventListener("keydown", onKey);
}

// Clicking a tower tile. Tiles carry data-r / data-c, so one delegated
// listener on the tower container is enough.
export function bindTowerClicks(towerEl, onTile) {
  const onClick = (event) => {
    const tile = event.target.closest(".tile");
    if (!tile) return;
    onTile(Number(tile.dataset.r), Number(tile.dataset.c));
  };
  towerEl.addEventListener("click", onClick);
  return () => towerEl.removeEventListener("click", onClick);
}
