import React, { useState, useEffect, useCallback, useRef } from 'react';
import LocationDirectory from './components/LocationDirectory';
import Lobby from './components/Lobby';
import PlayerCard from './components/PlayerCard';
import {
  CapacityReachedPayload,
  DirectorySnapshot,
  Player,
  PublicGameState
} from './types/game';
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

const EMPTY_DIRECTORY: DirectorySnapshot = {
  locations: [],
  activeGameCount: 0,
  maxConcurrentGames: 10
};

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
  const [directory, setDirectory] = useState<DirectorySnapshot>(EMPTY_DIRECTORY);
  const [currentPlayer, setCurrentPlayer] = useState<Player | null>(null);
  const [currentTarget, setCurrentTarget] = useState<Player | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isRejoining, setIsRejoining] = useState(() => Boolean(loadSavedSession()));
  const [gameState, setGameState] = useState<PublicGameState | null>(null);
  const [capacityBanner, setCapacityBanner] = useState<string | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string, type: 'info' | 'error' = 'info') => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), message, type });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 4500);
  }, []);

  useEffect(() => {
    socketService.connect();

    const unsubConn = socketService.onConnectionChange((connected) => {
      setIsConnected(connected);
      if (connected) {
        socketService.getLocations();
        const saved = loadSavedSession();
        if (saved) {
          socketService.rejoinGame(saved.playerId, saved.sessionCode);
        } else {
          setIsRejoining(false);
        }
      }
    });

    const unsubLocations = socketService.onLocationsUpdate((snapshot: DirectorySnapshot) => {
      setDirectory(snapshot);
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

    const unsubCapacity = socketService.onCapacityReached((payload: CapacityReachedPayload) => {
      localStorage.removeItem(SESSION_STORAGE_KEY);
      setCurrentPlayer(null);
      setCurrentTarget(null);
      setGameState(null);
      setIsRejoining(false);
      setCapacityBanner(payload.message);
      showToast(payload.message, 'error');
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
      unsubLocations();
      unsubPlayer();
      unsubTarget();
      unsubGameState();
      unsubCapacity();
      unsubInfo();
      unsubError();
      unsubRejoinFailed();
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, [showToast]);

  const joinLocation = async (playerName: string, avatar: string, locationId: string) => {
    try {
      setCapacityBanner(null);
      const player = await socketService.joinGame({
        name: playerName,
        avatar,
        locationId
      });
      setCurrentPlayer(player);
      localStorage.setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify({ playerId: player.id, sessionCode: player.sessionCode })
      );
    } catch (error: any) {
      showToast(error?.message || 'Failed to enter lobby. Please try again.', 'error');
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

  const startGame = () => socketService.startGame();
  const resetGame = () => socketService.resetGame();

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

  const selfEliminate = () => socketService.confirmDeath();
  const requestQuestConfirmation = (witnessId: string) =>
    socketService.requestQuestConfirmation(witnessId);

  const confirmQuestAsWitness = () => {
    if (!currentPlayer?.pendingQuestConfirmation) return;
    socketService.confirmQuest(currentPlayer.pendingQuestConfirmation.questCompleterPlayerId);
  };

  const denyQuestAsWitness = () => {
    if (!currentPlayer?.pendingQuestConfirmation) return;
    socketService.denyQuest(currentPlayer.pendingQuestConfirmation.questCompleterPlayerId);
  };

  const toastBanner = toast && (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md">
      <div
        className={`px-4 py-3 rounded-xl shadow-lg text-sm font-semibold text-white flex items-center justify-between ${
          toast.type === 'error' ? 'bg-red-600' : 'bg-[#14181F]'
        }`}
      >
        <span>{toast.message}</span>
        <button
          type="button"
          onClick={() => setToast(null)}
          className="ml-3 text-white/75 hover:text-white"
        >
          ✕
        </button>
      </div>
    </div>
  );

  // Connecting or rejoining
  if (!isConnected || isRejoining) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        {toastBanner}
        <div className="sf-card max-w-sm w-full p-8 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#D94A2B] text-white font-extrabold text-xl mb-4">
            SG
          </div>
          <h1 className="text-xl font-extrabold text-[#14181F] mb-2">
            Secret Game · San Francisco
          </h1>
          <div className="animate-spin w-6 h-6 border-2 border-[#D94A2B] border-t-transparent rounded-full mx-auto my-3" />
          <p className="text-sm text-[#5C6470]">
            {!isConnected ? 'Connecting to SF game servers...' : 'Rejoining your location...'}
          </p>
        </div>
      </div>
    );
  }

  // Home: 50 San Francisco Locations Directory
  if (!currentPlayer) {
    return (
      <>
        {toastBanner}
        <LocationDirectory
          directory={directory}
          isConnected={isConnected}
          capacityBanner={capacityBanner}
          onDismissCapacityBanner={() => setCapacityBanner(null)}
          onJoinLocation={joinLocation}
        />
      </>
    );
  }

  // Lobby screen (always-open location lobby)
  if (gameState && !gameState.gameStarted) {
    return (
      <>
        {toastBanner}
        <Lobby
          currentPlayer={currentPlayer}
          gameState={gameState}
          directory={directory}
          onStartGame={startGame}
          onLeaveGame={leaveGame}
        />
      </>
    );
  }

  // Victory / Game Over screen
  if (gameState?.gameOver) {
    const sortedPlayers = [...gameState.players].sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.kills !== a.kills) return b.kills - a.kills;
      return b.questsCompleted - a.questsCompleted;
    });
    const winner = gameState.players.find(p => p.id === gameState.winnerId);
    const winnerAvatar = winner
      ? generateEvolvedRustinAvatar(winner.id, winner.kills, winner.questsCompleted)
      : null;

    return (
      <div className="min-h-screen pb-12">
        {toastBanner}
        <header className="bg-[#F5F2EB]/95 border-b border-[#E4DFD5]">
          <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
            <span className="text-sm font-extrabold text-[#14181F]">
              {gameState.locationName}
            </span>
            <button
              type="button"
              onClick={leaveGame}
              className="text-xs font-bold text-[#5C6470] hover:text-[#14181F]"
            >
              Browse SF Locations
            </button>
          </div>
        </header>

        <main className="max-w-lg mx-auto px-4 pt-6 space-y-4">
          <div className="sf-card p-6 text-center">
            <div className="text-xs font-extrabold uppercase tracking-wider text-[#D94A2B] mb-2">
              Game Over · {gameState.locationName}
            </div>
            {winner && winnerAvatar && (
              <>
                <div
                  className="w-24 h-24 mx-auto mb-3 rounded-2xl overflow-hidden border-2 border-[#D94A2B] bg-[#F5F2EB]"
                  dangerouslySetInnerHTML={{ __html: winnerAvatar.svg }}
                />
                <h1 className="text-2xl font-extrabold text-[#14181F] mb-5">
                  {winner.name} Wins
                </h1>
              </>
            )}

            <div className="text-left space-y-2 mb-6">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#5C6470]">
                Final Standings
              </div>
              {sortedPlayers.map((p, idx) => (
                <div
                  key={p.id}
                  className={`flex items-center justify-between p-3 rounded-xl border ${
                    p.id === gameState.winnerId
                      ? 'bg-[#FDF6F4] border-[#D94A2B]/40'
                      : 'bg-[#FAF8F4] border-[#ECE7DD]'
                  }`}
                >
                  <div className="font-bold text-sm text-[#14181F]">
                    {idx + 1}. {p.name}
                    {p.id === currentPlayer.id && (
                      <span className="ml-1 text-xs text-[#D94A2B]">(You)</span>
                    )}
                  </div>
                  <div className="font-mono-num text-xs font-bold text-[#5C6470]">
                    <span className="text-[#14181F] mr-2">{p.score} pts</span>
                    {p.kills}K · {p.questsCompleted}Q{p.roundsWon > 0 ? ` · ${p.roundsWon}W` : ''}
                  </div>
                </div>
              ))}
            </div>

            {currentPlayer.isHost ? (
              <button type="button" onClick={resetGame} className="btn-primary">
                Play Again at {gameState.locationName}
              </button>
            ) : (
              <p className="text-xs font-medium text-[#5C6470]">
                Waiting for the host to start another round...
              </p>
            )}
          </div>
        </main>
      </div>
    );
  }

  // Active Game Screen
  return (
    <div className="min-h-screen pb-12">
      {toastBanner}
      <header className="bg-[#F5F2EB]/95 backdrop-blur border-b border-[#E4DFD5] sticky top-0 z-20">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-sm font-extrabold text-[#14181F] truncate">
              {gameState?.locationName || currentPlayer.locationName}
            </div>
            <div className="font-mono-num text-[11px] font-bold text-[#1D6F4E]">
              {gameState ? `${gameState.aliveCount}/${gameState.playerCount} ALIVE` : 'LIVE'}
            </div>
          </div>

          <button
            type="button"
            onClick={leaveGame}
            className="text-xs font-bold text-[#5C6470] hover:text-red-700 px-2.5 py-1.5 rounded-lg hover:bg-red-50 transition-colors"
          >
            Leave Game
          </button>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 pt-5 space-y-5">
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

        {/* Live Scoreboard */}
        {gameState && (
          <section className="sf-card p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#14181F]">
                  Live Scoreboard
                </h3>
                <p className="text-[11px] text-[#5C6470]">
                  100 pts/kill · 50 pts/quest · Offline &gt;2m = eliminated
                </p>
              </div>
              <span className="font-mono-num text-[11px] font-bold text-[#5C6470]">
                {gameState.aliveCount}/{gameState.playerCount} ALIVE
              </span>
            </div>
            <div className="space-y-1.5">
              {gameState.players.map((p, idx) => (
                <div
                  key={p.id}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-xl border text-sm ${
                    p.id === currentPlayer.id
                      ? 'bg-[#FDF6F4] border-[#D94A2B]/35'
                      : 'bg-[#FAF8F4] border-[#ECE7DD]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-mono-num text-xs font-bold text-[#5C6470] w-5">
                      #{idx + 1}
                    </span>
                    <span
                      className={`w-2 h-2 rounded-full flex-shrink-0 ${
                        !p.isAlive
                          ? 'bg-stone-400'
                          : p.connected === false
                          ? 'bg-amber-500'
                          : 'bg-[#1D6F4E]'
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`font-bold truncate ${
                            p.isAlive ? 'text-[#14181F]' : 'text-[#5C6470] line-through'
                          }`}
                        >
                          {p.name}
                        </span>
                        {p.id === currentPlayer.id && (
                          <span className="text-[11px] font-bold text-[#D94A2B]">(You)</span>
                        )}
                      </div>
                      <div className="text-[11px] text-[#5C6470]">
                        {!p.isAlive
                          ? p.eliminatedReason === 'offline'
                            ? 'Eliminated (offline >2m)'
                            : 'Eliminated'
                          : p.connected === false
                          ? 'Offline (<2m grace)'
                          : 'Alive'}
                      </div>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="font-mono-num text-xs font-extrabold text-[#14181F]">
                      {p.score} pts
                    </div>
                    <div className="font-mono-num text-[11px] text-[#5C6470]">
                      {p.kills}K · {p.questsCompleted}Q{p.roundsWon > 0 ? ` · ${p.roundsWon}W` : ''}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
