import * as THREE from 'three';
import { CONFIG } from '../utils/Config.js';
import { clamp } from '../utils/MathUtils.js';

const vertices = [
  0, 0.1, -2.8, -0.8, -0.12, 1.5, 0.8, -0.12, 1.5,
  0, 0.55, 0.65, -2.1, -0.08, 1.15, -0.55, -0.05, 0.55,
  2.1, -0.08, 1.15, 0.55, -0.05, 0.55, 0, -0.38, 1.7
];
const indices = [0, 1, 3, 0, 3, 2, 0, 4, 1, 0, 2, 6, 0, 6, 4, 1, 4, 8, 2, 8, 6, 4, 6, 8, 1, 8, 7, 2, 7, 8, 0, 3, 5, 0, 5, 7];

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
    scene.add(this.group);
    this.velocity = new THREE.Vector3();
    this.boosting = false;
  }

  update(delta, input) {
    const lateral = Number(input.right) - Number(input.left);
    const vertical = Number(input.up) - Number(input.down);
    this.velocity.x = lateral * CONFIG.player.lateralSpeed;
    this.velocity.y = vertical * CONFIG.player.pitchSpeed;
    this.position.x = clamp(this.position.x + this.velocity.x * delta, -CONFIG.world.laneLimit, CONFIG.world.laneLimit);
    this.position.y = clamp(this.position.y + this.velocity.y * delta, -3.1, 4.5);
    this.group.rotation.z = THREE.MathUtils.damp(this.group.rotation.z, -lateral * CONFIG.player.bank, 7, delta);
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
