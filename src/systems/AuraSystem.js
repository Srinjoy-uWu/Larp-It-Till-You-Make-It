import { PROGRESSION_CONFIG } from '../config/progressionConfig.js';

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

/**
 * Manages Aura (social recognition, confidence, perceived status).
 * Deliberately kept separate from SkillSystem and ReputationSystem.
 */
export class AuraSystem {
  constructor(playerSystem, eventBus) {
    this.player = playerSystem;
    this.events = eventBus;
  }

  getAura() {
    return this.player.getState().aura;
  }

  add(amount, reason = '') {
    const state = this.player.getState();
    const { min, maxPerLevel } = PROGRESSION_CONFIG.aura;
    const prev = state.aura;
    state.aura = clamp(Math.round(prev + amount), min, maxPerLevel);
    const delta = state.aura - prev;

    this.events.emit('aura:changed', { previous: prev, current: state.aura, delta, reason });
    this.events.emit('player:changed', this.player.getSnapshot());
    return state.aura;
  }

  remove(amount, reason = '') {
    return this.add(-Math.abs(amount), reason);
  }

  set(value, reason = '') {
    const state = this.player.getState();
    const { min, maxPerLevel } = PROGRESSION_CONFIG.aura;
    const prev = state.aura;
    state.aura = clamp(Math.round(value), min, maxPerLevel);
    this.events.emit('aura:changed', {
      previous: prev,
      current: state.aura,
      delta: state.aura - prev,
      reason
    });
    this.events.emit('player:changed', this.player.getSnapshot());
    return state.aura;
  }
}
