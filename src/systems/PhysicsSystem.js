import { CONFIG } from '../utils/Config.js';
import { clamp } from '../utils/MathUtils.js';

export class PhysicsSystem {
  constructor() {
    this.elapsed = 0;
    this.speed = CONFIG.player.speed;
  }

  update(delta, player, input) {
    this.elapsed += delta;
    const boost = input.boost ? CONFIG.player.boostMultiplier : 1;
    this.speed = Math.min(CONFIG.difficulty.maximumSpeed, CONFIG.player.speed + this.elapsed * CONFIG.difficulty.speedGain) * boost;
    player.update(delta, input);
    return this.speed;
  }

  getSpawnInterval() {
    return Math.max(CONFIG.spawn.minimumInterval, CONFIG.spawn.initialInterval - this.elapsed * CONFIG.difficulty.spawnGain);
  }

  reset() {
    this.elapsed = 0;
    this.speed = CONFIG.player.speed;
  }

  getProgress() {
    return clamp(this.elapsed / 180, 0, 1);
  }
}
