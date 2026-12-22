# Integration Contract (Level 0 → Level 1 → Level 2)

This document defines the exact, verified interfaces already implemented in this repository so Developer B can build **Level 1 (`src/scenes/level1/`)** and **Level 2 (`src/scenes/level2/`)** without duplicating shared systems.

---

## 1. Existing Shared Architecture

All shared systems are created once by `GameManager` (`src/core/GameManager.js`) and passed to every Phaser scene in `init(data)`:

```js
init(data) {
  this.gameManager = data.gameManager;
  this.sceneManager = data.sceneManager;
  this.payload = data.payload || {};
}
```

Available properties on `gameManager`:

| Property | File | Responsibility |
|---|---|---|
| `gameManager.player` | `src/systems/PlayerSystem.js` | Canonical player state, profile, projects, inventory |
| `gameManager.aura` | `src/systems/AuraSystem.js` | Aura (`0..100` per level) |
| `gameManager.skills` | `src/systems/SkillSystem.js` | Individual per-domain skills + derived `overallSkill` |
| `gameManager.reputation` | `src/systems/ReputationSystem.js` | Reputation (`0..100`) + tier label |
| `gameManager.domains` | `src/systems/DomainSystem.js` | Domain metadata & club membership (`player.clubs`) |
| `gameManager.missions` | `src/systems/MissionSystem.js` | Mission registry, start/complete, reward grants |
| `gameManager.achievements` | `src/systems/AchievementSystem.js` | Achievement registry & idempotent unlocks |
| `gameManager.saveSystem` | `src/systems/SaveSystem.js` | LocalStorage persistence |
| `gameManager.scenes` | `src/core/SceneManager.js` | Cross-engine / Phaser scene registration & transitions |
| `gameManager.events` | `src/core/EventBus.js` | Decoupled UI and scene events |
| `gameManager.saveGame()` | `src/core/GameManager.js` | Persists current player state to LocalStorage |

---

## 2. Canonical Player Schema (`src/data/playerDefaults.js`)

```js
{
  schemaVersion: 1,
  name: '',
  age: 0,
  currentLevel: 0,
  aura: 0,
  reputation: 0,
  overallSkill: 0, // Derived automatically by SkillSystem
  skills: {
    webDevelopment: { html: 0, css: 0, javascript: 0, dom: 0, responsiveDesign: 0, git: 0 },
    robotics: { electronics: 0, circuits: 0, sensors: 0, arduino: 0 },
    cybersecurity: { networking: 0, linux: 0, passwordSecurity: 0, encryption: 0 },
    fitness: { strength: 0, stamina: 0, mobility: 0, consistency: 0 },
    sports: { running: 0, reflexes: 0, coordination: 0 }
  },
  clubs: [],
  completedMissions: [],
  activeMissions: [],
  achievements: [],
  projects: [],
  inventory: [],
  meta: {
    prologueCompleted: false,
    characterCreated: false,
    createdAt: null,
    updatedAt: null
  }
}
```

**Rules:**
- Do **not** treat a domain (e.g., `robotics`) as a single skill. Always update individual skills via `gameManager.skills.addSkill(domainId, skillId, amount, reason)`.
- Do **not** modify `overallSkill` directly — `SkillSystem` recalculates it automatically.
- Keep `aura`, `reputation`, and `skills` separate.

---

## 3. Existing Scenes & Keys

| Scene Key | Engine | Level ID | File |
|---|---|---|---|
| `foundation-three` | `three` | `-1` | `src/scenes/prologue/FoundationThreeScene.js` *(placeholder until Stage B Prologue)* |
| `level0-create` | `phaser` | `0` | `src/scenes/level0/CharacterCreationScene.js` |
| `level0-campus` | `phaser` | `0` | `src/scenes/level0/CampusScene.js` |
| `level0-interior` | `phaser` | `0` | `src/scenes/level0/BuildingInteriorScene.js` |

### Registering Level 1 / Level 2 Scenes

In `src/main.js` (coordinate edits with Developer A):

```js
gameManager.scenes.register('level1-club', {
  engine: GAME_CONFIG.engines.PHASER,
  levelId: 1,
  sceneClass: ClubScene
});
```

Transition from any Phaser scene:

```js
await this.sceneManager.goTo('level1-club', {
  domainId: 'webDevelopment',
  returnPos: this.returnPos
});
```

---

## 4. Shared UI Event Contracts (`src/main.js`)

Scenes trigger shared HTML/CSS UI overlays through `gameManager.events`:

### Notification Toast
```js
this.gameManager.events.emit('ui:notify', {
  title: 'Mission Complete',
  body: '+15 HTML skill earned!',
  type: 'success', // 'info' | 'success' | 'warning' | 'error'
  duration: 3200
});
```

### Dialogue Box (with optional choices)
```js
this.gameManager.events.emit('ui:dialogue', {
  speaker: 'Aarav · Club President',
  text: 'Ready to prove you actually know HTML?',
  choices: [
    { label: 'Accept Challenge', onSelect: () => { /* start mission */ } },
    { label: 'Maybe Later', onSelect: () => {} }
  ]
});
```

### Campus Minimap Sync
```js
this.gameManager.events.emit('campus:playerMoved', { x: player.x, y: player.y });
```

---

## 5. Level 0 → Level 1 Anchor Points

Campus locations already defined in `src/scenes/level0/campusData.js`:

| Building ID | Domain ID | Role |
|---|---|---|
| `webdev_club` | `webDevelopment` | Starter club (beacon arrow points here in Level 0) |
| `robotics_club` | `robotics` | Robotics Club |
| `cybersecurity_club` | `cybersecurity` | Cybersecurity Club |
| `gym` | `fitness` | Gym / Fitness |
| `sports_ground` | `sports` | Sports Ground |
| `central_auditorium` | *(none)* | College Legend Competition venue |

### Mission Registration Example

```js
gameManager.missions.registerMission({
  id: 'webdev_first_html',
  domainId: 'webDevelopment',
  title: 'Create Your First HTML Page',
  description: 'Build a valid semantic webpage for the Web Dev Club.',
  rewards: {
    aura: 5,
    reputation: 5,
    skills: [{ domainId: 'webDevelopment', skillId: 'html', amount: 15 }]
  }
});
```

### Level 1 → Level 2 Qualification Targets (`src/config/progressionConfig.js`)

- `minAura: 100`
- `minOverallSkill: 50`
- `minProjects: 1`
- `minDomainsWithMissions: 2`

---

## 6. Implemented vs. Planned Status

- **Implemented:** `GameManager`, `SceneManager`, all 8 shared systems, shared HUD + 5 panels (`Profile`, `Skills`, `Achievements`, `Map`, `Missions`), `DialogueBox`, `NotificationManager`, `PauseMenu`, Level 0 (`CharacterCreationScene`, `CampusScene`, `BuildingInteriorScene`).
- **Planned:** Stage B (3D Prologue in Three.js), Level 1 clubs/missions/mini-games, Level 2 national hub/competitions.
