# LARP IT TILL YOU MAKE IT

> **Pretend. Learn. Build. Become.**

A browser-based satirical life-simulation RPG built with **JavaScript**, **Vite**, **Three.js** (realistic 3D Prologue), and **Phaser 3** (pixel-art top-down RPG from Level 0 onward).

## Current Status

All core stages are playable end-to-end:

- **Prologue — The First LARP** (Three.js 3D bedroom, scripted offline AI chat, glitch transition into Level 0)
- **Level 0 — The Nobody** (Character creation with age >= 18 validation, unified pixel-art college campus)
- **Level 1 — The Imposter** (5 clubs, enterable self-grind Lab rooms, multi-step interactive challenges, live mission waypoints, "Prove 'Em Wrong" redemption tasks, College Championship)
- **Level 2 — National Level** (National Arena Hub with 5 multi-task competitions)
- **Finale — Aura Farmer** (Crowning stage unlocked after winning 2+ National Level events)

### Controls

- **WASD / Arrow Keys:** Move
- **E:** Interact / talk / enter & exit rooms and arenas
- **ESC:** Close open overlay or toggle Pause Menu
- **Mouse:** UI panels, missions, dialogue, and mini-games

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
