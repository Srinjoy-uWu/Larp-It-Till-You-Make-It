import { DOMAINS } from '../config/domains.js';

/**
 * Manages domain/club definitions and club membership state.
 */
export class DomainSystem {
  constructor(playerSystem, eventBus) {
    this.player = playerSystem;
    this.events = eventBus;
  }

  getAllDomains() {
    return Object.values(DOMAINS);
  }

  getDomain(domainId) {
    return DOMAINS[domainId] || null;
  }

  hasJoinedClub(domainId) {
    return this.player.getState().clubs.includes(domainId);
  }

  getJoinedClubs() {
    return [...this.player.getState().clubs];
  }

  joinClub(domainId) {
    const domain = this.getDomain(domainId);
    if (!domain) {
      return { ok: false, error: `Unknown domain: ${domainId}` };
    }
    const state = this.player.getState();
    if (state.clubs.includes(domainId)) {
      return { ok: false, error: `Already a member of ${domain.clubName}.` };
    }

    state.clubs.push(domainId);
    this.events.emit('club:joined', { domainId, clubName: domain.clubName });
    this.events.emit('player:changed', this.player.getSnapshot());
    return { ok: true, domain };
  }
}
