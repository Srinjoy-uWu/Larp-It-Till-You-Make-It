/**
 * Shared progression constants and level metadata.
 * Initial balancing values — tune during playtesting.
 */
export const PROGRESSION_CONFIG = {
  aura: {
    min: 0,
    maxPerLevel: 100
  },
  reputation: {
    min: 0,
    max: 100
  },
  skill: {
    min: 0,
    max: 100
  },
  defaultRewards: {
    clubIntroduction: 5,
    beginnerMission: 5,
    intermediateMission: 10,
    practicalProject: 15,
    helpingStudent: 5,
    collegeCompetition: 20
  },
  levels: [
    {
      id: -1,
      key: 'prologue',
      name: 'Prologue',
      subtitle: 'The First LARP',
      engine: 'three'
    },
    {
      id: 0,
      key: 'level0',
      name: 'Level 0',
      subtitle: 'The Nobody',
      engine: 'phaser',
      requirements: {}
    },
    {
      id: 1,
      key: 'level1',
      name: 'Level 1',
      subtitle: 'The Imposter',
      engine: 'phaser',
      requirements: {},
      finaleRequirements: {
        minAura: 100,
        minOverallSkill: 50,
        minProjects: 1,
        minDomainsWithMissions: 2
      }
    },
    {
      id: 2,
      key: 'level2',
      name: 'Level 2',
      subtitle: 'National Level',
      engine: 'phaser',
      requirements: {
        minAura: 100,
        minOverallSkill: 50,
        minProjects: 1,
        minDomainsWithMissions: 2
      }
    }
  ]
};

export const REPUTATION_TIERS = [
  { min: 0, label: 'Unknown' },
  { min: 15, label: 'Familiar Face' },
  { min: 35, label: 'Club Regular' },
  { min: 60, label: 'Campus Builder' },
  { min: 80, label: 'College Legend' },
  { min: 95, label: 'Aura Farmer' }
];
