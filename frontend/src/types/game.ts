export type LocationCategory =
  | 'Parks & Meadows'
  | 'Waterfront & Beaches'
  | 'Plazas & Markets'
  | 'Hilltops & Views'
  | 'Neighborhoods';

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
  currentTarget?: string;
  currentQuest?: string;
  currentKillMission?: string;
  isAlive: boolean;
  isHost?: boolean;
  connected?: boolean;
  sessionCode: string;
  locationId: string;
  locationName: string;
  pendingKillConfirmation?: PendingKillConfirmation;
  pendingQuestConfirmation?: PendingQuestConfirmation;
}

export interface PublicPlayer {
  id: string;
  name: string;
  avatar: string;
  isHost?: boolean;
  isAlive: boolean;
  connected?: boolean;
  kills: number;
  questsCompleted: number;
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

export interface CapacityReachedPayload {
  message: string;
  activeGameCount: number;
  maxConcurrentGames: number;
}
