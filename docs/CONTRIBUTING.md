# Contributing (Two-Developer Workflow)

## Branch Strategy

- `main` — stable, Render-deployed build. Never push directly.
- `develop` — integration branch.
- Developer A: `feature/shared-systems`, `feature/prologue`, `feature/level-0`
- Developer B: `feature/level-1`, `feature/level-2`

## Getting Started (Developer B)

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd larp-it-till-you-make-it
npm install
git checkout develop
git pull origin develop
git checkout -b feature/level-1
```

## Rules

1. Do not duplicate `AuraSystem`, `SkillSystem`, `ReputationSystem`, `MissionSystem`, or `SaveSystem`.
2. Do not modify `src/data/playerDefaults.js` or `src/systems/*` without coordinating first.
3. Keep all pixel-art RPG scenes in Phaser 3 (Level 0+). Reserve Three.js strictly for the Prologue.
4. Use descriptive commits (`feat:`, `fix:`, `refactor:`, `docs:`).
5. Never commit `node_modules/` or `dist/`.
6. Test `npm run build` before opening a pull request into `develop`.
