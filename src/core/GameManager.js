import { EventBus } from './EventBus.js';
import { InputManager } from './InputManager.js';
import { AssetManager } from './AssetManager.js';
import { AudioManager } from './AudioManager.js';
import { SceneManager } from './SceneManager.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { PlayerSystem } from '../systems/PlayerSystem.js';
import { AuraSystem } from '../systems/AuraSystem.js';
import { SkillSystem } from '../systems/SkillSystem.js';
import { ReputationSystem } from '../systems/ReputationSystem.js';
import { DomainSystem } from '../systems/DomainSystem.js';
import { MissionSystem } from '../systems/MissionSystem.js';
import { AchievementSystem } from '../systems/AchievementSystem.js';
import { PROGRESSION_CONFIG } from '../config/progressionConfig.js';
import { BASE_ACHIEVEMENTS } from '../data/achievements.js';

/**
 * Central coordinator that wires together all shared systems,
 * persistence, input, assets, and the hybrid SceneManager.
 */
export class GameManager {
  constructor({ threeContainer, phaserContainer, uiRoot, transitionOverlay }) {
    this.uiRoot = uiRoot;
    this.events = new EventBus();
    this.input = new InputManager(this.events);
    this.assets = new AssetManager();
    this.audio = new AudioManager(this.events);
    this.saveSystem = new SaveSystem();

    const loadedSave = this.saveSystem.load();
    this.player = new PlayerSystem(this.events, loadedSave);
    this.aura = new AuraSystem(this.player, this.events);
    this.skills = new SkillSystem(this.player, this.events);
    this.reputation = new ReputationSystem(this.player, this.events);
    this.domains = new DomainSystem(this.player, this.events);
    this.missions = new MissionSystem({
      playerSystem: this.player,
      auraSystem: this.aura,
      skillSystem: this.skills,
      reputationSystem: this.reputation,
      eventBus: this.events
    });
    this.achievements = new AchievementSystem(this.player, this.aura, this.events);
    this.achievements.registerAchievements(BASE_ACHIEVEMENTS);

    this.scenes = new SceneManager({
      threeContainer,
      phaserContainer,
      transitionOverlay,
      gameManager: this,
      eventBus: this.events
    });

    this.isPaused = false;
    this.input.attach();
  }

  getLevelMetadata(levelId) {
    return (
      PROGRESSION_CONFIG.levels.find((lvl) => lvl.id === levelId) ||
      PROGRESSION_CONFIG.levels[1]
    );
  }

  saveGame() {
    const result = this.saveSystem.save(this.player.getState());
    if (result.ok) {
      this.events.emit('save:completed', result);
    } else {
      this.events.emit('save:failed', result);
    }
    return result;
  }

  loadGame() {
    const loaded = this.saveSystem.load();
    if (!loaded) return { ok: false, error: 'No saved game found.' };
    this.player.replaceState(loaded);
    this.skills.recalculateOverallSkill();
    this.events.emit('save:loaded', { player: this.player.getSnapshot() });
    return { ok: true, player: this.player.getSnapshot() };
  }

  resetGame({ clearSave = false } = {}) {
    if (clearSave) {
      this.saveSystem.clear();
    }
    this.player.reset();
    this.events.emit('game:reset', { clearSave });
  }

  setPaused(paused) {
    this.isPaused = Boolean(paused);
    this.events.emit('game:pauseChanged', { isPaused: this.isPaused });
  }

  togglePause() {
    this.setPaused(!this.isPaused);
  }

  destroy() {
    this.input.detach();
    this.scenes.destroy();
    this.events.clear();
  }
}
