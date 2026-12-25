import * as THREE from 'three';
import { CONFIG } from '../utils/Config.js';
import { clamp } from '../utils/MathUtils.js';

const vertices = [
  0, 0.1, -2.8, -0.85, 0, 1.55, 0.85, 0, 1.55,
  0, 0.56, 0.62, -2.15, -0.14, 1.25, -0.72, 0, -0.36,
  2.15, -0.14, 1.25, 0.72, 0, -0.36, 0, -0.44, 1.45
];
const indices = [];
const rim = [0, 5, 4, 1, 2, 6, 7];
rim.forEach((vertex, i) => {
  const next = rim[(i + 1) % rim.length];
  indices.push(3, vertex, next, 8, next, vertex);
});

export class Player {
  constructor(scene, materials) {
    this.group = new THREE.Group();
    this.group.position.set(0, 0, CONFIG.world.playerZ);
    this.position = this.group.position;
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    this.hull = new THREE.Mesh(geometry, materials.ship);
    this.hull.castShadow = true;
    this.hull.receiveShadow = true;
    this.group.add(this.hull);
    this.wingGlow = new THREE.Mesh(new THREE.ConeGeometry(0.34, 1.65, 8), materials.thruster);
    this.wingGlow.rotation.x = Math.PI / 2;
    this.wingGlow.position.z = 2.0;
    this.group.add(this.wingGlow);
    this.leftWing = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.12, 0.8), materials.wing);
    this.leftWing.position.set(-1.15, -0.06, 0.65);
    this.rightWing = this.leftWing.clone();
    this.rightWing.position.x = 1.15;
    this.group.add(this.leftWing, this.rightWing);
    const canopy = new THREE.Mesh(new THREE.OctahedronGeometry(1), materials.wing);
    canopy.scale.set(0.51, 0.45, 1.45);
    canopy.position.set(0, 0.38, -0.18);
    this.group.add(canopy);
    for (const side of [-1,1]) {
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.16,0.32,2.25,6), materials.ship);
      pod.position.set(side * 1.28, 0.06, 0.56);
      pod.rotation.x = -Math.PI/2;
      const fin = new THREE.Mesh(new THREE.ConeGeometry(0.35,1.3,4), materials.wing);
      fin.position.set(side * 1.28, 0.48, 1);
      fin.rotation.z = -side * 0.36;
      const jet = new THREE.Mesh(new THREE.ConeGeometry(0.25,1.3,8), materials.thruster);
      jet.position.set(side*1.28,0.06,2.25);
      jet.rotation.x = Math.PI/2;
      this.group.add(pod,fin,jet);
    }
    scene.add(this.group);
    this.velocity = new THREE.Vector3();
    this.boosting = false;
  }

  update(delta, input) {
    const lateral = Number(input.right) - Number(input.left);
    const vertical = Number(input.up) - Number(input.down);
    this.velocity.x = lateral * this.agility * CONFIG.player.lateralSpeed;
    this.velocity.y = vertical * this.agility * CONFIG.player.pitchSpeed;
    this.position.x = clamp(this.position.x + this.velocity.x * delta, -CONFIG.world.laneLimit, CONFIG.world.laneLimit);
    this.position.y = clamp(this.position.y + this.velocity.y * delta, -3.1, 4.5);
    this.group.rotation.z = THREE.MathUtils.damp(this.group.rotation.z, -lateral * this.agility * CONFIG.player.bank, 7, delta);
    this.group.rotation.x = THREE.MathUtils.damp(this.group.rotation.x, vertical * 0.12, 6, delta);
    this.boosting = input.boost;
    this.wingGlow.scale.setScalar(this.boosting ? 1.35 : 0.8 + Math.sin(performance.now() * 0.012) * 0.12);
  }

  reset() {
    this.position.set(0, 0, CONFIG.world.playerZ);
    this.group.rotation.set(0, 0, 0);
  }

  dispose() {
    this.group.traverse(object => {
      if (object.geometry) object.geometry.dispose();
    });
  }
}
