export class Loop {
  constructor(update, render) {
    this.update = update;
    this.render = render;
    this.previous = 0;
    this.frame = this.frame.bind(this);
    this.running = false;
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.previous = performance.now();
    requestAnimationFrame(this.frame);
  }

  stop() {
    this.running = false;
  }

  frame(now) {
    if (!this.running) return;
    const delta = Math.min((now - this.previous) / 1000, 0.05);
    this.previous = now;
    this.update(delta);
    this.render(delta);
    requestAnimationFrame(this.frame);
  }
}
