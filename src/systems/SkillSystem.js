import { DOMAINS } from '../config/domains.js';
import { PROGRESSION_CONFIG } from '../config/progressionConfig.js';

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

/**
 * Manages individual skills grouped under domains (clubs).
 * overallSkill is always derived from actual demonstrated skill values,
 * never independently incremented.
 */
export class SkillSystem {
  constructor(playerSystem, eventBus) {
    this.player = playerSystem;
    this.events = eventBus;
  }

  getDomainSkills(domainId) {
    const skills = this.player.getState().skills;
    return skills[domainId] ? { ...skills[domainId] } : null;
  }

  getSkill(domainId, skillId) {
    const domain = this.player.getState().skills[domainId];
    if (!domain || !(skillId in domain)) return null;
    return domain[skillId];
  }

  addSkill(domainId, skillId, amount, reason = '') {
    const state = this.player.getState();
    const domain = state.skills[domainId];
    if (!domain || !(skillId in domain)) {
      console.warn(`[SkillSystem] Unknown skill: ${domainId}.${skillId}`);
      return null;
    }

    const { min, max } = PROGRESSION_CONFIG.skill;
    const prev = domain[skillId];
    domain[skillId] = clamp(Math.round(prev + amount), min, max);
    this.recalculateOverallSkill();

    const payload = {
      domainId,
      skillId,
      previous: prev,
      current: domain[skillId],
      delta: domain[skillId] - prev,
      overallSkill: state.overallSkill,
      reason
    };

    this.events.emit('skill:changed', payload);
    this.events.emit('player:changed', this.player.getSnapshot());
    return payload;
  }

  recalculateOverallSkill() {
    const state = this.player.getState();
    const maxTier = (state.currentLevel ?? 0) >= 2 ? Infinity : 1;
    let total = 0;
    let count = 0;

    for (const [domainId, domainDef] of Object.entries(DOMAINS)) {
      const domainSkills = state.skills[domainId];
      if (!domainSkills) continue;
      for (const [skillId, value] of Object.entries(domainSkills)) {
        const tier = domainDef.skills[skillId]?.tier ?? 1;
        if (tier > maxTier) continue;
        total += value;
        count += 1;
      }
    }

    state.overallSkill = count > 0 ? Math.round(total / count) : 0;
    return state.overallSkill;
  }

  getTierAverage(tier = 1) {
    const state = this.player.getState();
    let total = 0;
    let count = 0;
    for (const [domainId, domainDef] of Object.entries(DOMAINS)) {
      const domainSkills = state.skills[domainId];
      if (!domainSkills) continue;
      for (const [skillId, value] of Object.entries(domainSkills)) {
        if ((domainDef.skills[skillId]?.tier ?? 1) === tier) {
          total += value;
          count += 1;
        }
      }
    }
    return count > 0 ? Math.round(total / count) : 0;
  }

  getDomainAverage(domainId) {
    const domainSkills = this.player.getState().skills[domainId];
    if (!domainSkills) return 0;
    const values = Object.values(domainSkills);
    if (values.length === 0) return 0;
    return Math.round(values.reduce((sum, v) => sum + v, 0) / values.length);
  }
}
