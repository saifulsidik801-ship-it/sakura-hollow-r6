import * as THREE from 'three';

export class Particles {
  constructor(scene) {
    this.scene = scene;

    // Petal quads
    const petalGeo = new THREE.PlaneGeometry(0.18, 0.18);
    const petalMat = new THREE.MeshBasicMaterial({
      color: 0xffb7c5,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    });
    this.petalMesh = new THREE.InstancedMesh(petalGeo, petalMat, 300);
    this.petalMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(this.petalMesh);

    this.petals = new Array(300);
    for (let i = 0; i < 300; i++) {
      this.petals[i] = {
        x: (Math.random() - 0.5) * 60,
        y: Math.random() * 40 + 5,
        z: (Math.random() - 0.5) * 60,
        vx: (Math.random() - 0.5) * 0.6,
        vz: (Math.random() - 0.5) * 0.6,
        spin: (Math.random() - 0.5) * 2.5,
        rot: Math.random() * Math.PI * 2,
        speed: 0.6 + Math.random() * 0.9,
      };
    }

    // Fireflies
    const ffGeo = new THREE.PlaneGeometry(0.07, 0.07);
    const ffMat = new THREE.MeshBasicMaterial({
      color: 0xffcc66,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.ffMesh = new THREE.InstancedMesh(ffGeo, ffMat, 80);
    this.ffMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(this.ffMesh);

    this.fireflies = new Array(80);
    for (let i = 0; i < 80; i++) {
      this.fireflies[i] = {
        x: (Math.random() - 0.5) * 50,
        y: Math.random() * 16 - 2,
        z: (Math.random() - 0.5) * 50,
        phase: Math.random() * Math.PI * 2,
        speed: 0.6 + Math.random() * 1.6,
        sway: 0.3 + Math.random() * 0.5,
      };
    }

    // Reusable scratch objects (no per-frame allocations).
    this._m = new THREE.Matrix4();
    this._q = new THREE.Quaternion();
    this._v = new THREE.Vector3();
    this._s = new THREE.Vector3(1, 1, 1);
    this._axis = new THREE.Vector3(0, 1, 0);

    // Burst particles (pink)
    const burstGeo = new THREE.PlaneGeometry(0.12, 0.12);
    const burstMat = new THREE.MeshBasicMaterial({ color: 0xff66aa, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    this.burstMesh = new THREE.InstancedMesh(burstGeo, burstMat, 128);
    this.burstMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(this.burstMesh);
    this.bursts = [];
  }

  burst(x, y, z) {
    for (let i = 0; i < 18; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 1.5 + Math.random() * 2.5;
      this.bursts.push({
        x, y, z,
        vx: Math.cos(a) * sp,
        vy: (Math.random() - 0.3) * 3,
        vz: Math.sin(a) * sp,
        life: 0.7 + Math.random() * 0.4,
        age: 0,
      });
    }
    if (this.bursts.length > 120) this.bursts.splice(0, this.bursts.length - 120);
  }

  update(delta, gravityFlipped) {
    const dir = gravityFlipped ? 1 : -1;
    const m = this._m;
    const q = this._q;
    const v = this._v;
    const axis = this._axis;

    // Petals
    for (let i = 0; i < this.petals.length; i++) {
      const p = this.petals[i];
      p.x += p.vx * delta;
      p.z += p.vz * delta;
      p.y += dir * p.speed * delta;
      p.rot += p.spin * delta;
      p.x += Math.sin(p.y * 0.35 + i) * 0.012;

      if (!gravityFlipped && p.y < -22) {
        p.y = 38 + Math.random() * 6;
        p.x = (Math.random() - 0.5) * 60;
        p.z = (Math.random() - 0.5) * 60;
      } else if (gravityFlipped && p.y > 42) {
        p.y = -18 - Math.random() * 6;
        p.x = (Math.random() - 0.5) * 60;
        p.z = (Math.random() - 0.5) * 60;
      }
      if (p.x > 34) p.x = -33;
      if (p.x < -34) p.x = 33;
      if (p.z > 34) p.z = -33;
      if (p.z < -34) p.z = 33;

      q.setFromAxisAngle(axis, p.rot);
      v.set(p.x, p.y, p.z);
      this._s.set(1, 1, 1);
      m.compose(v, q, this._s);
      this.petalMesh.setMatrixAt(i, m);
    }
    this.petalMesh.instanceMatrix.needsUpdate = true;

    // Fireflies
    for (let i = 0; i < this.fireflies.length; i++) {
      const f = this.fireflies[i];
      f.phase += delta * f.speed;
      const pulse = 0.5 + 0.5 * Math.sin(f.phase);
      const s = 0.55 + 0.45 * pulse;
      f.x += Math.sin(f.phase * 0.7) * this.fireflies[i].sway * delta * 0.4;
      f.z += Math.cos(f.phase * 0.9) * this.fireflies[i].sway * delta * 0.4;
      f.y += Math.sin(f.phase * 0.5) * 0.02;

      q.identity();
      v.set(f.x, f.y, f.z);
      this._s.set(s, s, s);
      m.compose(v, q, this._s);
      this.ffMesh.setMatrixAt(i, m);
    }
    this.ffMesh.instanceMatrix.needsUpdate = true;

    // Burst update
    const bm = this.burstMesh;
    let bi = 0;
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i];
      b.age += delta;
      if (b.age >= b.life) { this.bursts.splice(i, 1); continue; }
      b.x += b.vx * delta;
      b.y += b.vy * delta;
      b.z += b.vz * delta;
      b.vy -= (gravityFlipped ? -1 : 1) * 6 * delta;
      const s = 1 - b.age / b.life;
      const m = this._m;
      const q = this._q;
      const v = this._v;
      q.identity();
      v.set(b.x, b.y, b.z);
      this._s.set(s, s, s);
      m.compose(v, q, this._s);
      if (bi < 128) bm.setMatrixAt(bi++, m);
    }
    bm.count = bi;
    bm.instanceMatrix.needsUpdate = true;
  }
}
