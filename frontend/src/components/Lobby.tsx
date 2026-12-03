import React, { useState, useEffect } from 'react';
import { ActiveSession, Player, PublicGameState } from '../types/game';
import { generateEvolvedRustinAvatar, getAvatarEvolution } from '../utils/avatars';
import { socketService } from '../services/SocketService';

interface LobbyProps {
  currentPlayer: Player;
  gameState: PublicGameState;
  onStartGame: () => void;
  onLeaveGame: () => void;
}

const Lobby: React.FC<LobbyProps> = ({ currentPlayer, gameState, onStartGame, onLeaveGame }) => {
  const canStartGame = Boolean(currentPlayer.isHost && gameState.playerCount >= 2);
  const [activeSessions, setActiveSessions] = useState<ActiveSession[]>([]);
  const [showActiveSessions, setShowActiveSessions] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const unsub = socketService.onActiveSessions((sessions: ActiveSession[]) => {
      setActiveSessions(sessions.filter(s => s.code !== gameState.sessionCode));
    });

    socketService.getActiveSessions();
    return unsub;
  }, [gameState.sessionCode]);

  const copyInviteLink = async () => {
    const url = `${window.location.origin}${window.location.pathname}?code=${gameState.sessionCode}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="max-w-md mx-auto pb-8">
      {/* Header */}
      <div className="text-center mb-6 text-white">
        <h1 className="text-3xl font-bold mb-1">🎯 Secret Game</h1>
        <p className="text-base opacity-90">Lobby · Golden Gate Park Hunt</p>
        <div className="mt-3 inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-xl">
          <span className="text-sm opacity-90">Session Code:</span>
          <span className="font-mono text-xl font-extrabold tracking-widest">
            {gameState.sessionCode}
          </span>
          <button
            type="button"
            onClick={copyInviteLink}
            className="ml-1 text-xs font-semibold bg-white text-indigo-700 hover:bg-indigo-50 px-2.5 py-1 rounded-lg transition-colors"
          >
            {copied ? 'Copied!' : 'Copy Link'}
          </button>
        </div>
      </div>

      {/* Player List */}
      <div className="card mb-5">
        <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center justify-between">
          <span>👥 Players in Lobby ({gameState.playerCount})</span>
          <span className="text-xs font-normal text-gray-500">Min 2 to start</span>
        </h2>

        <div className="space-y-3">
          {gameState.players.map((player) => {
            const evolvedAvatar = generateEvolvedRustinAvatar(player.id, player.kills, player.questsCompleted);
            const evolution = getAvatarEvolution(player.kills, player.questsCompleted);

            return (
              <div
                key={player.id}
                className={`flex items-center justify-between p-3 rounded-xl ${
                  player.id === currentPlayer.id
                    ? 'bg-indigo-50 border-2 border-indigo-300'
                    : 'bg-gray-50 border border-gray-100'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div
                    className="w-12 h-12 rounded-full overflow-hidden border-2 border-gray-200 flex-shrink-0"
                    dangerouslySetInnerHTML={{ __html: evolvedAvatar.svg }}
                  />
                  <div>
                    <div className="font-semibold text-gray-900">
                      {player.name}
                      {player.id === currentPlayer.id && (
                        <span className="ml-1.5 text-xs font-medium text-indigo-600">(You)</span>
                      )}
                    </div>
                    <div className="text-xs text-gray-600">
                      {player.isHost ? '👑 Host' : 'Player'} · {evolution.title} Lv.{evolution.level}
                    </div>
                    {(player.kills > 0 || player.questsCompleted > 0) && (
                      <div className="text-xs text-gray-500 mt-0.5">
                        ⚔️ {player.kills} kills · 🌿 {player.questsCompleted} quests
                      </div>
                    )}
                  </div>
                </div>

                <div className="text-xs font-semibold text-emerald-600">
                  {player.connected === false ? 'Reconnecting...' : 'Ready ✓'}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Start Game / Waiting */}
      <div className="mb-5">
        {currentPlayer.isHost ? (
          <button
            onClick={onStartGame}
            disabled={!canStartGame}
            className="btn-secondary"
          >
            {canStartGame
              ? '🚀 Start Game!'
              : `Waiting for ${2 - gameState.playerCount} more player(s)...`}
          </button>
        ) : (
          <div className="bg-amber-50 border border-amber-200 text-amber-900 px-5 py-4 rounded-2xl text-center shadow-sm">
            <p className="font-semibold">⏳ Waiting for host to start the game</p>
            <p className="text-sm mt-1 opacity-80">
              {gameState.players.find(p => p.isHost)?.name || 'Host'} will start when everyone is in
            </p>
          </div>
        )}
      </div>

      {/* How to Play */}
      <div className="card mb-5">
        <h3 className="text-base font-bold text-gray-800 mb-2">📋 How to Play</h3>
        <ul className="text-sm text-gray-600 space-y-1.5">
          <li>• Everyone gets a secret target and a subtle social mission.</li>
          <li>• Complete your mission on your target, then declare the elimination.</li>
          <li>• Your target confirms it, and you inherit their target!</li>
          <li>• Eliminated players get fun Golden Gate Park quests to complete with a witness.</li>
        </ul>
      </div>

      {/* Other Active Sessions */}
      {activeSessions.length > 0 && (
        <div className="card mb-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-700">🌐 Other Active Games</h3>
            <button
              type="button"
              onClick={() => setShowActiveSessions(!showActiveSessions)}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
            >
              {showActiveSessions ? 'Hide' : `Show (${activeSessions.length})`}
            </button>
          </div>

          {showActiveSessions && (
            <div className="space-y-2 mt-3">
              {activeSessions.map((session) => (
                <div key={session.code} className="flex items-center justify-between p-2.5 bg-gray-50 rounded-lg text-sm">
                  <span className="font-mono font-bold text-gray-800">{session.code}</span>
                  <span className="text-gray-600">
                    {session.playerCount}p · {session.gameStarted ? '🎮 In Progress' : '⏳ Lobby'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Leave Lobby */}
      <div className="text-center">
        <button
          type="button"
          onClick={onLeaveGame}
          className="text-sm text-white/80 hover:text-white underline"
        >
          Leave Lobby
        </button>
      </div>
    </div>
  );
};

export default Lobby;
