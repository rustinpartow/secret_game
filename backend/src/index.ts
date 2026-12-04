import express from 'express';
import { createServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { GameSessionManager } from './services/GameSessionManager';
import { GameService } from './services/GameService';

const app = express();
const server = createServer(app);
const sessionManager = new GameSessionManager();

const DISCONNECT_GRACE_MS = Number(process.env.DISCONNECT_GRACE_MS || 120_000); // 2 minutes before offline elimination / lobby removal

// CORS configuration: allow localhost, configured origins, and Vercel/Railway previews
const configuredOrigins = (process.env.CORS_ORIGIN || process.env.FRONTEND_URL || '')
  .split(',')
  .map(o => o.trim())
  .filter(Boolean);

const isAllowedOrigin = (origin?: string): boolean => {
  if (!origin) return true; // non-browser clients / same-origin
  if (configuredOrigins.includes('*') || configuredOrigins.includes(origin)) return true;
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return true;
  if (/^https:\/\/[a-z0-9-]+\.(vercel\.app|up\.railway\.app|pages\.dev)$/.test(origin)) return true;
  return process.env.NODE_ENV !== 'production';
};

const corsOptions: cors.CorsOptions = {
  origin: (origin, callback) => {
    if (isAllowedOrigin(origin)) {
      callback(null, true);
    } else {
      console.warn(`Blocked CORS origin: ${origin}`);
      callback(new Error('Not allowed by CORS'));
    }
  },
  methods: ['GET', 'POST'],
  credentials: true
};

app.use(cors(corsOptions));
app.use(express.json());

// Socket.IO setup
const io = new SocketIOServer(server, {
  cors: corsOptions
});

// Player socket mapping
const playerSockets = new Map<string, { socketId: string; sessionCode: string }>();
const socketPlayers = new Map<string, { playerId: string; sessionCode: string }>();
const disconnectTimers = new Map<string, NodeJS.Timeout>();

function clearDisconnectTimer(playerId: string): void {
  const timer = disconnectTimers.get(playerId);
  if (timer) {
    clearTimeout(timer);
    disconnectTimers.delete(playerId);
  }
}

function syncPlayer(gameService: GameService, playerId: string): void {
  const socketInfo = playerSockets.get(playerId);
  const player = gameService.getPlayer(playerId);
  if (!socketInfo || !player) return;

  io.to(socketInfo.socketId).emit('playerUpdate', player);

  if (player.isAlive && gameService.getGameState().gameStarted && !gameService.getGameState().gameOver) {
    const target = gameService.getCurrentTarget(playerId) || null;
    io.to(socketInfo.socketId).emit('targetAssigned', target);
  } else {
    io.to(socketInfo.socketId).emit('targetAssigned', null);
  }
}

function broadcastDirectory(): void {
  io.emit('locationsUpdate', sessionManager.getDirectorySnapshot());
}

function broadcastSessionState(gameService: GameService): void {
  io.to(gameService.sessionCode).emit('gameStateUpdate', gameService.getPublicGameState());
  broadcastDirectory();
}

function removePlayerFromSession(playerId: string, sessionCode: string): void {
  clearDisconnectTimer(playerId);
  const gameService = sessionManager.getSession(sessionCode);
  if (!gameService) return;

  const { removed, affectedPlayerIds } = gameService.removePlayer(playerId);
  playerSockets.delete(playerId);

  if (removed) {
    affectedPlayerIds.forEach(id => syncPlayer(gameService, id));
    broadcastSessionState(gameService);
  }
}

// Socket.IO event handlers
io.on('connection', (socket: Socket) => {
  console.log(`Socket connected: ${socket.id}`);

  // Send live SF locations directory on connect
  socket.emit('locationsUpdate', sessionManager.getDirectorySnapshot());

  socket.on('getLocations', () => {
    socket.emit('locationsUpdate', sessionManager.getDirectorySnapshot());
  });

  // Join Game (by SF locationId or custom sessionCode)
  socket.on('joinGame', (playerData: { name: string; avatar: string; locationId?: string; sessionCode?: string }) => {
    try {
      if (!playerData?.name?.trim()) {
        socket.emit('error', 'Please enter a name to join');
        return;
      }

      // If this socket was already in a session, leave it first
      const existing = socketPlayers.get(socket.id);
      if (existing) {
        socket.leave(existing.sessionCode);
        socketPlayers.delete(socket.id);
        removePlayerFromSession(existing.playerId, existing.sessionCode);
      }

      const targetCode = playerData.locationId || playerData.sessionCode;
      const gameService = sessionManager.getOrCreateSession(targetCode);

      // If this player exited and came back with the same name while disconnected,
      // reclaim their existing state (target, mission, kills, quests, scoreboard).
      const disconnectedMatch = gameService.findDisconnectedPlayerByName(playerData.name);
      if (disconnectedMatch) {
        clearDisconnectTimer(disconnectedMatch.id);
        const prev = playerSockets.get(disconnectedMatch.id);
        if (prev && prev.socketId !== socket.id) {
          socketPlayers.delete(prev.socketId);
        }
        gameService.setPlayerConnected(disconnectedMatch.id, true);
        playerSockets.set(disconnectedMatch.id, { socketId: socket.id, sessionCode: gameService.sessionCode });
        socketPlayers.set(socket.id, { playerId: disconnectedMatch.id, sessionCode: gameService.sessionCode });
        socket.join(gameService.sessionCode);
        syncPlayer(gameService, disconnectedMatch.id);
        broadcastSessionState(gameService);
        socket.emit('info', `Welcome back, ${disconnectedMatch.name}! Your game state was restored.`);
        return;
      }

      const { player, affectedPlayerIds } = gameService.addPlayer(playerData.name, playerData.avatar || '');

      playerSockets.set(player.id, { socketId: socket.id, sessionCode: gameService.sessionCode });
      socketPlayers.set(socket.id, { playerId: player.id, sessionCode: gameService.sessionCode });

      socket.join(gameService.sessionCode);

      // Sync joining player and any hunter affected by a late-join splice
      affectedPlayerIds.forEach(id => syncPlayer(gameService, id));
      broadcastSessionState(gameService);
    } catch (error: any) {
      socket.emit('error', error?.message || 'Failed to join game');
      console.error('Join game error:', error);
    }
  });

  // Rejoin Game (after page reload or brief mobile disconnect)
  socket.on('rejoinGame', (data: { playerId: string; sessionCode: string }) => {
    try {
      if (!data?.playerId || !data?.sessionCode) {
        socket.emit('rejoinFailed', 'Invalid session credentials');
        return;
      }

      const gameService = sessionManager.getSession(data.sessionCode);
      const player = gameService?.getPlayer(data.playerId);

      if (!gameService || !player) {
        socket.emit('rejoinFailed', 'Session or player no longer exists');
        return;
      }

      clearDisconnectTimer(player.id);

      // Detach any stale socket previously mapped to this player
      const prev = playerSockets.get(player.id);
      if (prev && prev.socketId !== socket.id) {
        socketPlayers.delete(prev.socketId);
      }

      gameService.setPlayerConnected(player.id, true);
      playerSockets.set(player.id, { socketId: socket.id, sessionCode: gameService.sessionCode });
      socketPlayers.set(socket.id, { playerId: player.id, sessionCode: gameService.sessionCode });
      socket.join(gameService.sessionCode);

      syncPlayer(gameService, player.id);
      broadcastSessionState(gameService);
      console.log(`Player ${player.name} rejoined session ${gameService.sessionCode}`);
    } catch (error) {
      socket.emit('rejoinFailed', 'Failed to rejoin session');
      console.error('Rejoin game error:', error);
    }
  });

  // Explicit Leave Game
  socket.on('leaveGame', () => {
    const playerInfo = socketPlayers.get(socket.id);
    if (!playerInfo) return;

    socket.leave(playerInfo.sessionCode);
    socketPlayers.delete(socket.id);
    removePlayerFromSession(playerInfo.playerId, playerInfo.sessionCode);
  });

  // Declare Kill
  socket.on('declareKill', (targetId: string) => {
    const playerInfo = socketPlayers.get(socket.id);
    if (!playerInfo) {
      socket.emit('error', 'Player not found — please rejoin the game');
      return;
    }

    try {
      const gameService = sessionManager.getSession(playerInfo.sessionCode);
      if (!gameService) {
        socket.emit('error', 'Game session not found');
        return;
      }

      const result = gameService.declareKill(playerInfo.playerId, targetId);
      if (!result.success) {
        socket.emit('error', result.message);
        return;
      }

      const killer = gameService.getPlayer(playerInfo.playerId);
      const victim = gameService.getPlayer(targetId);

      socket.emit('info', result.message);
      syncPlayer(gameService, playerInfo.playerId);

      const victimInfo = playerSockets.get(targetId);
      if (victimInfo && victimInfo.sessionCode === playerInfo.sessionCode && victim && killer) {
        io.to(victimInfo.socketId).emit('killConfirmationRequest', {
          killerId: killer.id,
          killerName: killer.name
        });
        syncPlayer(gameService, targetId);
      }
    } catch (error) {
      socket.emit('error', 'Failed to declare kill');
      console.error('Declare kill error:', error);
    }
  });

  // Deny Kill Claim (Victim rejects false/mistaken claim)
  socket.on('denyKill', (killerId?: string) => {
    const playerInfo = socketPlayers.get(socket.id);
    if (!playerInfo) {
      socket.emit('error', 'Player not found');
      return;
    }

    try {
      const gameService = sessionManager.getSession(playerInfo.sessionCode);
      if (!gameService) {
        socket.emit('error', 'Game session not found');
        return;
      }

      const result = gameService.denyKill(playerInfo.playerId, killerId);
      if (!result.success) {
        socket.emit('error', result.message);
        return;
      }

      syncPlayer(gameService, playerInfo.playerId);
      socket.emit('info', 'Elimination claim dismissed');

      if (result.killerId) {
        const killerInfo = playerSockets.get(result.killerId);
        const victim = gameService.getPlayer(playerInfo.playerId);
        if (killerInfo && killerInfo.sessionCode === playerInfo.sessionCode) {
          io.to(killerInfo.socketId).emit('info', `${victim?.name || 'Your target'} denied the elimination claim`);
        }
      }
    } catch (error) {
      socket.emit('error', 'Failed to deny elimination claim');
      console.error('Deny kill error:', error);
    }
  });

  // Confirm Death (with killerId or self-elimination with null/undefined)
  socket.on('confirmDeath', (killerId: string | null) => {
    const playerInfo = socketPlayers.get(socket.id);
    if (!playerInfo) {
      socket.emit('error', 'Player not found');
      return;
    }

    try {
      const gameService = sessionManager.getSession(playerInfo.sessionCode);
      if (!gameService) {
        socket.emit('error', 'Game session not found');
        return;
      }

      const result = gameService.confirmDeath(playerInfo.playerId, killerId || undefined);
      if (!result.success) {
        socket.emit('error', result.message);
        return;
      }

      // Sync victim, hunter (with their inherited target & new kill mission), and any other affected players
      result.affectedPlayerIds.forEach(id => syncPlayer(gameService, id));

      if (result.hunterId && killerId) {
        const hunterInfo = playerSockets.get(result.hunterId);
        if (hunterInfo) {
          io.to(hunterInfo.socketId).emit(
            'info',
            result.gameOver
              ? '🏆 You are the last survivor! You win!'
              : `Kill confirmed! New target assigned: ${result.newTarget?.name || 'None'}`
          );
        }
      }

      broadcastSessionState(gameService);
    } catch (error) {
      socket.emit('error', 'Failed to confirm death');
      console.error('Confirm death error:', error);
    }
  });

  // Request Quest Witness Confirmation
  socket.on('requestQuestConfirmation', (witnessId: string) => {
    const playerInfo = socketPlayers.get(socket.id);
    if (!playerInfo) {
      socket.emit('error', 'Player not found');
      return;
    }

    try {
      const gameService = sessionManager.getSession(playerInfo.sessionCode);
      if (!gameService) {
        socket.emit('error', 'Game session not found');
        return;
      }

      const result = gameService.requestQuestConfirmation(playerInfo.playerId, witnessId);
      if (!result.success) {
        socket.emit('error', result.message);
        return;
      }

      const witnessInfo = playerSockets.get(witnessId);
      const questCompleter = gameService.getPlayer(playerInfo.playerId);
      if (witnessInfo && witnessInfo.sessionCode === playerInfo.sessionCode && questCompleter) {
        io.to(witnessInfo.socketId).emit('questConfirmationRequest', {
          questCompleterPlayerId: playerInfo.playerId,
          questCompleterName: questCompleter.name,
          questDescription: questCompleter.currentQuest
        });
        syncPlayer(gameService, witnessId);
      }

      socket.emit('info', result.message);
    } catch (error) {
      socket.emit('error', 'Failed to request quest confirmation');
      console.error('Request quest confirmation error:', error);
    }
  });

  // Confirm Quest as Witness
  socket.on('confirmQuest', (questCompleterPlayerId: string) => {
    const playerInfo = socketPlayers.get(socket.id);
    if (!playerInfo) {
      socket.emit('error', 'Player not found');
      return;
    }

    try {
      const gameService = sessionManager.getSession(playerInfo.sessionCode);
      if (!gameService) {
        socket.emit('error', 'Game session not found');
        return;
      }

      const result = gameService.confirmQuestCompletion(playerInfo.playerId, questCompleterPlayerId);
      if (!result.success) {
        socket.emit('error', result.message);
        return;
      }

      syncPlayer(gameService, playerInfo.playerId);
      syncPlayer(gameService, questCompleterPlayerId);

      const completerInfo = playerSockets.get(questCompleterPlayerId);
      if (completerInfo) {
        io.to(completerInfo.socketId).emit('info', 'Quest confirmed! Here is your next quest.');
      }

      broadcastSessionState(gameService);
    } catch (error) {
      socket.emit('error', 'Failed to confirm quest');
      console.error('Confirm quest error:', error);
    }
  });

  // Deny Quest as Witness
  socket.on('denyQuest', (questCompleterPlayerId: string) => {
    const playerInfo = socketPlayers.get(socket.id);
    if (!playerInfo) {
      socket.emit('error', 'Player not found');
      return;
    }

    try {
      const gameService = sessionManager.getSession(playerInfo.sessionCode);
      if (!gameService) {
        socket.emit('error', 'Game session not found');
        return;
      }

      const result = gameService.denyQuestCompletion(playerInfo.playerId, questCompleterPlayerId);
      if (!result.success) {
        socket.emit('error', result.message);
        return;
      }

      syncPlayer(gameService, playerInfo.playerId);

      const questCompleterInfo = playerSockets.get(questCompleterPlayerId);
      if (questCompleterInfo && questCompleterInfo.sessionCode === playerInfo.sessionCode) {
        io.to(questCompleterInfo.socketId).emit('info', 'Witness denied your quest completion');
      }
    } catch (error) {
      socket.emit('error', 'Failed to deny quest');
      console.error('Deny quest error:', error);
    }
  });

  // Start Game (Host only)
  socket.on('startGame', () => {
    const playerInfo = socketPlayers.get(socket.id);
    if (!playerInfo) {
      socket.emit('error', 'Player not found');
      return;
    }

    try {
      const gameService = sessionManager.getSession(playerInfo.sessionCode);
      if (!gameService) {
        socket.emit('error', 'Game session not found');
        return;
      }

      if (!gameService.canStartGame(playerInfo.playerId)) {
        socket.emit('error', 'Only the host can start the game, and you need at least 2 players');
        return;
      }

      // Enforce max concurrent active games cap (default 10): kick lobby players off if full
      if (!sessionManager.canStartAnotherGame(playerInfo.sessionCode)) {
        const activeCount = sessionManager.getActiveGameCount();
        const maxGames = sessionManager.maxConcurrentGames;
        const message = `All ${maxGames} live San Francisco games are currently running (${activeCount}/${maxGames}). You've been returned to the location directory — join a live game or wait for a slot to open!`;

        const evictedPlayerIds = gameService.clearAllPlayers();
        for (const pid of evictedPlayerIds) {
          clearDisconnectTimer(pid);
          const pSocketInfo = playerSockets.get(pid);
          playerSockets.delete(pid);
          if (pSocketInfo) {
            socketPlayers.delete(pSocketInfo.socketId);
            const targetSocket = io.sockets.sockets.get(pSocketInfo.socketId);
            if (targetSocket) {
              targetSocket.leave(playerInfo.sessionCode);
              targetSocket.emit('capacityReached', {
                message,
                activeGameCount: activeCount,
                maxConcurrentGames: maxGames
              });
            }
          }
        }
        broadcastDirectory();
        console.log(`Capacity cap (${activeCount}/${maxGames}) reached — kicked ${evictedPlayerIds.length} player(s) from ${playerInfo.sessionCode}`);
        return;
      }

      gameService.startGame();
      broadcastSessionState(gameService);

      Object.keys(gameService.getGameState().players).forEach(id => syncPlayer(gameService, id));
      console.log(`Game started in session ${playerInfo.sessionCode}`);
    } catch (error) {
      socket.emit('error', 'Failed to start game');
      console.error('Start game error:', error);
    }
  });

  // Reset Game back to Lobby (Host only, for Play Again)
  socket.on('resetGame', () => {
    const playerInfo = socketPlayers.get(socket.id);
    if (!playerInfo) {
      socket.emit('error', 'Player not found');
      return;
    }

    try {
      const gameService = sessionManager.getSession(playerInfo.sessionCode);
      if (!gameService) {
        socket.emit('error', 'Game session not found');
        return;
      }

      const result = gameService.resetGameForNewRound(playerInfo.playerId);
      if (!result.success) {
        socket.emit('error', result.message);
        return;
      }

      broadcastSessionState(gameService);
      Object.keys(gameService.getGameState().players).forEach(id => syncPlayer(gameService, id));
      io.to(playerInfo.sessionCode).emit('info', result.message);
    } catch (error) {
      socket.emit('error', 'Failed to reset game');
      console.error('Reset game error:', error);
    }
  });

  // Get Game State
  socket.on('getGameState', () => {
    const playerInfo = socketPlayers.get(socket.id);
    if (!playerInfo) {
      socket.emit('error', 'Player not found');
      return;
    }

    const gameService = sessionManager.getSession(playerInfo.sessionCode);
    if (gameService) {
      socket.emit('gameStateUpdate', gameService.getPublicGameState());
      syncPlayer(gameService, playerInfo.playerId);
    }
  });

  // Get All Active Sessions
  socket.on('getActiveSessions', () => {
    socket.emit('activeSessions', sessionManager.getAllSessions());
  });

  // Keep player connection alive
  socket.on('ping', () => {
    const playerInfo = socketPlayers.get(socket.id);
    if (playerInfo) {
      const gameService = sessionManager.getSession(playerInfo.sessionCode);
      if (gameService) {
        gameService.updatePlayerLastSeen(playerInfo.playerId);
      }
    }
  });

  // Handle disconnection with grace period so refreshes / phone sleep don't drop players
  socket.on('disconnect', () => {
    const playerInfo = socketPlayers.get(socket.id);
    socketPlayers.delete(socket.id);

    if (playerInfo) {
      const { playerId, sessionCode } = playerInfo;
      const currentMapping = playerSockets.get(playerId);

      // Only start grace timer if this socket is still the active socket for the player
      if (currentMapping && currentMapping.socketId === socket.id) {
        const gameService = sessionManager.getSession(sessionCode);
        if (gameService) {
          gameService.setPlayerConnected(playerId, false);
          broadcastSessionState(gameService);
        }

        clearDisconnectTimer(playerId);
        const timer = setTimeout(() => {
          const latest = playerSockets.get(playerId);
          if (!latest || latest.socketId === socket.id) {
            const currentGame = sessionManager.getSession(sessionCode);
            if (!currentGame) return;
            const state = currentGame.getGameState();
            const disconnectedPlayer = currentGame.getPlayer(playerId);

            if (state.gameStarted && !state.gameOver && disconnectedPlayer?.isAlive) {
              // In a live game: offline > 2 min = eliminated (killed), kept on scoreboard
              const result = currentGame.eliminateForDisconnect(playerId);
              if (result.eliminated) {
                result.affectedPlayerIds.forEach(id => syncPlayer(currentGame, id));
                if (result.hunterId) {
                  const hunterInfo = playerSockets.get(result.hunterId);
                  if (hunterInfo) {
                    io.to(hunterInfo.socketId).emit(
                      'info',
                      result.gameOver
                        ? 'Your target timed out offline — you are the last survivor and win!'
                        : `${disconnectedPlayer.name} was eliminated (offline >2m). New target: ${result.newTarget?.name || 'None'}`
                    );
                  }
                }
                broadcastSessionState(currentGame);
              }
            } else if (!state.gameStarted) {
              // In lobby: remove player after 2 min offline
              console.log(`Lobby offline timeout (>2m) for player ${playerId} in ${sessionCode}; removing.`);
              removePlayerFromSession(playerId, sessionCode);
            }
          }
        }, DISCONNECT_GRACE_MS);

        disconnectTimers.set(playerId, timer);
      }
    }
    console.log(`Socket disconnected: ${socket.id}`);
  });
});

// REST API endpoints
app.get('/api/status', (_req, res) => {
  const sessions = sessionManager.getAllSessions();
  res.json({
    status: 'running',
    activeGameCount: sessionManager.getActiveGameCount(),
    maxConcurrentGames: sessionManager.maxConcurrentGames,
    totalLocations: sessionManager.getDirectorySnapshot().locations.length,
    activeSessions: sessions,
    timestamp: new Date().toISOString()
  });
});

app.get('/api/locations', (_req, res) => {
  res.json(sessionManager.getDirectorySnapshot());
});

app.get('/api/sessions', (_req, res) => {
  res.json(sessionManager.getAllSessions());
});

// Serve built frontend static files when present (single-service deploy support)
const frontendBuildDir = path.resolve(__dirname, '../../frontend/build');
if (fs.existsSync(frontendBuildDir)) {
  app.use(express.static(frontendBuildDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/') || req.path.startsWith('/socket.io/')) {
      return next();
    }
    res.sendFile(path.join(frontendBuildDir, 'index.html'));
  });
}

// Cleanup inactive sessions every 5 minutes
setInterval(() => {
  const removedSessions = sessionManager.cleanupEmptySessions();
  if (removedSessions.length > 0) {
    console.log(`Cleaned up ${removedSessions.length} empty sessions`);
  }
}, 5 * 60 * 1000);

// Error handling
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Express error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`🎯 Secret Game server running on port ${PORT}`);
});
