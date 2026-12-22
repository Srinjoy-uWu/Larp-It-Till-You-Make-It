# Level 1 — The Imposter (Developer B)

Built on branch `feature/level-1` using Developer A's shared `GameManager`, `SceneManager`, `SaveSystem`, and progression systems (`AuraSystem`, `SkillSystem`, `ReputationSystem`, `DomainSystem`, `MissionSystem`, `AchievementSystem`).

## Scenes Registered

| Scene Key | Class | Purpose |
|---|---|---|
| `level1-campus` | `src/scenes/level1/Level1CampusScene.js` | Pixel-art 2240×1536 college campus with all 10 locations, 8 NPCs, ambient students, minimap, and progressive character evolution (`player-tier-0..3`). |
| `level1-competition` | `src/scenes/level1/CollegeCompetitionScene.js` | Central Auditorium Championship finale (2 live challenge rounds + skill/project-weighted leaderboard + Level 2 unlock). |

To connect Level 0 → Level 1 once Developer A finishes Stage C:

```js
await gameManager.scenes.goTo('level1-campus');
```

## Shared Files Updated (Backward-Compatible)

- `src/config/domains.js` — Added missing Level 1 individual skills (`voltageCurrent`, `actuators`, `computerFundamentals`, `ipAddresses`, `ports`, `workoutKnowledge`, `football`, `basketball`), keeping all 21 existing skill IDs intact.
- `src/config/progressionConfig.js` — Added `finaleRequirements` on Level 1 and Level 2 unlock `requirements`.
- `src/data/playerDefaults.js` — Added `unlockedLevels`, `npcStates`, `streaks`, `competitionResults`, `appearanceTier`, `meta.collegeCompetitionCompleted`, `meta.lastSceneKey`.
- `src/systems/SkillSystem.js` — `recalculateOverallSkill()` filters to `tier === 1` below Level 2 so future Level 2 skills won't dilute Level 1 progression. Added `getTierAverage(tier)`.
- `src/ui/HUD.js`, `src/ui/ProfilePanel.js`, `src/ui/DialogueBox.js` — Added Missions button, club/project/achievement lists in Profile, and multi-page dialogue support.
- `src/styles/game.css` — Fixed `.foundation-bar` overlap with `DialogueBox`, toasts, and panels.
- `src/main.js` — Calls `registerLevel1(...)` and launches `level1-campus` directly while keeping Prologue and Level 0 accessible from the dev switcher.

## Mission Coverage (27 Interactive Missions)

- **Web Development (6):** HTML Builder, CSS Flexbox Arrange, JS Logic Fix, DOM Matching, Responsive Matching, Git Sequence (Project)
- **Robotics (6):** Components Match, Ohm's Law Check, Interactive Circuit Puzzle, Sensors Match, Actuators Match, Arduino Bot Sketch (Project)
- **Cybersecurity (6):** Network Components, IP & Ports, Sandbox Linux Terminal, Password Strength Lab, Caesar Cipher Decoder, Safe Mock Vulnerability Hunter (Project)
- **Fitness & Gym (4):** Workout Knowledge Match, Stamina Timing Meter, Consistency Sequence, Timed Fitness Meter
- **Sports Ground (5):** 100m Sprint Mini-Game, Reflex Grid, Football Penalty Timing, Basketball Arc Timing, Coordination Pattern Memory
