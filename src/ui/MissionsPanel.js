/**
 * Shared panel showing active and completed missions from MissionSystem.
 */
export class MissionsPanel {
  constructor(parent, gameManager) {
    this.gameManager = gameManager;
    this.isOpen = false;

    this.element = document.createElement('section');
    this.element.className = 'ui-panel is-hidden';
    this.element.setAttribute('aria-label', 'Missions');
    this.element.innerHTML = `
      <div class="ui-panel-header">
        <h2>Missions</h2>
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
    const missions = this.gameManager.missions.getAllMissions();
    if (missions.length === 0) {
      this.body.innerHTML = `<p class="panel-empty">No missions available yet. Explore campus clubs!</p>`;
      return;
    }

    const cards = missions
      .map((m) => {
        const done = this.gameManager.missions.isCompleted(m.id);
        const active = this.gameManager.missions.isActive(m.id);
        const status = done ? 'DONE' : active ? 'ACTIVE' : 'AVAILABLE';
        return `
          <div class="list-card ${done ? 'is-unlocked' : ''}">
            <div class="list-card-top">
              <strong>${m.title}</strong>
              <span class="badge ${done ? 'is-done' : active ? 'is-active' : ''}">${status}</span>
            </div>
            <p>${m.description || ''}</p>
          </div>
        `;
      })
      .join('');

    this.body.innerHTML = `<div class="list-stack">${cards}</div>`;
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
