import { GameService } from './GameService';

export class GameSessionManager {
  private sessions: Map<string, GameService> = new Map();

  private normalizeCode(code?: string): string | undefined {
    if (!code) return undefined;
    const cleaned = code.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
    return cleaned.length > 0 ? cleaned : undefined;
  }

  // Create a new game session
  createSession(customCode?: string): GameService {
    let sessionCode = this.normalizeCode(customCode);

    // Generate unique code if not provided or if it conflicts
    if (!sessionCode || this.sessions.has(sessionCode)) {
      do {
        sessionCode = this.generateCode();
      } while (this.sessions.has(sessionCode));
    }

    const gameService = new GameService(sessionCode);
    this.sessions.set(sessionCode, gameService);

    console.log(`Created game session: ${sessionCode}`);
    return gameService;
  }

  // Get existing session by code
  getSession(sessionCode: string): GameService | undefined {
    const normalized = this.normalizeCode(sessionCode);
    if (!normalized) return undefined;
    return this.sessions.get(normalized);
  }

  // Get or create session
  getOrCreateSession(sessionCode?: string): GameService {
    const normalized = this.normalizeCode(sessionCode);
    if (normalized) {
      const existing = this.sessions.get(normalized);
      if (existing) return existing;
      return this.createSession(normalized);
    }

    return this.createSession();
  }

  // Remove empty sessions
  cleanupEmptySessions(): string[] {
    const removedSessions: string[] = [];

    for (const [code, session] of this.sessions.entries()) {
      const gameState = session.getGameState();
      const playerCount = Object.keys(gameState.players).length;

      // Remove sessions with no players that are older than 10 minutes
      if (playerCount === 0 && Date.now() - gameState.createdAt > 10 * 60 * 1000) {
        this.sessions.delete(code);
        removedSessions.push(code);
        console.log(`Cleaned up empty session: ${code}`);
      }
    }

    return removedSessions;
  }

  // Get all active sessions
  getAllSessions(): Array<{ code: string; playerCount: number; aliveCount: number; gameStarted: boolean; gameOver: boolean }> {
    return Array.from(this.sessions.entries())
      .map(([code, session]) => {
        const state = session.getGameState();
        const players = Object.values(state.players);
        return {
          code,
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
