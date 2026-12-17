import * as THREE from 'three';

export class CollisionSystem {
  constructor() {
    this.hitCooldown = 0;
    this.playerSphere = new THREE.Sphere();
    this.entitySphere = new THREE.Sphere();
  }

  update(delta, player, entities) {
    this.hitCooldown = Math.max(0, this.hitCooldown - delta);
    const playerCenter = player.position.clone();
    playerCenter.z -= 0.1;
    this.playerSphere.set(playerCenter, 1.05);
    const events = [];
    for (const entity of entities) {
      const object = entity.mesh ?? entity.group;
      const center = object.position.clone();
      const radius = entity.radius ?? 1;
      this.entitySphere.set(center, radius);
      if (!this.playerSphere.intersectsSphere(this.entitySphere)) continue;
      if (entity.kind === 'crystal') {
        events.push({ type: 'collect', entity });
      } else if (this.hitCooldown === 0) {
        events.push({ type: 'hit', entity });
        this.hitCooldown = 1.1;
      }
    }
    return events;
  }

  reset() {
    this.hitCooldown = 0;
  }
}
