export function createHUD() {
  const petalEl = document.getElementById('petal-count');
  const timerEl = document.getElementById('timer');
  const gravEl = document.getElementById('gravity-label');
  const title = document.getElementById('title-overlay');
  const win = document.getElementById('win-overlay');
  const lose = document.getElementById('lose-overlay');
  const winText = document.getElementById('win-text');
  const winTitle = document.getElementById('win-title');

  function updatePetals(n) {
    if (petalEl) petalEl.textContent = `Petals: ${n} / 9`;
  }
  function updateTimer(sec) {
    if (!timerEl) return;
    const s = Math.max(0, sec);
    const m = Math.floor(s / 60);
    const r = Math.floor(s % 60);
    timerEl.textContent = `${m}:${String(r).padStart(2, '0')}`;
  }
  function updateGravity(flipped) {
    if (gravEl) gravEl.textContent = flipped ? 'GRAVITY: FLIPPED' : 'GRAVITY: NORMAL';
  }
  function showTitle() { if (title) title.classList.remove('hidden'); }
  function hideTitle() { if (title) title.classList.add('hidden'); }
  function showWin(timeUsed) {
    if (winTitle) winTitle.textContent = 'Complete!';
    if (winText) winText.textContent = `Time used: ${timeUsed}`;
    if (win) win.classList.remove('hidden');
  }
  function hideWin() { if (win) win.classList.add('hidden'); }
  function showLose() { if (lose) lose.classList.remove('hidden'); }
  function hideLose() { if (lose) lose.classList.add('hidden'); }
  function hideAllOverlays() { hideTitle(); hideWin(); hideLose(); }

  return { updatePetals, updateTimer, updateGravity, showTitle, hideTitle, showWin, hideWin, showLose, hideLose, hideAllOverlays };
}
