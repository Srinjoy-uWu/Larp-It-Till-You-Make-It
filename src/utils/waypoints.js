import { DOMAINS } from '../config/domains.js';
import {
  CAMPUS_BUILDINGS,
  SPORTS_GROUND_RECT
} from '../data/level1/campusLayout.js';
import { LEVEL1_NPCS } from '../data/level1/npcs.js';

/**
 * Resolves a mission (or domain/landmark id) to exact world coordinates on the
 * unified pixel-art college campus so both Level1CampusScene waypoints and
 * MapPanel share a single source of truth.
 */
export function resolveMissionWaypoint(mission) {
  if (!mission) return null;

  const domain = DOMAINS[mission.domainId];
  // Prefer the matching domain club NPC, fall back to its building door
  const npc = LEVEL1_NPCS.find((n) => n.domainId === mission.domainId && n.isClubLead)
    || LEVEL1_NPCS.find((n) => n.domainId === mission.domainId);

  if (npc) {
    return {
      missionId: mission.id,
      title: mission.title,
      label: `${npc.name} (${domain?.clubName || mission.domainId})`,
      domainId: mission.domainId,
      color: domain?.color || '#f5a623',
      x: npc.x,
      y: npc.y
    };
  }

  if (mission.domainId === 'sports') {
    return {
      missionId: mission.id,
      title: mission.title,
      label: SPORTS_GROUND_RECT.label,
      domainId: 'sports',
      color: domain?.color || '#facc15',
      x: SPORTS_GROUND_RECT.x + SPORTS_GROUND_RECT.w / 2,
      y: SPORTS_GROUND_RECT.y + SPORTS_GROUND_RECT.h / 2
    };
  }

  const bldg = CAMPUS_BUILDINGS.find((b) => b.domainId === mission.domainId)
    || CAMPUS_BUILDINGS.find((b) => b.id === mission.buildingId);

  if (bldg) {
    return {
      missionId: mission.id,
      title: mission.title,
      label: bldg.label,
      domainId: mission.domainId,
      color: domain?.color || bldg.accent || '#f5a623',
      x: bldg.doorX ?? bldg.x,
      y: bldg.doorY ?? bldg.y
    };
  }

  return null;
}

export function resolveBuildingWaypoint(buildingId, title = null) {
  if (buildingId === 'sports_ground') {
    return {
      missionId: null,
      title: title || SPORTS_GROUND_RECT.label,
      label: SPORTS_GROUND_RECT.label,
      domainId: 'sports',
      color: SPORTS_GROUND_RECT.accent || '#facc15',
      x: SPORTS_GROUND_RECT.x + SPORTS_GROUND_RECT.w / 2,
      y: SPORTS_GROUND_RECT.y + SPORTS_GROUND_RECT.h / 2
    };
  }
  const bldg = CAMPUS_BUILDINGS.find((b) => b.id === buildingId);
  if (!bldg) return null;
  const domain = bldg.domainId ? DOMAINS[bldg.domainId] : null;
  return {
    missionId: null,
    title: title || bldg.label,
    label: bldg.label,
    domainId: bldg.domainId || null,
    color: domain?.color || bldg.accent || '#f5a623',
    x: bldg.doorX ?? bldg.x,
    y: bldg.doorY ?? bldg.y
  };
}
