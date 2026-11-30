import * as THREE from 'three';

// Create the WebGL renderer sized to the window.
export function createRenderer() {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = false;
  return renderer;
}

export function setupScene(scene, textures) {
  scene.background = new THREE.Color(0xffb08a);
  scene.fog = new THREE.Fog(0xffb08a, 28, 90);

  const ambient = new THREE.AmbientLight(0xffd9b3, 0.55);
  scene.add(ambient);

  const sun = new THREE.DirectionalLight(0xff8a5c, 1.1);
  sun.position.set(40, 50, 30);
  scene.add(sun);

  const hemi = new THREE.HemisphereLight(0xffc09a, 0x4a3a5a, 0.35);
  scene.add(hemi);

  // sky backdrop sphere
  const skyGeo = new THREE.SphereGeometry(300, 32, 16);
  const skyMat = new THREE.MeshBasicMaterial({
    map: textures.sky || null,
    color: textures.sky ? 0xffffff : 0xffb08a,
    side: THREE.BackSide,
    fog: false,
    depthWrite: false,
  });
  const sky = new THREE.Mesh(skyGeo, skyMat);
  scene.add(sky);

  return { sun, ambient, sky };
}

export function handleResize(camera, renderer) {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}
