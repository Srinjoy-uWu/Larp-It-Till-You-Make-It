import { DOMAINS } from '../config/domains.js';

/**
 * Reusable modal panel showing player identity, reputation tier,
 * joined clubs, projects, and achievements from shared state.
 */
export class ProfilePanel {
  constructor(parent, gameManager) {
    this.gameManager = gameManager;
    this.isOpen = false;

    this.element = document.createElement('section');
    this.element.className = 'ui-panel is-hidden';
    this.element.setAttribute('aria-label', 'Player Profile');
    this.element.innerHTML = `
      <div class="ui-panel-header">
        <h2>Player Profile</h2>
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
    const p = this.gameManager.player.getSnapshot();
    const tier = this.gameManager.reputation.getTierLabel();
    const clubLabels = p.clubs
      .map((id) => DOMAINS[id]?.clubName || id)
      .map((name) => `<span class="profile-chip">${name}</span>`)
      .join('');
    const projectRows = p.projects
      .map((proj) => `<li class="profile-list-item"><strong>${proj.title}</strong><span>${DOMAINS[proj.domainId]?.name || proj.domainId || 'Project'}</span></li>`)
      .join('');
    const achDefs = this.gameManager.achievements.getAll();
    const achRows = p.achievements
      .map((id) => {
        const def = achDefs.find((a) => a.id === id);
        return `<li class="profile-list-item is-gold"><strong>${def?.title || id}</strong><span>${def?.tier || 'earned'}</span></li>`;
      })
      .join('');
    const unlocked = (p.unlockedLevels || [0, 1]).map((lvl) => (lvl === 2 ? 'Level 2 (National)' : `Level ${lvl}`)).join(', ');

    this.body.innerHTML = `
      <dl class="profile-grid">
        <div><dt>Name</dt><dd>${p.name || 'Not created'}</dd></div>
        <div><dt>Age</dt><dd>${p.age || '—'}</dd></div>
        <div><dt>Aura</dt><dd>${p.aura} / 100</dd></div>
        <div><dt>Reputation</dt><dd>${p.reputation} / 100 (${tier})</dd></div>
        <div><dt>Overall Skill</dt><dd>${p.overallSkill} / 100</dd></div>
        <div><dt>Clubs Joined</dt><dd>${p.clubs.length}</dd></div>
        <div><dt>Completed Missions</dt><dd>${p.completedMissions.length}</dd></div>
        <div><dt>Projects</dt><dd>${p.projects.length}</dd></div>
        <div><dt>Achievements</dt><dd>${p.achievements.length}</dd></div>
        <div><dt>Unlocked Levels</dt><dd>${unlocked}</dd></div>
      </dl>
      ${p.clubs.length ? `<div class="profile-section"><h3>Joined Clubs</h3><div class="profile-chips">${clubLabels}</div></div>` : ''}
      ${p.projects.length ? `<div class="profile-section"><h3>Built Projects</h3><ul class="profile-list">${projectRows}</ul></div>` : ''}
      ${p.achievements.length ? `<div class="profile-section"><h3>Achievements</h3><ul class="profile-list">${achRows}</ul></div>` : ''}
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
