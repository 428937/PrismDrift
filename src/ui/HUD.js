import { hueFromScore, hslToCss } from '../graphics/ColorUtils.js';

export class HUD {
  constructor(container) {
    this.container = container;
    this.element = document.createElement('div');
    this.element.className = 'hud hidden';
    this.element.innerHTML = `
      <div class="hud-top">
        <div class="brand-mark">PRISM <span>DRIFT</span></div>
        <div class="hud-stat"><small>SCORE</small><strong data-score>000000</strong></div>
        <div class="hud-stat"><small>TIME</small><strong data-time>00:00</strong></div>
      </div>
      <div class="hud-bottom">
        <div class="health" data-health></div>
        <div class="speed-wrap"><span>SPEED</span><div class="speed-track"><i data-speed></i></div></div>
        <div class="hud-hint">A / D MOVE · W / S PITCH · SPACE BOOST · P PAUSE</div>
      </div>`;
    container.append(this.element);
    this.score = this.element.querySelector('[data-score]');
    this.time = this.element.querySelector('[data-time]');
    this.health = this.element.querySelector('[data-health]');
    this.speed = this.element.querySelector('[data-speed]');
    this.health.innerHTML = '<i></i><i></i><i></i>';
  }

  show(visible) {
    this.element.classList.toggle('hidden', !visible);
  }

  update({ score, elapsed, health, speed }) {
    this.score.textContent = String(score).padStart(6, '0');
    this.time.textContent = `${String(Math.floor(elapsed / 60)).padStart(2, '0')}:${String(Math.floor(elapsed % 60)).padStart(2, '0')}`;
    [...this.health.children].forEach((heart, index) => heart.classList.toggle('lost', index >= health));
    this.speed.style.width = `${Math.min(speed / 70, 1) * 100}%`;
    this.speed.style.background = hslToCss(hueFromScore(score));
  }

  dispose() {
    this.element.remove();
  }
}
