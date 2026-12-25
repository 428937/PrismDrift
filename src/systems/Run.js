import { ships, sectors, pace, CONFIG } from '../utils/Config.js';

export class Run {
  constructor(settings) {
    this.settings = settings;
    this.ship = ships[settings.ship];
    this.key = 'prism-best-' + settings.mode + '-' + settings.difficulty;
    this.best = Number(globalThis.localStorage?.getItem(this.key)) || 0;
    this.level = this.distance = this.progress = this.points = this.count = 0;
    this.chain = this.timer = this.flash = this.noticeTime = 0;
    this.health = 3;
    this.energy = 100;
    this.shield = this.locked = this.won = false;
    this.say('Collect diamonds • Dodge red beams');
  }

  get sector() { return sectors[this.level % sectors.length]; }
  get score() { return Math.floor(this.distance / 5) + this.points; }

  say(message) {
    this.notice = message;
    this.noticeTime = 1.6;
  }

  step(dt, input) {
    this.timer = Math.max(0, this.timer - dt);
    if (!this.timer) this.chain = 0;
    this.noticeTime -= dt;
    this.flash = Math.max(0, this.flash - dt);
    if (this.energy >= 25) this.locked = false;
    input.boost = input.boost && !this.locked;
    this.energy = Math.max(0, Math.min(100, this.energy + dt * (input.boost ? -this.ship.drain : 12)));
    if (!this.energy) this.locked = true;
    return pace[this.settings.difficulty] * (1 + Math.min(this.level, 6) * 0.065);
  }

  travel(distance) {
    this.progress += distance;
    this.distance += distance;
    if (this.progress < this.sector[2]) return;
    if (this.settings.mode === 'Tour' && this.level === sectors.length - 1) {
      this.won = true;
      return;
    }
    this.progress -= this.sector[2];
    this.level++;
    this.energy = 100;
    this.say('Sector ' + (this.level + 1) + '  /  ' + this.sector[0]);
  }

  collect() {
    this.chain = Math.min(5, this.chain + 1);
    this.timer = 4;
    this.points += this.chain * CONFIG.crystal.value;
    this.energy = Math.min(100, this.energy + 10);
    this.count++;
    if (this.count % 5 === 0) {
      this.shield = true;
      this.say('Shield online');
    } else this.say('+' + this.chain * CONFIG.crystal.value + '  /  ×' + this.chain);
  }

  hit() {
    this.flash = 0.32;
    if (this.shield) {
      this.shield = false;
      this.say('Shield absorbed hit');
      return;
    }
    this.health--;
    this.chain = this.timer = 0;
    this.say('Hull damage');
  }

  save() {
    this.best = Math.max(this.score, this.best);
    localStorage.setItem(this.key, String(this.best));
  }
}
