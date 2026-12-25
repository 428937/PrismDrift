import { CONFIG } from '../utils/Config.js';

export class CollisionSystem {
  constructor() { this.reset(); }

  update(delta, player, entities, reach = 2) {
    this.hitCooldown = Math.max(0, this.hitCooldown - delta);
    const events = [];
    const ship = player.position;
    for (const entity of entities) {
      if (entity.collected) continue;
      const p = (entity.group ?? entity.mesh).position;
      const dz = Math.max(entity.previousZ ?? p.z, Math.min(ship.z, p.z)) - ship.z;
      const x = Math.abs(p.x - ship.x);
      const y = Math.abs(p.y - ship.y);
      const pickup = entity.kind === 'crystal';
      const radius = pickup ? reach : entity.radius + 0.78;
      const beam = CONFIG.barrier;
      const touches = entity.kind === 'barrier'
        ? x <= beam.width / 2 + 1 && y <= beam.height / 2 + 0.42 && Math.abs(dz) <= beam.depth / 2 + 1
        : x*x + y*y + dz*dz <= radius*radius;
      if (!touches) continue;
      if (pickup) {
        entity.collected = true;
        events.push({ type: 'collect', entity });
      } else if (!this.hitCooldown) {
        events.push({ type: 'hit', entity });
        this.hitCooldown = CONFIG.player.hitCooldown;
      }
    }
    return events;
  }

  reset() { this.hitCooldown = 0; }
}
