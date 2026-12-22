import { GAME_CONFIG } from '../config/gameConfig.js';
import { createDefaultPlayer } from '../data/playerDefaults.js';

/**
 * Owns the canonical shared player state and identity/profile operations.
 * Individual scenes should read/update player state through GameManager
 * systems rather than keeping private copies.
 */
export class PlayerSystem {
  constructor(eventBus, initialState = null) {
    this.events = eventBus;
    this.state = initialState ? structuredClone(initialState) : createDefaultPlayer();
  }

  getState() {
    return this.state;
  }

  getSnapshot() {
    return structuredClone(this.state);
  }

  replaceState(nextState) {
    this.state = structuredClone(nextState);
    this.events.emit('player:changed', this.getSnapshot());
  }

  reset() {
    this.state = createDefaultPlayer();
    this.events.emit('player:reset', this.getSnapshot());
    this.events.emit('player:changed', this.getSnapshot());
  }

  setProfile({ name, age }) {
    const trimmedName = String(name ?? '').trim();
    const numericAge = Number(age);

    if (!trimmedName) {
      return { ok: false, error: 'Please enter a character name.' };
    }
    if (!Number.isFinite(numericAge) || numericAge < GAME_CONFIG.minPlayerAge) {
      return {
        ok: false,
        error: `Minimum age is ${GAME_CONFIG.minPlayerAge}.`
      };
    }

    this.state.name = trimmedName;
    this.state.age = Math.floor(numericAge);
    this.state.meta.characterCreated = true;
    if (!this.state.meta.createdAt) {
      this.state.meta.createdAt = new Date().toISOString();
    }

    this.events.emit('player:profileUpdated', {
      name: this.state.name,
      age: this.state.age
    });
    this.events.emit('player:changed', this.getSnapshot());
    return { ok: true };
  }

  setCurrentLevel(levelId) {
    const prev = this.state.currentLevel;
    this.state.currentLevel = levelId;
    this.events.emit('player:levelChanged', { previous: prev, current: levelId });
    this.events.emit('player:changed', this.getSnapshot());
  }

  markPrologueCompleted() {
    this.state.meta.prologueCompleted = true;
    this.events.emit('player:changed', this.getSnapshot());
  }

  addProject(project) {
    if (!project || !project.id) return false;
    if (this.state.projects.some((p) => p.id === project.id)) return false;
    this.state.projects.push({
      ...project,
      completedAt: new Date().toISOString()
    });
    this.events.emit('project:added', project);
    this.events.emit('player:changed', this.getSnapshot());
    return true;
  }

  addInventoryItem(item) {
    if (!item || !item.id) return false;
    if (this.state.inventory.some((i) => i.id === item.id)) return false;
    this.state.inventory.push(item);
    this.events.emit('inventory:added', item);
    this.events.emit('player:changed', this.getSnapshot());
    return true;
  }
}
