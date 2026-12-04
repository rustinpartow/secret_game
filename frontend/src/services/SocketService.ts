import { io, Socket } from 'socket.io-client';
import {
  CapacityReachedPayload,
  DirectorySnapshot,
  Player,
  PublicGameState
} from '../types/game';

function resolveBackendUrl(): string {
  if (process.env.REACT_APP_BACKEND_URL) {
    return process.env.REACT_APP_BACKEND_URL;
  }
  if (typeof window !== 'undefined') {
    const { hostname, port, origin } = window.location;
    if ((hostname === 'localhost' || hostname === '127.0.0.1') && port === '3000') {
      return `http://${hostname}:3001`;
    }
    return origin;
  }
  return 'http://localhost:3001';
}

class SocketService {
  private socket: Socket | null = null;
  private currentPlayer: Player | null = null;
  private heartbeatInterval: ReturnType<typeof setInterval> | null = null;

  connect(): Socket {
    if (this.socket) {
      if (!this.socket.connected) {
        this.socket.connect();
      }
      return this.socket;
    }

    const backendUrl = resolveBackendUrl();
    this.socket = io(backendUrl, {
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      transports: ['websocket', 'polling']
    });

    this.socket.on('connect', () => {
      this.startHeartbeat();
    });

    this.socket.on('disconnect', () => {
      this.stopHeartbeat();
    });

    return this.socket;
  }

  disconnect(): void {
    this.stopHeartbeat();
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.currentPlayer = null;
  }

  onConnectionChange(callback: (connected: boolean) => void): () => void {
    const socket = this.connect();
    const handleConnect = () => callback(true);
    const handleDisconnect = () => callback(false);

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    callback(socket.connected);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
    };
  }

  // Directory
  getLocations(): void {
    if (!this.socket) return;
    this.socket.emit('getLocations');
  }

  onLocationsUpdate(callback: (snapshot: DirectorySnapshot) => void): () => void {
    const socket = this.connect();
    socket.on('locationsUpdate', callback);
    return () => socket.off('locationsUpdate', callback);
  }

  onCapacityReached(callback: (payload: CapacityReachedPayload) => void): () => void {
    const socket = this.connect();
    socket.on('capacityReached', callback);
    return () => socket.off('capacityReached', callback);
  }

  // Player Management
  joinGame(playerData: {
    name: string;
    avatar: string;
    locationId?: string;
    sessionCode?: string;
  }): Promise<Player> {
    return new Promise((resolve, reject) => {
      const socket = this.connect();
      if (!socket.connected) {
        reject(new Error('Not connected to server'));
        return;
      }

      const timeout = setTimeout(() => {
        cleanup();
        reject(new Error('Timed out waiting for server response'));
      }, 10000);

      const onPlayer = (player: Player) => {
        cleanup();
        this.currentPlayer = player;
        resolve(player);
      };

      const onError = (error: string) => {
        cleanup();
        reject(new Error(error));
      };

      const cleanup = () => {
        clearTimeout(timeout);
        socket.off('playerUpdate', onPlayer);
        socket.off('error', onError);
      };

      socket.on('playerUpdate', onPlayer);
      socket.on('error', onError);
      socket.emit('joinGame', playerData);
    });
  }

  rejoinGame(playerId: string, sessionCode: string): void {
    if (!this.socket?.connected) return;
    this.socket.emit('rejoinGame', { playerId, sessionCode });
  }

  leaveGame(): void {
    if (this.socket?.connected) {
      this.socket.emit('leaveGame');
    }
    this.currentPlayer = null;
  }

  // Kill System
  declareKill(targetId?: string): void {
    const resolvedTargetId = targetId || this.currentPlayer?.currentTarget;
    if (!this.socket || !resolvedTargetId) return;
    this.socket.emit('declareKill', resolvedTargetId);
  }

  confirmDeath(killerId?: string): void {
    if (!this.socket) return;
    this.socket.emit('confirmDeath', killerId || null);
  }

  denyKill(killerId?: string): void {
    if (!this.socket) return;
    this.socket.emit('denyKill', killerId);
  }

  // Quest System
  requestQuestConfirmation(witnessId: string): void {
    if (!this.socket) return;
    this.socket.emit('requestQuestConfirmation', witnessId);
  }

  confirmQuest(questCompleterPlayerId: string): void {
    if (!this.socket) return;
    this.socket.emit('confirmQuest', questCompleterPlayerId);
  }

  denyQuest(questCompleterPlayerId: string): void {
    if (!this.socket) return;
    this.socket.emit('denyQuest', questCompleterPlayerId);
  }

  // Game Management
  startGame(): void {
    if (!this.socket) return;
    this.socket.emit('startGame');
  }

  resetGame(): void {
    if (!this.socket) return;
    this.socket.emit('resetGame');
  }

  // Event Listeners (each returns an unsubscribe function)
  onPlayerUpdate(callback: (player: Player) => void): () => void {
    const socket = this.connect();
    const handler = (player: Player) => {
      this.currentPlayer = player;
      callback(player);
    };
    socket.on('playerUpdate', handler);
    return () => socket.off('playerUpdate', handler);
  }

  onTargetAssigned(callback: (target: Player | null) => void): () => void {
    const socket = this.connect();
    socket.on('targetAssigned', callback);
    return () => socket.off('targetAssigned', callback);
  }

  onGameStateUpdate(callback: (gameState: PublicGameState) => void): () => void {
    const socket = this.connect();
    socket.on('gameStateUpdate', callback);
    return () => socket.off('gameStateUpdate', callback);
  }

  onInfo(callback: (message: string) => void): () => void {
    const socket = this.connect();
    socket.on('info', callback);
    return () => socket.off('info', callback);
  }

  onError(callback: (message: string) => void): () => void {
    const socket = this.connect();
    socket.on('error', callback);
    return () => socket.off('error', callback);
  }

  onRejoinFailed(callback: (message: string) => void): () => void {
    const socket = this.connect();
    socket.on('rejoinFailed', callback);
    return () => socket.off('rejoinFailed', callback);
  }

  getCurrentPlayer(): Player | null {
    return this.currentPlayer;
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  private startHeartbeat(): void {
    this.stopHeartbeat();
    this.heartbeatInterval = setInterval(() => {
      if (this.socket?.connected) {
        this.socket.emit('ping');
      }
    }, 25000);
  }

  private stopHeartbeat(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }
}

export const socketService = new SocketService();
