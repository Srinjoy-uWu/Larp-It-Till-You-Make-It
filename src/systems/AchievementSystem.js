/**
 * Generic achievement registry and unlock tracker.
 */
export class AchievementSystem {
  constructor(playerSystem, auraSystem, eventBus) {
    this.player = playerSystem;
    this.aura = auraSystem;
    this.events = eventBus;
    this.registry = new Map();
  }

  registerAchievement(achievement) {
    if (!achievement || !achievement.id) {
      throw new Error('[AchievementSystem] Achievement requires an id.');
    }
    this.registry.set(achievement.id, achievement);
  }

  registerAchievements(achievements = []) {
    for (const achievement of achievements) {
      this.registerAchievement(achievement);
    }
  }

  getAll() {
    return [...this.registry.values()];
  }

  isUnlocked(id) {
    return this.player.getState().achievements.includes(id);
  }

  unlock(id) {
    if (this.isUnlocked(id)) return { ok: false, alreadyUnlocked: true };
    const achievement = this.registry.get(id);
    if (!achievement) return { ok: false, error: `Unknown achievement: ${id}` };

    this.player.getState().achievements.push(id);
    if (typeof achievement.auraReward === 'number' && achievement.auraReward > 0) {
      this.aura.add(achievement.auraReward, `Achievement: ${achievement.title}`);
    }

    this.events.emit('achievement:unlocked', { achievement });
    this.events.emit('player:changed', this.player.getSnapshot());
    return { ok: true, achievement };
  }
}
