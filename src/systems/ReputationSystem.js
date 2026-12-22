import { PROGRESSION_CONFIG, REPUTATION_TIERS } from '../config/progressionConfig.js';

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

/**
 * Manages Reputation (how NPCs and the college/national community perceive the player).
 * Separate from Aura and actual Skills.
 */
export class ReputationSystem {
  constructor(playerSystem, eventBus) {
    this.player = playerSystem;
    this.events = eventBus;
  }

  getReputation() {
    return this.player.getState().reputation;
  }

  getTierLabel() {
    const rep = this.getReputation();
    let label = REPUTATION_TIERS[0].label;
    for (const tier of REPUTATION_TIERS) {
      if (rep >= tier.min) label = tier.label;
    }
    return label;
  }

  add(amount, reason = '') {
    const state = this.player.getState();
    const { min, max } = PROGRESSION_CONFIG.reputation;
    const prev = state.reputation;
    state.reputation = clamp(Math.round(prev + amount), min, max);
    const delta = state.reputation - prev;

    this.events.emit('reputation:changed', {
      previous: prev,
      current: state.reputation,
      delta,
      tier: this.getTierLabel(),
      reason
    });
    this.events.emit('player:changed', this.player.getSnapshot());
    return state.reputation;
  }

  remove(amount, reason = '') {
    return this.add(-Math.abs(amount), reason);
  }
}
