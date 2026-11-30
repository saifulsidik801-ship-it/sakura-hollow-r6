function fmtTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
}

function get(id) { return document.getElementById(id); }

export function updatePetalCounter(collected) {
  const el = get('petalCounter');
  if (el) el.textContent = '🌸 ' + collected + ' / 9';
}

export function updateTimer(secondsLeft) {
  const el = get('timer');
  if (el) el.textContent = fmtTime(secondsLeft);
}

export function updateObjective() {
  const el = get('objective');
  if (el) el.textContent = 'Collect 9 sakura petals';
}

export function updateGravityLabel(flipped) {
  const el = get('gravityLabel');
  if (el) el.textContent = flipped ? 'FLIPPED' : 'NORMAL';
}

export function updateControls() {
  const el = get('controls');
  if (el) el.textContent = 'WASD move  Mouse look  Space jump  F/G flip gravity  LClick break  RClick place  R restart';
}

export function setTitleOverlay(visible) {
  const el = get('titleOverlay');
  if (!el) return;
  el.style.display = visible ? 'flex' : 'none';
  if (visible) {
    el.innerHTML = '<div style="text-align:center"><div>Sakura Hollow</div><div style="font-size:18px;margin-top:8px;opacity:.9">Collect 9 sakura petals before time runs out</div><div style="font-size:20px;margin-top:24px">Click to play</div></div>';
  }
}

export function setWinOverlay(visible, timeLeft) {
  const el = get('winOverlay');
  if (!el) return;
  el.style.display = visible ? 'flex' : 'none';
  if (visible) {
    el.innerHTML = '<div style="text-align:center"><div>You Win!</div><div style="font-size:20px;margin-top:12px">Time left: ' + fmtTime(timeLeft) + '</div><div style="font-size:18px;margin-top:12px">Press R to play again</div></div>';
  }
}

function ensureLoseOverlay() {
  let el = get('loseOverlay');
  if (el) return el;
  el = document.createElement('div');
  el.id = 'loseOverlay';
  el.className = 'hud';
  el.style.cssText = 'inset:0;display:none;align-items:center;justify-content:center;font-size:56px;font-weight:700;text-shadow:0 2px 12px rgba(0,0,0,.6);background:rgba(0,0,0,.35);';
  document.body.appendChild(el);
  return el;
}

export function setLoseOverlay(visible, reason) {
  const el = ensureLoseOverlay();
  el.style.display = visible ? 'flex' : 'none';
  if (visible) {
    el.innerHTML = '<div style="text-align:center"><div>Game Over</div><div style="font-size:20px;margin-top:12px">' + (reason || '') + '</div><div style="font-size:18px;margin-top:12px">Press R to retry</div></div>';
  }
}

export function flashPetalCounter() {
  const el = get('petalCounter');
  if (!el) return;
  try { el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 300 }); } catch (e) {}
}

export function initHUD() {
  updateObjective();
  updateControls();
  updatePetalCounter(0);
  updateTimer(600);
  updateGravityLabel(false);
  setTitleOverlay(true);
  setWinOverlay(false, 0);
  setLoseOverlay(false, '');
}
