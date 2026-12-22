# LARP IT TILL YOU MAKE IT

> **Pretend. Learn. Build. Become.**

A browser-based satirical life-simulation RPG built with **JavaScript**, **Vite**, **Three.js** (realistic 3D Prologue), and **Phaser 3** (pixel-art top-down RPG from Level 0 onward).

## Current Status

- **Stage A — Foundation:** Complete (Vite, hybrid `SceneManager`, `GameManager`, shared player schema, progression systems, `SaveSystem`, reusable UI shell, docs).
- **Stage B — Prologue (3D Bedroom):** Planned next.
- **Stage C — Level 0 (Character Creation & Campus):** Planned.
- **Stage E/F — Level 1 & Level 2:** Owned by Developer B.

## Quick Start

```bash
npm install
npm run dev
```

Build for production (Render Static Site):

```bash
npm run build
npm run preview
```

## Architecture Overview

- `src/core/` — `GameManager`, `SceneManager` (Three.js + Phaser 3), `EventBus`, `InputManager`, `AssetManager`
- `src/config/` — `gameConfig.js`, `domains.js`, `progressionConfig.js`
- `src/data/` — `playerDefaults.js`, `skills.js`, `achievements.js`
- `src/systems/` — `PlayerSystem`, `AuraSystem`, `SkillSystem`, `ReputationSystem`, `DomainSystem`, `MissionSystem`, `AchievementSystem`, `SaveSystem`
- `src/ui/` — `HUD`, `ProfilePanel`, `SkillPanel`, `DialogueBox`, `NotificationManager`, `PauseMenu`
- `src/scenes/` — Modular scene folders (`prologue/`, `level0/`, future `level1/`, `level2/`)
- `docs/` — Architecture, systems, scene contracts, and collaboration guide for Developer B

See [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) and [docs/CONTRIBUTING.md](./docs/CONTRIBUTING.md) for details.
