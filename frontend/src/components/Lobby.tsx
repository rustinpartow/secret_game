import React, { useState } from 'react';
import { DirectorySnapshot, Player, PublicGameState } from '../types/game';
import { generateEvolvedRustinAvatar, getAvatarEvolution } from '../utils/avatars';

interface LobbyProps {
  currentPlayer: Player;
  gameState: PublicGameState;
  directory: DirectorySnapshot;
  onStartGame: () => void;
  onLeaveGame: () => void;
}

const Lobby: React.FC<LobbyProps> = ({
  currentPlayer,
  gameState,
  directory,
  onStartGame,
  onLeaveGame
}) => {
  const canStartGame = Boolean(currentPlayer.isHost && gameState.playerCount >= 2);
  const atCapacity = directory.activeGameCount >= directory.maxConcurrentGames;
  const [copied, setCopied] = useState(false);

  const copyInviteLink = async () => {
    const url = `${window.location.origin}${window.location.pathname}?location=${encodeURIComponent(
      gameState.locationId
    )}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="min-h-screen pb-12">
      {/* Top Bar */}
      <header className="bg-[#F5F2EB]/95 backdrop-blur border-b border-[#E4DFD5] sticky top-0 z-20">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onLeaveGame}
            className="text-xs font-bold text-[#5C6470] hover:text-[#14181F] px-2.5 py-1.5 rounded-lg hover:bg-[#EAE5DC] transition-colors"
          >
            ← All 50 SF Locations
          </button>
          <span
            className={`font-mono-num text-xs font-bold px-2.5 py-1 rounded-lg border ${
              atCapacity
                ? 'bg-red-50 text-red-700 border-red-200'
                : 'bg-white text-[#14181F] border-[#E4DFD5]'
            }`}
          >
            {directory.activeGameCount}/{directory.maxConcurrentGames} LIVE
          </span>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 pt-5 space-y-4">
        {/* Location Hero Card */}
        <section className="sf-card p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#D94A2B]">
                {gameState.locationCategory} · {gameState.locationNeighborhood}
              </div>
              <h1 className="text-2xl font-extrabold text-[#14181F] mt-0.5">
                {gameState.locationName}
              </h1>
              <p className="text-xs text-[#5C6470] mt-1">
                Always-open San Francisco lobby
              </p>
            </div>
            <button
              type="button"
              onClick={copyInviteLink}
              className="px-3 py-2 rounded-xl text-xs font-bold bg-[#F5F2EB] hover:bg-[#EAE5DC] text-[#14181F] border border-[#E4DFD5] whitespace-nowrap transition-colors"
            >
              {copied ? 'Link Copied ✓' : 'Copy Invite Link'}
            </button>
          </div>
        </section>

        {/* Capacity Warning if 10/10 games already live */}
        {atCapacity && (
          <div className="bg-amber-50 border border-amber-300 text-amber-900 rounded-2xl p-4 text-sm">
            <div className="font-bold mb-0.5">
              City Capacity Full ({directory.activeGameCount}/{directory.maxConcurrentGames} Active Games)
            </div>
            <p className="text-xs text-amber-800">
              Starting an 11th game right now will return this lobby to the directory until a live game finishes.
            </p>
          </div>
        )}

        {/* Player Roster */}
        <section className="sf-card p-5">
          <div className="flex items-center justify-between mb-3.5">
            <h2 className="text-base font-extrabold text-[#14181F]">
              Players in Lobby ({gameState.playerCount})
            </h2>
            <span className="text-xs text-[#5C6470] font-medium">Min 2 to start</span>
          </div>

          <div className="space-y-2.5">
            {gameState.players.map((player) => {
              const evolvedAvatar = generateEvolvedRustinAvatar(
                player.id,
                player.kills,
                player.questsCompleted
              );
              const evolution = getAvatarEvolution(player.kills, player.questsCompleted);

              return (
                <div
                  key={player.id}
                  className={`flex items-center justify-between p-3 rounded-xl border ${
                    player.id === currentPlayer.id
                      ? 'bg-[#FDF6F4] border-[#D94A2B]/40'
                      : 'bg-[#FAF8F4] border-[#ECE7DD]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-11 h-11 rounded-xl overflow-hidden border border-[#E4DFD5] bg-white flex-shrink-0"
                      dangerouslySetInnerHTML={{ __html: evolvedAvatar.svg }}
                    />
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-[#14181F] truncate">
                        {player.name}
                        {player.id === currentPlayer.id && (
                          <span className="ml-1.5 text-xs font-semibold text-[#D94A2B]">
                            (You)
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-[#5C6470]">
                        {player.isHost ? 'Host' : 'Player'} · {evolution.title} Lv.{evolution.level}
                      </div>
                    </div>
                  </div>

                  <div className="text-right flex-shrink-0">
                    {player.score > 0 && (
                      <div className="font-mono-num text-xs font-bold text-[#14181F]">
                        {player.score} pts
                      </div>
                    )}
                    <span className="text-xs font-bold text-[#1D6F4E] whitespace-nowrap">
                      {player.connected === false ? 'Offline (<2m)' : 'Ready'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Primary Action */}
        <div>
          {currentPlayer.isHost ? (
            <button
              type="button"
              onClick={onStartGame}
              disabled={!canStartGame}
              className="btn-primary"
            >
              {canStartGame
                ? `Start Game at ${gameState.locationName}`
                : `Waiting for ${2 - gameState.playerCount} more player...`}
            </button>
          ) : (
            <div className="sf-card p-4 text-center bg-[#FAF8F4]">
              <p className="font-bold text-sm text-[#14181F]">
                Waiting for host to start
              </p>
              <p className="text-xs text-[#5C6470] mt-1">
                {gameState.players.find(p => p.isHost)?.name || 'The host'} will launch the hunt when everyone is here.
              </p>
            </div>
          )}
        </div>

        {/* How to Play */}
        <section className="sf-card p-5">
          <h3 className="text-sm font-extrabold text-[#14181F] mb-2">How It Works</h3>
          <ul className="text-xs text-[#5C6470] space-y-1.5 leading-relaxed">
            <li>1. Everyone receives one secret target in a closed circle (Alice → Bob → Cory → Alice).</li>
            <li>2. Complete your mission on your target, then declare the elimination.</li>
            <li>3. Once confirmed, you inherit their target (+100 pts) and a fresh mission.</li>
            <li>4. Stay active: logging off for more than 2 minutes eliminates you automatically.</li>
            <li>5. Eliminated players switch to {gameState.locationName} quests (+50 pts each, verified by a witness).</li>
          </ul>
        </section>
      </main>
    </div>
  );
};

export default Lobby;
