import React, { useState, useEffect, useCallback, useRef } from 'react';
import JoinGame from './components/JoinGame';
import Lobby from './components/Lobby';
import PlayerCard from './components/PlayerCard';
import { Player, PublicGameState } from './types/game';
import { socketService } from './services/SocketService';
import { generateEvolvedRustinAvatar } from './utils/avatars';

const SESSION_STORAGE_KEY = 'secretGameSession';

interface SavedSession {
  playerId: string;
  sessionCode: string;
}

interface Toast {
  id: number;
  message: string;
  type: 'info' | 'error';
}

function loadSavedSession(): SavedSession | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.playerId && parsed?.sessionCode) return parsed;
    return null;
  } catch {
    return null;
  }
}

function App() {
  const [currentPlayer, setCurrentPlayer] = useState<Player | null>(null);
  const [currentTarget, setCurrentTarget] = useState<Player | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isRejoining, setIsRejoining] = useState(() => Boolean(loadSavedSession()));
  const [gameState, setGameState] = useState<PublicGameState | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string, type: 'info' | 'error' = 'info') => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), message, type });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 4000);
  }, []);

  useEffect(() => {
    socketService.connect();

    const unsubConn = socketService.onConnectionChange((connected) => {
      setIsConnected(connected);
      if (connected) {
        const saved = loadSavedSession();
        if (saved) {
          socketService.rejoinGame(saved.playerId, saved.sessionCode);
        } else {
          setIsRejoining(false);
        }
      }
    });

    const unsubPlayer = socketService.onPlayerUpdate((player: Player) => {
      setCurrentPlayer(player);
      setIsRejoining(false);
      localStorage.setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify({ playerId: player.id, sessionCode: player.sessionCode })
      );
    });

    const unsubTarget = socketService.onTargetAssigned((target: Player | null) => {
      setCurrentTarget(target);
    });

    const unsubGameState = socketService.onGameStateUpdate((state: PublicGameState) => {
      setGameState(state);
    });

    const unsubInfo = socketService.onInfo((message: string) => {
      showToast(message, 'info');
    });

    const unsubError = socketService.onError((message: string) => {
      showToast(message, 'error');
    });

    const unsubRejoinFailed = socketService.onRejoinFailed(() => {
      localStorage.removeItem(SESSION_STORAGE_KEY);
      setCurrentPlayer(null);
      setCurrentTarget(null);
      setGameState(null);
      setIsRejoining(false);
    });

    return () => {
      unsubConn();
      unsubPlayer();
      unsubTarget();
      unsubGameState();
      unsubInfo();
      unsubError();
      unsubRejoinFailed();
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, [showToast]);

  const joinGame = async (playerName: string, avatar: string, sessionCode?: string) => {
    try {
      const player = await socketService.joinGame({
        name: playerName,
        avatar,
        sessionCode
      });
      setCurrentPlayer(player);
      localStorage.setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify({ playerId: player.id, sessionCode: player.sessionCode })
      );
    } catch (error: any) {
      showToast(error?.message || 'Failed to join game. Please try again.', 'error');
      throw error;
    }
  };

  const leaveGame = () => {
    socketService.leaveGame();
    localStorage.removeItem(SESSION_STORAGE_KEY);
    setCurrentPlayer(null);
    setCurrentTarget(null);
    setGameState(null);
    setIsRejoining(false);
  };

  const startGame = () => {
    socketService.startGame();
  };

  const resetGame = () => {
    socketService.resetGame();
  };

  const declareKill = () => {
    if (!currentTarget) {
      showToast('No target assigned!', 'error');
      return;
    }
    socketService.declareKill(currentTarget.id);
  };

  const confirmDeath = () => {
    if (currentPlayer?.pendingKillConfirmation) {
      socketService.confirmDeath(currentPlayer.pendingKillConfirmation.killerId);
    }
  };

  const denyKill = () => {
    if (currentPlayer?.pendingKillConfirmation) {
      socketService.denyKill(currentPlayer.pendingKillConfirmation.killerId);
    }
  };

  const selfEliminate = () => {
    socketService.confirmDeath();
  };

  const requestQuestConfirmation = (witnessId: string) => {
    socketService.requestQuestConfirmation(witnessId);
  };

  const confirmQuestAsWitness = () => {
    if (!currentPlayer?.pendingQuestConfirmation) return;
    socketService.confirmQuest(currentPlayer.pendingQuestConfirmation.questCompleterPlayerId);
  };

  const denyQuestAsWitness = () => {
    if (!currentPlayer?.pendingQuestConfirmation) return;
    socketService.denyQuest(currentPlayer.pendingQuestConfirmation.questCompleterPlayerId);
  };

  const toastBanner = toast && (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md">
      <div
        className={`px-4 py-3 rounded-xl shadow-lg text-sm font-semibold text-white flex items-center justify-between ${
          toast.type === 'error' ? 'bg-red-600' : 'bg-gray-900/95'
        }`}
      >
        <span>{toast.message}</span>
        <button
          type="button"
          onClick={() => setToast(null)}
          className="ml-3 text-white/80 hover:text-white"
        >
          ✕
        </button>
      </div>
    </div>
  );

  // Connecting or attempting to rejoin
  if (!isConnected || isRejoining) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        {toastBanner}
        <div className="card max-w-md w-full text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">🎯 Secret Game</h1>
          <div className="animate-spin w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full mx-auto mb-3" />
          <p className="text-gray-600 font-medium">
            {!isConnected ? 'Connecting to game server...' : 'Rejoining your session...'}
          </p>
        </div>
      </div>
    );
  }

  // Not yet joined
  if (!currentPlayer) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        {toastBanner}
        <div className="card max-w-md w-full">
          <JoinGame onJoinGame={joinGame} />
        </div>
      </div>
    );
  }

  // Lobby screen (before game starts)
  if (gameState && !gameState.gameStarted) {
    return (
      <div className="min-h-screen p-4">
        {toastBanner}
        <Lobby
          currentPlayer={currentPlayer}
          gameState={gameState}
          onStartGame={startGame}
          onLeaveGame={leaveGame}
        />
      </div>
    );
  }

  // Victory / Game Over screen
  if (gameState?.gameOver) {
    const sortedPlayers = [...gameState.players].sort(
      (a, b) => (b.kills * 2 + b.questsCompleted) - (a.kills * 2 + a.questsCompleted)
    );
    const winner = gameState.players.find(p => p.id === gameState.winnerId);
    const winnerAvatar = winner
      ? generateEvolvedRustinAvatar(winner.id, winner.kills, winner.questsCompleted)
      : null;

    return (
      <div className="min-h-screen p-4">
        {toastBanner}
        <div className="max-w-md mx-auto pb-8">
          <div className="text-center mb-6 text-white">
            <h1 className="text-3xl font-bold mb-1">🏆 Game Over!</h1>
            <p className="opacity-90">Session {gameState.sessionCode}</p>
          </div>

          <div className="card text-center mb-5">
            {winner && winnerAvatar && (
              <>
                <div
                  className="w-24 h-24 mx-auto mb-3 rounded-full overflow-hidden border-4 border-amber-400 bg-amber-50"
                  dangerouslySetInnerHTML={{ __html: winnerAvatar.svg }}
                />
                <div className="text-xs font-bold uppercase tracking-wider text-amber-600">
                  Last Survivor
                </div>
                <h2 className="text-2xl font-extrabold text-gray-900 mt-1 mb-4">
                  👑 {winner.name} Wins!
                </h2>
              </>
            )}

            <div className="text-left space-y-2 mb-5">
              <div className="text-xs font-bold uppercase tracking-wider text-gray-500">
                Final Leaderboard
              </div>
              {sortedPlayers.map((p, idx) => (
                <div
                  key={p.id}
                  className={`flex items-center justify-between p-3 rounded-xl ${
                    p.id === gameState.winnerId ? 'bg-amber-50 border border-amber-200' : 'bg-gray-50'
                  }`}
                >
                  <div className="font-semibold text-gray-800">
                    {idx + 1}. {p.name}
                    {p.id === currentPlayer.id && ' (You)'}
                  </div>
                  <div className="text-xs text-gray-600">
                    ⚔️ {p.kills} · 🌿 {p.questsCompleted}
                  </div>
                </div>
              ))}
            </div>

            {currentPlayer.isHost ? (
              <button onClick={resetGame} className="btn-secondary">
                🔄 Play Again (Back to Lobby)
              </button>
            ) : (
              <p className="text-sm text-gray-500">
                Waiting for the host to start another round...
              </p>
            )}
          </div>

          <div className="text-center">
            <button
              type="button"
              onClick={leaveGame}
              className="text-sm text-white/80 hover:text-white underline"
            >
              Leave Game
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Active Game UI
  return (
    <div className="min-h-screen p-4">
      {toastBanner}
      <div className="max-w-md mx-auto pb-8">
        {/* Header */}
        <div className="text-center mb-5 text-white">
          <h1 className="text-3xl font-bold mb-1">🎯 Secret Game</h1>
          <div className="inline-flex items-center gap-3 text-sm opacity-90">
            <span className="font-mono font-bold bg-white/20 px-2.5 py-0.5 rounded-lg">
              {gameState?.sessionCode || currentPlayer.sessionCode}
            </span>
            <span>
              <span className={`inline-block w-2 h-2 rounded-full mr-1.5 ${isConnected ? 'bg-emerald-400' : 'bg-red-400'}`} />
              {gameState ? `${gameState.aliveCount}/${gameState.playerCount} alive` : 'Connected'}
            </span>
          </div>
        </div>

        {/* Main Player Card */}
        <PlayerCard
          player={currentPlayer}
          currentTarget={currentTarget}
          gameState={gameState}
          onDeclareKill={declareKill}
          onConfirmDeath={confirmDeath}
          onDenyKill={denyKill}
          onSelfEliminate={selfEliminate}
          onRequestQuestConfirmation={requestQuestConfirmation}
          onConfirmQuestAsWitness={confirmQuestAsWitness}
          onDenyQuestAsWitness={denyQuestAsWitness}
        />

        {/* Players Roster / Scoreboard */}
        {gameState && (
          <div className="mt-5 p-4 bg-black/20 backdrop-blur-sm rounded-2xl text-white text-sm">
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="font-bold">👥 Players ({gameState.aliveCount} alive)</h3>
              <button
                type="button"
                onClick={leaveGame}
                className="text-xs text-white/75 hover:text-white underline"
              >
                Leave Game
              </button>
            </div>
            <div className="space-y-1.5">
              {gameState.players.map(p => (
                <div key={p.id} className="flex items-center justify-between bg-white/10 rounded-lg px-3 py-1.5">
                  <span className="font-medium">
                    {p.isAlive ? '🟢' : '👻'} {p.name}
                    {p.id === currentPlayer.id ? ' (You)' : ''}
                  </span>
                  <span className="text-xs opacity-90">
                    ⚔️ {p.kills} · 🌿 {p.questsCompleted}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
