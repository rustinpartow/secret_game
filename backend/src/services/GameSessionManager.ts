import { GameService } from './GameService';
import { SF_LOCATIONS, SF_LOCATION_MAP, SFLocation } from '../data/sfLocations';
import { DirectorySnapshot, LocationLobbySummary } from '../types/game';

export class GameSessionManager {
  private sessions: Map<string, GameService> = new Map();
  private readonly builtInIds: Set<string> = new Set();
  public readonly maxConcurrentGames: number;

  constructor(maxConcurrentGames: number = Number(process.env.MAX_CONCURRENT_GAMES || 10)) {
    this.maxConcurrentGames = maxConcurrentGames;

    // Pre-register all 50 San Francisco locations as always-available lobbies
    for (const loc of SF_LOCATIONS) {
      this.builtInIds.add(loc.id);
      this.sessions.set(loc.id, new GameService(loc.id, loc));
    }
    console.log(`Initialized ${SF_LOCATIONS.length} San Francisco location lobbies (max ${this.maxConcurrentGames} concurrent games)`);
  }

  private normalizeCode(code?: string): string | undefined {
    if (!code) return undefined;
    const trimmed = code.trim();
    if (!trimmed) return undefined;

    // Match built-in SF location IDs (slugs like 'dolores-park') case-insensitively
    const lowerSlug = trimmed.toLowerCase();
    if (SF_LOCATION_MAP.has(lowerSlug)) {
      return lowerSlug;
    }

    // Fallback for custom short session codes (e.g. 'PARK')
    const cleaned = trimmed.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 32);
    return cleaned.length > 0 ? cleaned : undefined;
  }

  // Create a new custom game session
  createSession(customCode?: string, location?: SFLocation): GameService {
    let sessionCode = this.normalizeCode(customCode);

    if (sessionCode && this.sessions.has(sessionCode)) {
      return this.sessions.get(sessionCode)!;
    }

    if (!sessionCode) {
      do {
        sessionCode = this.generateCode();
      } while (this.sessions.has(sessionCode));
    }

    const resolvedLocation = location || SF_LOCATION_MAP.get(sessionCode);
    const gameService = new GameService(sessionCode, resolvedLocation);
    this.sessions.set(sessionCode, gameService);

    console.log(`Created game session: ${sessionCode}`);
    return gameService;
  }

  // Get existing session by locationId or sessionCode
  getSession(sessionCode: string): GameService | undefined {
    const normalized = this.normalizeCode(sessionCode);
    if (!normalized) return undefined;
    return this.sessions.get(normalized);
  }

  // Get or create session (prefers built-in SF location if locationId matches)
  getOrCreateSession(locationIdOrCode?: string): GameService {
    const normalized = this.normalizeCode(locationIdOrCode);
    if (normalized) {
      const existing = this.sessions.get(normalized);
      if (existing) return existing;
      return this.createSession(normalized);
    }

    return this.createSession();
  }

  // Count how many games are currently active (started and not over)
  getActiveGameCount(): number {
    let active = 0;
    for (const session of this.sessions.values()) {
      const state = session.getGameState();
      if (state.gameStarted && !state.gameOver) {
        active += 1;
      }
    }
    return active;
  }

  // Check if another game is allowed to start without exceeding maxConcurrentGames
  canStartAnotherGame(sessionCode: string): boolean {
    const normalized = this.normalizeCode(sessionCode);
    const session = normalized ? this.sessions.get(normalized) : undefined;
    if (session) {
      const state = session.getGameState();
      if (state.gameStarted && !state.gameOver) {
        return true; // already counted
      }
    }
    return this.getActiveGameCount() < this.maxConcurrentGames;
  }

  // Snapshot of all 50 SF location lobbies + global capacity
  getDirectorySnapshot(): DirectorySnapshot {
    const locations: LocationLobbySummary[] = SF_LOCATIONS.map(loc => {
      const session = this.sessions.get(loc.id)!;
      const state = session.getGameState();
      const players = Object.values(state.players);
      return {
        id: loc.id,
        name: loc.name,
        neighborhood: loc.neighborhood,
        region: loc.region,
        category: loc.category,
        tagline: loc.tagline,
        playerCount: players.length,
        aliveCount: players.filter(p => p.isAlive).length,
        gameStarted: state.gameStarted,
        gameOver: state.gameOver
      };
    });

    return {
      locations,
      activeGameCount: this.getActiveGameCount(),
      maxConcurrentGames: this.maxConcurrentGames
    };
  }

  // Remove empty custom sessions (never removes the 50 persistent SF location lobbies)
  cleanupEmptySessions(): string[] {
    const removedSessions: string[] = [];

    for (const [code, session] of this.sessions.entries()) {
      if (this.builtInIds.has(code)) continue;

      const gameState = session.getGameState();
      const playerCount = Object.keys(gameState.players).length;

      if (playerCount === 0 && Date.now() - gameState.createdAt > 10 * 60 * 1000) {
        this.sessions.delete(code);
        removedSessions.push(code);
        console.log(`Cleaned up empty custom session: ${code}`);
      }
    }

    return removedSessions;
  }

  // Get all non-empty sessions
  getAllSessions(): Array<{
    code: string;
    locationId: string;
    locationName: string;
    playerCount: number;
    aliveCount: number;
    gameStarted: boolean;
    gameOver: boolean;
  }> {
    return Array.from(this.sessions.entries())
      .map(([code, session]) => {
        const state = session.getGameState();
        const players = Object.values(state.players);
        return {
          code,
          locationId: state.locationId,
          locationName: state.locationName,
          playerCount: players.length,
          aliveCount: players.filter(p => p.isAlive).length,
          gameStarted: state.gameStarted,
          gameOver: state.gameOver
        };
      })
      .filter(s => s.playerCount > 0);
  }

  private generateCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    return Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  }
}
