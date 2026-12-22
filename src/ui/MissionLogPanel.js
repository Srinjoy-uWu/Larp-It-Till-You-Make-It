import { DOMAINS } from '../config/domains.js';
import { PROGRESSION_CONFIG } from '../config/progressionConfig.js';
import { LEVEL1_NPCS } from '../data/level1/npcs.js';
import { resolveMissionWaypoint, resolveBuildingWaypoint } from '../utils/waypoints.js';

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
    this.unsubWaypoint = this.gameManager.events.on('waypoint:changed', () => {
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

    // Collect active Special "Prove 'Em Wrong" Redemption Tasks
    const redemptions = LEVEL1_NPCS
      .filter((npc) => npc.bluff && p.npcStates?.[npc.bluff.id] === 'exposed')
      .map((npc) => {
        const check = npc.bluff.skillCheck;
        const current = check.overallMin
          ? p.overallSkill
          : (p.skills[check.domainId]?.[check.skillId] || 0);
        const required = check.overallMin || check.min;
        const skillLabel = check.overallMin
          ? 'Overall Skill'
          : (DOMAINS[check.domainId]?.skills?.[check.skillId]?.name || check.skillId);
        return {
          npc,
          current,
          required,
          ready: current >= required,
          skillLabel,
          targetDomain: check.domainId || 'webDevelopment'
        };
      });

    const redemptionHtml = redemptions.length
      ? `
        <div class="redemption-box">
          <div class="redemption-title">★ Special Redemption Tasks</div>
          ${redemptions
            .map(
              (r) => `
              <div class="mission-item is-clickable ${r.ready ? 'is-ready' : 'is-tracked'}" data-track-redemption="${r.npc.id}">
                <div class="mission-item-head">
                  <strong>${r.ready ? 'READY: ' : ''}Prove ${r.npc.name} Wrong</strong>
                  <span class="mission-diff" style="color:${r.ready ? '#4ade80' : '#f5a623'}">+25 Aura</span>
                </div>
                <div class="mission-item-meta">${r.skillLabel}: ${r.current}/${r.required} · ${r.ready ? `Return to ${r.npc.name}!` : 'Train in club missions'}</div>
              </div>
            `
            )
            .join('')}
        </div>
      `
      : '';

    this.body.innerHTML = `
      <div class="finale-box">
        <div class="finale-box-title">
          College Legend Checklist
          <span>${doneCount}/${allMissions.length} missions</span>
        </div>
        <div class="finale-checks">
          ${checklist.map((c) => `<div class="finale-check ${c.ok ? 'is-ok' : ''}">${c.ok ? '✓' : '○'} ${c.label}</div>`).join('')}
        </div>
        <button type="button" class="ui-btn ui-btn-sm waypoint-btn-inline" data-track-finale>
          Track Central Auditorium
        </button>
      </div>
      ${redemptionHtml}
      <div class="mission-tabs">
        ${tabs.map((t) => `<button type="button" class="mission-tab ${this.selectedDomain === t.id ? 'is-active' : ''}" data-domain="${t.id}">${t.label}</button>`).join('')}
      </div>
      <div class="mission-list">
        ${filtered.length === 0
          ? '<p class="ch-muted">Visit clubs on campus to unlock missions.</p>'
          : filtered.map((m) => {
              const isDone = p.completedMissions.includes(m.id);
              const isTracked = this.gameManager.activeWaypoint?.missionId === m.id;
              const dom = DOMAINS[m.domainId];
              const skills = (m.rewards?.skills || [])
                .map((s) => `${dom?.skills?.[s.skillId]?.name || s.skillId} +${s.amount}`)
                .join(', ');
              return `
                <div class="mission-item ${isDone ? 'is-done' : ''} ${isTracked ? 'is-tracked' : ''} ${!isDone ? 'is-clickable' : ''}" ${!isDone ? `data-track-mission="${m.id}"` : ''}>
                  <div class="mission-item-head">
                    <strong>${isDone ? '✓ ' : isTracked ? '◈ ' : ''}${m.title}</strong>
                    <span class="mission-diff" style="color:${isTracked ? '#f5a623' : (dom?.color || '#38bdf8')}">${isTracked ? 'TRACKING' : (isDone ? 'DONE' : 'TRACK ▸')}</span>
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

    this.body.querySelectorAll('[data-track-mission]').forEach((card) => {
      card.addEventListener('click', () => {
        const missionId = card.dataset.trackMission;
        const mission = this.gameManager.missions.getMission(missionId);
        const wp = resolveMissionWaypoint(mission);
        if (!wp) return;
        this.gameManager.activeWaypoint = wp;
        this.gameManager.audio?.playUiClick();
        this.gameManager.events.emit('waypoint:changed', wp);
        this.gameManager.events.emit('ui:notify', {
          title: 'Waypoint Set',
          body: `Follow the arrow to ${wp.label}.`,
          type: 'info',
          duration: 2800
        });
        this.hide();
      });
    });

    this.body.querySelector('[data-track-finale]')?.addEventListener('click', () => {
      const wp = resolveBuildingWaypoint('auditorium', 'College Championship Finale');
      if (!wp) return;
      this.gameManager.activeWaypoint = wp;
      this.gameManager.audio?.playUiClick();
      this.gameManager.events.emit('waypoint:changed', wp);
      this.hide();
    });

    this.body.querySelectorAll('[data-track-redemption]').forEach((card) => {
      card.addEventListener('click', () => {
        const npcId = card.dataset.trackRedemption;
        const r = redemptions.find((item) => item.npc.id === npcId);
        if (!r) return;
        const labId =
          r.targetDomain === 'webDevelopment'
            ? 'computer_lab'
            : r.targetDomain === 'cybersecurity'
              ? 'cyber_club'
              : r.targetDomain === 'robotics'
                ? 'robotics_club'
                : 'gym';
        const wp = r.ready
          ? {
              missionId: `redemption_${r.npc.bluff.id}`,
              title: `Prove ${r.npc.name} Wrong (+25 Aura!)`,
              label: r.npc.name,
              domainId: r.targetDomain,
              color: '#4ade80',
              x: r.npc.x,
              y: r.npc.y
            }
          : {
              ...resolveBuildingWaypoint(labId, `Self-Grind ${r.skillLabel} (${r.current}/${r.required})`),
              missionId: `redemption_${r.npc.bluff.id}`
            };
        if (!wp) return;
        this.gameManager.activeWaypoint = wp;
        this.gameManager.audio?.playUiClick();
        this.gameManager.events.emit('waypoint:changed', wp);
        this.hide();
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
    this.unsubWaypoint?.();
    this.element.remove();
  }
}
