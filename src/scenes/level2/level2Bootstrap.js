import { GAME_CONFIG } from '../../config/gameConfig.js';
import { NATIONAL_ACHIEVEMENTS } from '../../data/level2/nationalData.js';
import { NationalHubScene } from './NationalHubScene.js';
import { AuraFarmerFinaleScene } from './AuraFarmerFinaleScene.js';

/**
 * Registers Level 2 — National Level & the AURA FARMER Finale onto GameManager.
 */
export function registerLevel2(gameManager) {
  gameManager.achievements.registerAchievements(NATIONAL_ACHIEVEMENTS);

  gameManager.scenes.register('level2-hub', {
    engine: GAME_CONFIG.engines.PHASER,
    levelId: 2,
    sceneClass: NationalHubScene
  });

  gameManager.scenes.register('finale-aura-farmer', {
    engine: GAME_CONFIG.engines.PHASER,
    levelId: 2,
    sceneClass: AuraFarmerFinaleScene
  });
}
