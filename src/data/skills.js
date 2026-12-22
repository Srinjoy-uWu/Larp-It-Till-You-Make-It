import { DOMAINS } from '../config/domains.js';

/**
 * Helper utilities for looking up skill metadata from the shared DOMAINS config.
 */
export function getAllSkillDefinitions() {
  const list = [];
  for (const domain of Object.values(DOMAINS)) {
    for (const skill of Object.values(domain.skills)) {
      list.push({
        domainId: domain.id,
        domainName: domain.name,
        skillId: skill.id,
        skillName: skill.name,
        tier: skill.tier,
        color: domain.color
      });
    }
  }
  return list;
}
