import { GAME_CONFIG } from '../../config/gameConfig.js';
import { LEVEL1_ACHIEVEMENTS } from '../../data/level1/achievements.js';
import { LEVEL1_MISSIONS } from '../../data/level1/missions.js';
import { CollegeCompetitionScene } from './CollegeCompetitionScene.js';
import { Level1CampusScene } from './Level1CampusScene.js';
import { LabRoomScene } from './LabRoomScene.js';

/**
 * Registers all Level 1 scenes, missions, and achievements onto GameManager.
 * Modular entry point so Developer A's Prologue/Level 0 and Level 2 integrate cleanly.
 */
export function registerLevel1(gameManager, uiHelpers = {}) {
  gameManager.uiHelpers = uiHelpers;
  gameManager.missions.registerMissions(LEVEL1_MISSIONS);
  gameManager.achievements.registerAchievements(LEVEL1_ACHIEVEMENTS);

  gameManager.scenes.register('level1-campus', {
    engine: GAME_CONFIG.engines.PHASER,
    levelId: 1,
    sceneClass: Level1CampusScene
  });

  gameManager.scenes.register('level1-competition', {
    engine: GAME_CONFIG.engines.PHASER,
    levelId: 1,
    sceneClass: CollegeCompetitionScene
  });

  gameManager.scenes.register('level1-lab', {
    engine: GAME_CONFIG.engines.PHASER,
    levelId: 1,
    sceneClass: LabRoomScene
  });
}
