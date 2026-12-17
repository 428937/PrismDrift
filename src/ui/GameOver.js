export class GameOver {
  constructor(container, handlers) {
    this.handlers = handlers;
    this.element = document.createElement('section');
    this.element.className = 'screen-panel hidden';
    container.append(this.element);
  }

  show(score, elapsed, visible = true) {
    this.element.innerHTML = `
      <div class="eyebrow">SIGNAL LOST</div><h2>Run complete</h2>
      <div class="final-score">${String(score).padStart(6, '0')}</div>
      <p class="lead">Survived ${elapsed.toFixed(1)} seconds</p>
      <div class="menu-actions"><button class="primary" data-restart>Run again</button><button data-menu>Return to menu</button></div>`;
    this.element.classList.toggle('hidden', !visible);
    this.element.querySelector('[data-restart]').addEventListener('click', this.handlers.restart);
    this.element.querySelector('[data-menu]').addEventListener('click', this.handlers.menu);
  }

  hide() {
    this.element.classList.add('hidden');
  }

  dispose() {
    this.element.remove();
  }
}
