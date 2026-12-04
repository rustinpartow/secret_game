import { LocationCategory, LocationRegion } from '../data/sfLocations';

export interface PendingKillConfirmation {
  killerId: string;
  killerName: string;
  timestamp: number;
}

export interface PendingQuestConfirmation {
  questCompleterPlayerId: string;
  questCompleterName: string;
  questDescription: string;
  timestamp: number;
}

export interface Player {
  id: string;
  name: string;
  avatar: string;
  kills: number;
  questsCompleted: number;
  roundsWon: number;
  score: number;
  currentTarget?: string; // player ID
  currentQuest?: string; // Environmental quest (only when dead)
  currentKillMission?: string; // Kill mission for target (only when alive and has target)
  isAlive: boolean;
  eliminatedReason?: 'killed' | 'self' | 'offline';
  isHost?: boolean; // Track if this player is the game host
  connected?: boolean; // Track socket connection status
  disconnectedAt?: number; // Timestamp when socket disconnected (2-min offline kill timer)
  sessionCode: string; // Location ID or session code this player belongs to
  locationId: string;
  locationName: string;
  pendingKillConfirmation?: PendingKillConfirmation;
  pendingQuestConfirmation?: PendingQuestConfirmation;
  lastSeen: number; // timestamp
}

export interface GameState {
  players: Record<string, Player>;
  targetChain: string[]; // circular array of player IDs
  availableQuests: string[];
  gameStarted: boolean;
  gameOver: boolean;
  winnerId?: string;
  gameId: string;
  createdAt: number;
  hostId?: string; // Track the host player ID
  sessionCode: string; // Location ID or custom session code
  locationId: string;
  locationName: string;
  locationNeighborhood: string;
  locationCategory: LocationCategory;
}

export interface PublicPlayer {
  id: string;
  name: string;
  avatar: string;
  isHost?: boolean;
  isAlive: boolean;
  eliminatedReason?: 'killed' | 'self' | 'offline';
  connected?: boolean;
  disconnectedAt?: number;
  kills: number;
  questsCompleted: number;
  roundsWon: number;
  score: number;
}

export interface PublicGameState {
  gameId: string;
  sessionCode: string;
  locationId: string;
  locationName: string;
  locationNeighborhood: string;
  locationCategory: LocationCategory;
  gameStarted: boolean;
  gameOver: boolean;
  winnerId?: string;
  winnerName?: string;
  playerCount: number;
  aliveCount: number;
  hostId?: string;
  players: PublicPlayer[];
}

export interface LocationLobbySummary {
  id: string;
  name: string;
  neighborhood: string;
  region: LocationRegion;
  category: LocationCategory;
  tagline: string;
  playerCount: number;
  aliveCount: number;
  gameStarted: boolean;
  gameOver: boolean;
}

export interface DirectorySnapshot {
  locations: LocationLobbySummary[];
  activeGameCount: number;
  maxConcurrentGames: number;
}

export interface KillConfirmation {
  killerId: string;
  victimId: string;
  timestamp: number;
  confirmed: boolean;
}
