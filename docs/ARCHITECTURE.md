# Architecture

## Hybrid Two-Engine Design

`LARP IT TILL YOU MAKE IT` uses two intentionally separated rendering engines inside one continuous single-page application:

| Stage | Engine | Container | Visual Style |
|---|---|---|---|
| Prologue | Three.js | `#three-root` | Realistic 3D cinematic bedroom |
| Level 0 onward | Phaser 3 | `#phaser-root` | Top-down pixel-art 2D RPG |
| Shared HUD / Panels / Menus | HTML + CSS | `#ui-root` | Cohesive overlay layer |
| Cross-engine transitions | GSAP | `#transition-overlay` | Smooth fade/curtain |

## Central Coordinator (`GameManager`)

`src/core/GameManager.js` instantiates and wires every shared system once at startup:

- `gameManager.events` (`EventBus`)
- `gameManager.input` (`InputManager`)
- `gameManager.assets` (`AssetManager`)
- `gameManager.saveSystem` (`SaveSystem`)
- `gameManager.player` (`PlayerSystem`)
- `gameManager.aura` (`AuraSystem`)
- `gameManager.skills` (`SkillSystem`)
- `gameManager.reputation` (`ReputationSystem`)
- `gameManager.domains` (`DomainSystem`)
- `gameManager.missions` (`MissionSystem`)
- `gameManager.achievements` (`AchievementSystem`)
- `gameManager.scenes` (`SceneManager`)

Scenes **must** read and mutate player data through `gameManager`'s systems rather than creating duplicate state or duplicate progression logic.

## File Ownership (Two-Developer Split)

- **Shared / Developer A initially:** `src/core/`, `src/systems/`, `src/config/`, `src/data/playerDefaults.js`, `src/ui/`
- **Developer A scenes:** `src/scenes/prologue/`, `src/scenes/level0/`
- **Developer B scenes & content:** `src/scenes/level1/`, `src/scenes/level2/`, domain/club mission content registered via `MissionSystem`

Coordinate before changing `src/data/playerDefaults.js`, `src/config/domains.js`, or any file in `src/systems/`.
