# Game Systems Reference

All progression systems are implemented in `src/systems/` and exposed on `gameManager`.

## 1. `PlayerSystem` (`gameManager.player`)

Owns the canonical player state created by `createDefaultPlayer()` in `src/data/playerDefaults.js`.

- `getState()` — live state reference (prefer `getSnapshot()` for UI rendering).
- `getSnapshot()` — deep clone via `structuredClone`.
- `setProfile({ name, age })` — validates non-empty name and `age >= 18`.
- `setCurrentLevel(levelId)` — updates current level and emits `player:levelChanged`.
- `addProject(project)` / `addInventoryItem(item)` — idempotent by `id`.

## 2. `AuraSystem` (`gameManager.aura`)

Represents social recognition and perceived status (`0..100` per level). Separate from Skills and Reputation.

```js
gameManager.aura.add(5, 'Joined Web Development Club');
gameManager.aura.remove(5, 'Failed public claim');
```

## 3. `SkillSystem` (`gameManager.skills`)

Tracks **individual skills** grouped under domains (`webDevelopment`, `robotics`, `cybersecurity`, `fitness`, `sports`). A domain is never a skill itself.

```js
gameManager.skills.addSkill('webDevelopment', 'html', 10, 'First HTML page');
gameManager.skills.getDomainAverage('webDevelopment');
```

`overallSkill` is automatically recalculated whenever any skill changes.

## 4. `ReputationSystem` (`gameManager.reputation`)

Tracks how NPCs and the community perceive the player (`0..100`).

```js
gameManager.reputation.add(5, 'Helped a classmate');
gameManager.reputation.getTierLabel(); // e.g. 'Unknown', 'Familiar Face', ...
```

## 5. `DomainSystem` (`gameManager.domains`)

Reads domain definitions from `src/config/domains.js` and tracks club membership (`player.clubs`).

```js
gameManager.domains.joinClub('webDevelopment');
gameManager.domains.hasJoinedClub('webDevelopment');
```

## 6. `MissionSystem` (`gameManager.missions`)

Content owners register missions without editing `MissionSystem.js`:

```js
gameManager.missions.registerMission({
  id: 'webdev_first_html',
  domainId: 'webDevelopment',
  title: 'Create Your First HTML Page',
  rewards: {
    aura: 5,
    reputation: 5,
    skills: [{ domainId: 'webDevelopment', skillId: 'html', amount: 15 }]
  }
});

gameManager.missions.startMission('webdev_first_html');
gameManager.missions.completeMission('webdev_first_html');
```

## 7. `AchievementSystem` (`gameManager.achievements`)

Registers and unlocks achievements idempotently:

```js
gameManager.achievements.unlock('first_larp');
```

## 8. `SaveSystem` (`gameManager.saveSystem`)

Persists player state to `localStorage` under `GAME_CONFIG.storageKey`. On load, saved data is recursively merged onto `createDefaultPlayer()` so newly added skills/fields never break older saves.
