import React, { useState, useEffect, useCallback, useRef } from 'react';
import LocationDirectory, { CapacityMeter } from './components/LocationDirectory';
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
        className={`px-4 py-3 rounded-xl shadow-[3px_3px_0_#16181D] border-[1.5px] border-[#16181D] text-sm font-semibold text-white flex items-center justify-between ${
          toast.type === 'error' ? 'bg-red-600' : 'bg-[#16181D]'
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
        <div className="sf-dossier-card max-w-sm w-full p-8 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#C84326] text-white border-[1.5px] border-[#16181D] shadow-[2px_2px_0_#16181D] mb-4">
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M4 18h16M7 18V5M17 18V5M7 9h10M7 13h10M2 14c3 0 5-4 5-9M22 14c-3 0-5-4-5-9M7 5c2.5 5 7.5 5 10 0" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <h1 className="font-display text-2xl font-bold text-[#16181D] mb-2">
            Secret Game · SF
          </h1>
          <div className="animate-spin w-6 h-6 border-2 border-[#C84326] border-t-transparent rounded-full mx-auto my-3" />
          <p className="font-mono-num text-xs uppercase tracking-wider text-[#5A606B]">
            {!isConnected ? 'Establishing uplink...' : 'Restoring field dossier...'}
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

  // Lobby screen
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
      <div className="min-h-screen pb-14">
        {toastBanner}
        <header className="bg-[#F2EDE2]/95 border-b border-[#D9D0BF]">
          <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
            <span className="font-display text-base font-bold text-[#16181D]">
              {gameState.locationName}
            </span>
            <button
              type="button"
              onClick={leaveGame}
              className="font-mono-num text-xs font-bold text-[#5A606B] hover:text-[#16181D]"
            >
              50 SF ZONES →
            </button>
          </div>
        </header>

        <main className="max-w-lg mx-auto px-4 pt-6 space-y-4">
          <div className="sf-dossier-card overflow-hidden">
            <div className="px-5 py-2.5 bg-[#16181D] text-[#F2EDE2] font-mono-num text-[11px] uppercase tracking-widest flex justify-between">
              <span>Operation Complete</span>
              <span>{gameState.locationName}</span>
            </div>
            <div className="p-6 text-center">
              {winner && winnerAvatar && (
                <>
                  <div
                    className="w-24 h-24 mx-auto mb-3 rounded-2xl overflow-hidden border-2 border-[#16181D] shadow-[3px_3px_0_#C84326] bg-[#F2EDE2]"
                    dangerouslySetInnerHTML={{ __html: winnerAvatar.svg }}
                  />
                  <span className="sf-stamp text-[10px] font-bold px-2.5 py-0.5 rounded bg-orange-50 text-[#C84326] border-[#C84326]">
                    LAST SURVIVOR · +150 PTS
                  </span>
                  <h1 className="font-display text-3xl font-bold text-[#16181D] mt-2 mb-5">
                    {winner.name} Wins
                  </h1>
                </>
              )}

              <div className="text-left space-y-2 mb-6">
                <div className="font-mono-num text-[11px] font-bold uppercase tracking-wider text-[#5A606B] pb-2 sf-perforation">
                  Final Ledger
                </div>
                {sortedPlayers.map((p, idx) => (
                  <div
                    key={p.id}
                    className={`flex items-center justify-between p-3 rounded-xl border-[1.5px] ${
                      p.id === gameState.winnerId
                        ? 'bg-[#FDF4F0] border-[#C84326]'
                        : 'bg-[#FAF7F0] border-[#E4DDD0]'
                    }`}
                  >
                    <div className="font-bold text-sm text-[#16181D]">
                      <span className="font-mono-num text-xs text-[#5A606B] mr-2">
                        #{String(idx + 1).padStart(2, '0')}
                      </span>
                      {p.name}
                      {p.id === currentPlayer.id && (
                        <span className="ml-1.5 text-xs text-[#C84326]">(You)</span>
                      )}
                    </div>
                    <div className="font-mono-num text-xs font-bold text-[#5A606B]">
                      <span className="text-[#16181D] mr-2">{p.score} PTS</span>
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
                <p className="text-xs font-medium text-[#5A606B]">
                  Waiting for the Field Lead to start another round...
                </p>
              )}
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Active Game Screen
  return (
    <div className="min-h-screen pb-14">
      {toastBanner}
      <header className="bg-[#F2EDE2]/95 backdrop-blur border-b border-[#D9D0BF] sticky top-0 z-20">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="font-display text-base font-bold text-[#16181D] truncate">
              {gameState?.locationName || currentPlayer.locationName}
            </div>
            <div className="font-mono-num text-[11px] font-bold text-[#1B6B4B]">
              {gameState ? `${gameState.aliveCount}/${gameState.playerCount} AGENTS ALIVE` : 'LIVE'}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <CapacityMeter
              active={directory.activeGameCount}
              max={directory.maxConcurrentGames}
            />
            <button
              type="button"
              onClick={leaveGame}
              className="font-mono-num text-[11px] font-bold text-[#5A606B] hover:text-red-700 px-2 py-1.5 rounded-lg hover:bg-red-50 transition-colors"
            >
              LEAVE
            </button>
          </div>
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

        {/* Ranked Live Scoreboard Ledger */}
        {gameState && (
          <section className="sf-card p-5">
            <div className="flex items-center justify-between pb-3 mb-3 sf-perforation">
              <div>
                <h3 className="font-mono-num text-xs font-bold uppercase tracking-wider text-[#16181D]">
                  Live Scoreboard
                </h3>
                <p className="text-[11px] text-[#5A606B]">
                  100/kill · 50/quest · Offline &gt;2m = eliminated
                </p>
              </div>
              <span className="font-mono-num text-[11px] font-bold text-[#5A606B]">
                {gameState.aliveCount}/{gameState.playerCount} ALIVE
              </span>
            </div>
            <div className="space-y-1.5">
              {gameState.players.map((p, idx) => (
                <div
                  key={p.id}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-xl border-[1.5px] text-sm ${
                    p.id === currentPlayer.id
                      ? 'bg-[#FDF4F0] border-[#C84326]/60'
                      : 'bg-[#FAF7F0] border-[#E4DDD0]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-mono-num text-xs font-bold text-[#5A606B] w-6">
                      #{String(idx + 1).padStart(2, '0')}
                    </span>
                    <span
                      className={`w-2 h-2 rounded-full flex-shrink-0 ${
                        !p.isAlive
                          ? 'bg-stone-400'
                          : p.connected === false
                          ? 'bg-amber-500'
                          : 'bg-[#1B6B4B]'
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`font-bold truncate ${
                            p.isAlive ? 'text-[#16181D]' : 'text-[#5A606B] line-through'
                          }`}
                        >
                          {p.name}
                        </span>
                        {p.id === currentPlayer.id && (
                          <span className="text-[11px] font-bold text-[#C84326]">(You)</span>
                        )}
                      </div>
                      <div className="font-mono-num text-[10px] uppercase tracking-wide text-[#5A606B]">
                        {!p.isAlive
                          ? p.eliminatedReason === 'offline'
                            ? 'Eliminated · Offline >2m'
                            : 'Eliminated'
                          : p.connected === false
                          ? 'Offline (<2m grace)'
                          : 'Active'}
                      </div>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="font-mono-num text-xs font-extrabold text-[#16181D]">
                      {p.score} PTS
                    </div>
                    <div className="font-mono-num text-[10px] text-[#5A606B]">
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
