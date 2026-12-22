import { DOMAINS } from '../config/domains.js';
import { PROGRESSION_CONFIG } from '../config/progressionConfig.js';

/**
 * Shared Mission Log panel showing registered missions, filters by domain,
 * rewards, and live College Legend qualification checklist.
 */
export class MissionLogPanel {
  constructor(parent, gameManager) {
    this.gameManager = gameManager;
    this.isOpen = false;
    this.selectedDomain = 'all';

    this.element = document.createElement('section');
    this.element.className = 'ui-panel is-hidden mission-panel';
    this.element.setAttribute('aria-label', 'Mission Log');
    this.element.innerHTML = `
      <div class="ui-panel-header">
        <h2>Missions & Qualification</h2>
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
    const allMissions = this.gameManager.missions.getAllMissions();
    const domainsCount = this.gameManager.missions.getCompletedDomainCount();
    const req = PROGRESSION_CONFIG.levels.find((l) => l.id === 1)?.finaleRequirements || {
      minAura: 100,
      minOverallSkill: 50,
      minProjects: 1,
      minDomainsWithMissions: 2
    };

    const checklist = [
      { label: `Aura ${p.aura} / ${req.minAura}`, ok: p.aura >= req.minAura },
      { label: `Overall Skill ${p.overallSkill} / ${req.minOverallSkill}`, ok: p.overallSkill >= req.minOverallSkill },
      { label: `Projects ${p.projects.length} / ${req.minProjects}`, ok: p.projects.length >= req.minProjects },
      { label: `Domains with missions ${domainsCount} / ${req.minDomainsWithMissions}`, ok: domainsCount >= req.minDomainsWithMissions }
    ];

    const tabs = [{ id: 'all', label: 'All' }, ...Object.values(DOMAINS).map((d) => ({ id: d.id, label: d.name }))];
    const filtered = this.selectedDomain === 'all'
      ? allMissions
      : allMissions.filter((m) => m.domainId === this.selectedDomain);

    const doneCount = allMissions.filter((m) => p.completedMissions.includes(m.id)).length;

    this.body.innerHTML = `
      <div class="finale-box">
        <div class="finale-box-title">College Legend Checklist <span>${doneCount}/${allMissions.length} missions</span></div>
        <div class="finale-checks">
          ${checklist.map((c) => `<div class="finale-check ${c.ok ? 'is-ok' : ''}">${c.ok ? '✓' : '○'} ${c.label}</div>`).join('')}
        </div>
      </div>
      <div class="mission-tabs">
        ${tabs.map((t) => `<button type="button" class="mission-tab ${this.selectedDomain === t.id ? 'is-active' : ''}" data-domain="${t.id}">${t.label}</button>`).join('')}
      </div>
      <div class="mission-list">
        ${filtered.length === 0
          ? '<p class="ch-muted">Visit clubs on campus to unlock missions.</p>'
          : filtered.map((m) => {
              const isDone = p.completedMissions.includes(m.id);
              const dom = DOMAINS[m.domainId];
              const skills = (m.rewards?.skills || [])
                .map((s) => `${dom?.skills?.[s.skillId]?.name || s.skillId} +${s.amount}`)
                .join(', ');
              return `
                <div class="mission-item ${isDone ? 'is-done' : ''}">
                  <div class="mission-item-head">
                    <strong>${isDone ? '✓ ' : ''}${m.title}</strong>
                    <span class="mission-diff" style="color:${dom?.color || '#38bdf8'}">${m.difficulty || 'Mission'}</span>
                  </div>
                  <div class="mission-item-meta">${dom?.clubName || m.domainId} · Aura +${m.rewards?.aura || 0} · Rep +${m.rewards?.reputation || 0}</div>
                  <div class="mission-item-skills">${skills}${m.isProject ? ' · ★ Project' : ''}</div>
                </div>
              `;
            }).join('')}
      </div>
    `;

    this.body.querySelectorAll('button[data-domain]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.selectedDomain = btn.dataset.domain;
        this.render();
      });
    });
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
