import { GAME_CONFIG } from '../config/gameConfig.js';
import { createDefaultPlayer } from '../data/playerDefaults.js';

/**
 * Recursively merges saved data onto a fresh default player schema so
 * newly added skills or fields are never missing after an upgrade.
 */
function mergeWithDefaults(defaults, saved) {
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) {
    return defaults;
  }
  const result = { ...defaults };
  for (const key of Object.keys(defaults)) {
    if (!(key in saved)) continue;
    const defaultVal = defaults[key];
    const savedVal = saved[key];
    if (
      defaultVal &&
      typeof defaultVal === 'object' &&
      !Array.isArray(defaultVal) &&
      savedVal &&
      typeof savedVal === 'object' &&
      !Array.isArray(savedVal)
    ) {
      result[key] = mergeWithDefaults(defaultVal, savedVal);
    } else if (Array.isArray(defaultVal)) {
      result[key] = Array.isArray(savedVal) ? [...savedVal] : [...defaultVal];
    } else {
      result[key] = savedVal;
    }
  }
  return result;
}

/**
 * LocalStorage persistence layer for the shared player state.
 */
export class SaveSystem {
  constructor(storageKey = GAME_CONFIG.storageKey) {
    this.storageKey = storageKey;
  }

  hasSave() {
    try {
      return Boolean(window.localStorage.getItem(this.storageKey));
    } catch {
      return false;
    }
  }

  save(playerState) {
    try {
      const payload = {
        ...playerState,
        schemaVersion: GAME_CONFIG.saveSchemaVersion,
        meta: {
          ...playerState.meta,
          updatedAt: new Date().toISOString()
        }
      };
      window.localStorage.setItem(this.storageKey, JSON.stringify(payload));
      return { ok: true, savedAt: payload.meta.updatedAt };
    } catch (error) {
      return { ok: false, error: error.message };
    }
  }

  load() {
    try {
      const raw = window.localStorage.getItem(this.storageKey);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return mergeWithDefaults(createDefaultPlayer(), parsed);
    } catch (error) {
      console.warn('[SaveSystem] Failed to load save:', error);
      return null;
    }
  }

  clear() {
    try {
      window.localStorage.removeItem(this.storageKey);
      return true;
    } catch {
      return false;
    }
  }
}
