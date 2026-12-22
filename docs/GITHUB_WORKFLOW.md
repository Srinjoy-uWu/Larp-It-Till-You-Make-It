# GitHub Collaboration & Version Control Workflow

Repository: `https://github.com/Srinjoy-uWu/Larp-It-Till-You-Make-It`

## Branch Structure

| Branch | Purpose | Rules |
|---|---|---|
| `main` | Stable, tested, Render-deployable build | Never work or push directly to `main`. PRs only. |
| `feature/prologue-level0` | Developer A (Prologue, Level 0, core architecture) | Push feature work here. |
| `feature/level1-level2` | Developer B (Level 1, Level 2, clubs & missions) | Push feature work here. |
| `fix/<short-description>` | Temporary bug-fix branch | Branch from `main`, PR back to `main`. |

> Note: Legacy branches (`develop`, `feature/level-0`) from initial setup remain untouched until the team decides to delete them.

## Team Ownership

- **Developer A (Repository Owner):**
  - Core architecture (`src/core/`, `src/config/`, `src/systems/`, `src/data/playerDefaults.js`, `src/ui/`)
  - Prologue (realistic 3D in Three.js)
  - Level 0 (pixel-art campus in Phaser 3)
  - Integration reviews and Render production deployment
- **Developer B (Teammate):**
  - Level 1 — The Imposter (`src/scenes/level1/`)
  - Level 2 — National Level (`src/scenes/level2/`)
  - Club missions, mini-games, and domain content registered through `MissionSystem`
  - Independent testing of Level 1 and Level 2 before opening a PR

## Getting Started (Developer B)

```bash
git clone https://github.com/Srinjoy-uWu/Larp-It-Till-You-Make-It.git
cd Larp-It-Till-You-Make-It
npm install
git checkout main
git pull origin main
git checkout -b feature/level1-level2
git push -u origin feature/level1-level2
```

## Daily Workflow

1. **Before coding:**
   ```bash
   git fetch origin
   git status
   git merge origin/main
   ```
2. **While coding:** Make small, focused commits using Conventional Commits (`feat:`, `fix:`, `refactor:`, `docs:`, `chore:`).
   - Review changes with `git status` and `git diff` before staging.
   - Stage explicit files rather than blind `git add .` when unrelated files may exist.
   - Never commit `.env`, API keys, `node_modules/`, or `dist/`.
3. **Before pushing:**
   ```bash
   npm run build
   git push
   ```
4. **When a milestone is ready:**
   - Open a Pull Request on GitHub targeting `main`.
   - Include: what changed, files modified, tests performed, whether shared systems were touched, and known issues.
   - Wait for review and passing build check before merging.

## Protected Shared Systems

Coordinate with the other developer before modifying:

- `src/core/GameManager.js`, `src/core/SceneManager.js`, `src/core/InputManager.js`
- `src/data/playerDefaults.js`
- `src/config/domains.js`, `src/config/progressionConfig.js`
- `src/systems/*`
- `src/ui/*`

## Safety Rules

- Never push directly to `main`.
- Never run `git reset --hard`, `git clean -fd`, or force-push without explicit team approval.
- Never delete remote branches without approval.
- Never resolve merge conflicts by blindly choosing `ours` or `theirs`.

## Render Deployment

Render deploys automatically from `main`:

- **Build command:** `npm install && npm run build`
- **Publish directory:** `dist`
