export class HUD {
  constructor(root) {
    this.element = document.createElement('div');
    this.element.className = 'hud hidden';
    this.element.innerHTML = `<div class="hud-top"><div>SCORE<strong></strong></div>
      <div class="sector"><b></b><progress max="1"></progress></div><div>TIME<strong></strong></div></div>
      <output></output><div class="hud-bottom"><div>HULL<strong></strong></div>
      <div>GEMS<strong></strong></div><div>BOOST<progress max="100"></progress><small></small></div></div>`;
    root.append(this.element);
    this.stats = this.element.querySelectorAll('strong');
    this.bars = this.element.querySelectorAll('progress');
  }

  show(visible) { this.element.classList.toggle('hidden', !visible); }

  update(run, physics) {
    const t = Math.floor(physics.elapsed);
    const values = [String(run.score).padStart(6,'0'), Math.floor(t/60) + ':' + String(t%60).padStart(2,'0'),
      '▰'.repeat(run.health) + '▱'.repeat(3-run.health) + (run.shield ? ' + SHIELD' : ''),
      run.count + '  ×' + Math.max(run.chain,1)];
    this.stats.forEach((item,i) => { item.textContent = values[i]; });
    this.element.querySelector('b').textContent = (run.level+1) + ' / ' + run.sector[0];
    this.bars[0].value = run.progress / run.sector[2];
    this.bars[1].value = run.energy;
    this.element.querySelector('small').textContent = run.locked ? 'RECHARGING' : Math.round(physics.speed) + ' m/s';
    this.element.querySelector('output').textContent = run.noticeTime > 0 ? run.notice : '';
    this.element.style.setProperty('--tone',run.sector[1]);
    this.element.style.boxShadow = run.flash ? 'inset 0 0 80px #ff365688' : '';
  }

  dispose() { this.element.remove(); }
}
