import { DOMAINS } from '../config/domains.js';
import { GAME_CONFIG } from '../config/gameConfig.js';

/**
 * Generates a fresh zeroed skills tree from DOMAINS config so
 * the schema and domain catalog never drift out of sync.
 */
export function createEmptySkills() {
  const skills = {};
  for (const [domainId, domain] of Object.entries(DOMAINS)) {
    skills[domainId] = {};
    for (const skillId of Object.keys(domain.skills)) {
      skills[domainId][skillId] = 0;
    }
  }
  return skills;
}

/**
 * Canonical shared player data model.
 * Both developers must agree before modifying this schema.
 */
export function createDefaultPlayer() {
  return {
    schemaVersion: GAME_CONFIG.saveSchemaVersion,
    name: '',
    age: 0,

    currentLevel: 0,

    aura: 0,
    reputation: 0,
    overallSkill: 0,

    skills: createEmptySkills(),

    clubs: [],
    completedMissions: [],
    activeMissions: [],
    achievements: [],

    projects: [],
    inventory: [],

    unlockedLevels: [0, 1],
    npcStates: {},
    streaks: {
      fitness: 0
    },
    competitionResults: {},
    appearanceTier: 0,

    meta: {
      prologueCompleted: false,
      characterCreated: false,
      collegeCompetitionCompleted: false,
      lastSceneKey: null,
      createdAt: null,
      updatedAt: null
    }
  };
}
