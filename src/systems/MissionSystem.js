/**
 * Generic mission registry and completion orchestrator.
 * Content owners (Developer A for Level 0, Developer B for Level 1/2)
 * register mission definitions without modifying this system.
 */
export class MissionSystem {
  constructor({ playerSystem, auraSystem, skillSystem, reputationSystem, eventBus }) {
    this.player = playerSystem;
    this.aura = auraSystem;
    this.skills = skillSystem;
    this.reputation = reputationSystem;
    this.events = eventBus;
    this.registry = new Map();
  }

  registerMission(mission) {
    if (!mission || !mission.id) {
      throw new Error('[MissionSystem] Mission definition requires an id.');
    }
    this.registry.set(mission.id, mission);
  }

  registerMissions(missions = []) {
    for (const mission of missions) {
      this.registerMission(mission);
    }
  }

  getMission(missionId) {
    return this.registry.get(missionId) || null;
  }

  getAllMissions() {
    return [...this.registry.values()];
  }

  getMissionsByDomain(domainId) {
    return this.getAllMissions().filter((m) => m.domainId === domainId);
  }

  isCompleted(missionId) {
    return this.player.getState().completedMissions.includes(missionId);
  }

  isActive(missionId) {
    return this.player.getState().activeMissions.includes(missionId);
  }

  startMission(missionId) {
    const mission = this.getMission(missionId);
    if (!mission) return { ok: false, error: `Unknown mission: ${missionId}` };
    if (this.isCompleted(missionId)) {
      return { ok: false, error: 'Mission already completed.' };
    }
    const state = this.player.getState();
    if (!state.activeMissions.includes(missionId)) {
      state.activeMissions.push(missionId);
      this.events.emit('mission:started', { mission });
      this.events.emit('player:changed', this.player.getSnapshot());
    }
    return { ok: true, mission };
  }

  completeMission(missionId, rewardOverrides = null) {
    const mission = this.getMission(missionId);
    if (!mission) return { ok: false, error: `Unknown mission: ${missionId}` };
    if (this.isCompleted(missionId)) {
      return { ok: false, error: 'Mission already completed.' };
    }

    const state = this.player.getState();
    state.activeMissions = state.activeMissions.filter((id) => id !== missionId);
    state.completedMissions.push(missionId);

    const rewards = rewardOverrides || mission.rewards || {};
    if (typeof rewards.aura === 'number' && rewards.aura !== 0) {
      this.aura.add(rewards.aura, `Mission: ${mission.title}`);
    }
    if (typeof rewards.reputation === 'number' && rewards.reputation !== 0) {
      this.reputation.add(rewards.reputation, `Mission: ${mission.title}`);
    }
    if (Array.isArray(rewards.skills)) {
      for (const grant of rewards.skills) {
        this.skills.addSkill(
          grant.domainId || mission.domainId,
          grant.skillId,
          grant.amount,
          `Mission: ${mission.title}`
        );
      }
    }

    this.events.emit('mission:completed', { mission, rewards });
    this.events.emit('player:changed', this.player.getSnapshot());
    return { ok: true, mission, rewards };
  }

  getCompletedDomainCount() {
    const domains = new Set();
    for (const missionId of this.player.getState().completedMissions) {
      const mission = this.getMission(missionId);
      if (mission?.domainId) domains.add(mission.domainId);
    }
    return domains.size;
  }
}
