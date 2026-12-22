/**
 * Base achievement definitions shared across levels.
 * Level-specific achievements can be registered via
 * `gameManager.achievements.registerAchievements([...])`.
 */
export const BASE_ACHIEVEMENTS = [
  {
    id: 'first_larp',
    title: 'The First LARP',
    description: 'Initialized LARP IT TILL YOU MAKE IT with zero skills and maximum confidence.',
    auraReward: 0,
    tier: 'prologue'
  },
  {
    id: 'college_newcomer',
    title: 'The Nobody',
    description: 'Created your character and stepped onto campus.',
    auraReward: 0,
    tier: 'level0'
  }
];
