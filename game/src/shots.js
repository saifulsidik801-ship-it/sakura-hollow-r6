export function stageShot(name, game) {
  const { camera, player, hud } = game;
  window.__shotMode = true;

  player.reset();
  player.flipped = false;
  hud.updateGravityLabel(false);
  hud.updatePetalCounter(0);
  hud.updateTimer(600);
  hud.setWinOverlay(false, 0);
  hud.setLoseOverlay(false, '');
  hud.setTitleOverlay(false);

  const setPose = (pos, yaw, flipped) => {
    player.position.set(pos.x, pos.y, pos.z);
    player.yaw = yaw;
    player.flipped = flipped;
    player.group.position.copy(player.position);
    player.group.rotation.set(flipped ? Math.PI : 0, yaw, 0);
  };

  if (name === 'title') {
    setPose({ x: 0, y: 1, z: 18 }, 0, false);
    camera.position.set(14, 3, 22);
    camera.lookAt(0, 5, 0);
    hud.setTitleOverlay(true);
  } else if (name === 'play') {
    setPose({ x: 0, y: 1, z: 16 }, Math.PI, false);
    camera.position.set(0, 2.6, 20);
    camera.lookAt(0, 2.6, 0);
    hud.setTitleOverlay(false);
  } else if (name === 'flip') {
    setPose({ x: 0, y: -9, z: 0 }, 0, true);
    camera.position.set(0, -22, 0);
    camera.lookAt(0, -8, 0);
    hud.updateGravityLabel(true);
    hud.setTitleOverlay(false);
  } else if (name === 'hunt') {
    const yaw = Math.atan2(10, 8);
    setPose({ x: -10, y: 1, z: -8 }, yaw, false);
    camera.position.set(-12, 1.4, -10);
    camera.lookAt(0, 4, 0);
    hud.setTitleOverlay(false);
  }

  camera.updateProjectionMatrix();
}

export default stageShot;
