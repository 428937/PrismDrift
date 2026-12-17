const easings = {
  linear: value => value,
  easeInOutCubic: value => value < 0.5 ? 4 * value ** 3 : 1 - ((-2 * value + 2) ** 3) / 2,
  easeOutBack: value => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * (value - 1) ** 3 + c1 * (value - 1) ** 2;
  }
};

export class Tween {
  constructor({ from = 0, to = 1, duration = 1, easing = 'linear', onUpdate = () => {}, onComplete = () => {} }) {
    this.from = from;
    this.to = to;
    this.duration = Math.max(duration, 0.0001);
    this.easing = easings[easing] ?? easings.linear;
    this.onUpdate = onUpdate;
    this.onComplete = onComplete;
    this.elapsed = 0;
    this.active = true;
  }

  update(delta) {
    if (!this.active) return;
    this.elapsed = Math.min(this.elapsed + delta, this.duration);
    const progress = this.easing(this.elapsed / this.duration);
    this.onUpdate(this.from + (this.to - this.from) * progress);
    if (this.elapsed >= this.duration) {
      this.active = false;
      this.onComplete();
    }
  }
}

export class TweenGroup {
  constructor() {
    this.items = new Set();
  }

  add(tween) {
    this.items.add(tween);
    return tween;
  }

  update(delta) {
    for (const tween of this.items) {
      tween.update(delta);
      if (!tween.active) this.items.delete(tween);
    }
  }

  clear() {
    this.items.clear();
  }
}
