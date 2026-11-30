export function stageShot(name, ctx) {
  const { camera, player, setFlipped, hud } = ctx;
  if (player && player.group) player.group.visible = (name !== 'title');

  if (name === 'title') {
    if (player && typeof player.reset === 'function') player.reset();
    camera.position.set(30, 12, 30);
    camera.lookAt(0, 10, 0);
    if (hud) { hud.showTitle(); hud.hideWin(); hud.hideLose(); hud.updatePetals(0); hud.updateTimer(600); hud.updateGravity(false); }
  } else if (name === 'play') {
    if (player && typeof player.reset === 'function') player.reset();
    // place player further back along the path extension
    if (player && player.position) { player.position.set(0, 3, 20); }
    if (player && player.group) { player.group.position.set(0, 3, 20); }
    camera.position.set(0, 6, 27);
    camera.lookAt(0, 12, 0);
    if (hud) { hud.hideTitle(); hud.hideWin(); hud.hideLose(); hud.updatePetals(0); hud.updateTimer(600); hud.updateGravity(false); }
  } else if (name === 'flip') {
    if (player && typeof player.reset === 'function') player.reset();
    if (typeof setFlipped === 'function') setFlipped(true);
    camera.position.set(0, -28, 18);
    camera.lookAt(0, -2, 0);
    if (hud) { hud.hideTitle(); hud.hideWin(); hud.hideLose(); hud.updatePetals(0); hud.updateTimer(600); hud.updateGravity(true); }
  } else if (name === 'hunt') {
    if (player && typeof player.reset === 'function') player.reset();
    if (typeof setFlipped === 'function') setFlipped(false);
    camera.position.set(10, 6, 18);
    camera.lookAt(0, 12, 0);
    if (hud) { hud.hideTitle(); hud.hideWin(); hud.hideLose(); hud.updatePetals(0); hud.updateTimer(600); hud.updateGravity(false); }
  }
}
