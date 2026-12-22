/**
 * Central game-wide configuration constants.
 * Shared between Prologue (Three.js), Level 0, Level 1, and Level 2 (Phaser 3).
 */
export const GAME_CONFIG = {
  title: 'LARP IT TILL YOU MAKE IT',
  tagline: 'Pretend. Learn. Build. Become.',
  finalIdentity: 'AURA FARMER',
  version: '0.1.0',
  storageKey: 'larp_it_till_you_make_it_save_v1',
  saveSchemaVersion: 1,
  minPlayerAge: 18,
  defaultResolution: {
    width: 1280,
    height: 720
  },
  engines: {
    THREE: 'three',
    PHASER: 'phaser'
  }
};
