/**
 * Shared panel listing all registered achievements and their unlock state.
 */
export class AchievementsPanel {
  constructor(parent, gameManager) {
    this.gameManager = gameManager;
    this.isOpen = false;

    this.element = document.createElement('section');
    this.element.className = 'ui-panel is-hidden';
    this.element.setAttribute('aria-label', 'Achievements');
    this.element.innerHTML = `
      <div class="ui-panel-header">
        <h2>Achievements</h2>
        <button type="button" class="ui-btn ui-btn-sm" data-close>Close</button>
      </div>
      <div class="ui-panel-body" data-body></div>
    `;

    this.body = this.element.querySelector('[data-body]');
    this.element.querySelector('[data-close]').addEventListener('click', () => this.hide());

    this.unsubscribe = this.gameManager.events.on('player:changed', () => {
      if (this.isOpen) this.render();
    });

    parent.appendChild(this.element);
  }

  render() {
    const all = this.gameManager.achievements.getAll();
    const unlockedCount = all.filter((a) => this.gameManager.achievements.isUnlocked(a.id)).length;

    if (all.length === 0) {
      this.body.innerHTML = `<p class="panel-empty">No achievements registered yet.</p>`;
      return;
    }

    const cards = all
      .map((a) => {
        const unlocked = this.gameManager.achievements.isUnlocked(a.id);
        return `
          <div class="list-card ${unlocked ? 'is-unlocked' : 'is-locked'}">
            <div class="list-card-top">
              <strong>${a.title}</strong>
              <span class="badge ${unlocked ? 'is-done' : ''}">${unlocked ? 'UNLOCKED' : 'LOCKED'}</span>
            </div>
            <p>${a.description || ''}</p>
          </div>
        `;
      })
      .join('');

    this.body.innerHTML = `
      <div class="panel-summary">${unlockedCount} / ${all.length} unlocked</div>
      <div class="list-stack">${cards}</div>
    `;
  }

  show() {
    this.isOpen = true;
    this.render();
    this.element.classList.remove('is-hidden');
  }

  hide() {
    this.isOpen = false;
    this.element.classList.add('is-hidden');
  }

  toggle() {
    if (this.isOpen) this.hide();
    else this.show();
  }

  destroy() {
    this.unsubscribe?.();
    this.element.remove();
  }
}
