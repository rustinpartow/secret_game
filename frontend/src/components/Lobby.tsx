import React, { useState } from 'react';
import { DirectorySnapshot, Player, PublicGameState } from '../types/game';
import { generateEvolvedRustinAvatar, getAvatarEvolution } from '../utils/avatars';
import { CapacityMeter } from './LocationDirectory';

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
    <div className="min-h-screen pb-14">
      <header className="bg-[#F2EDE2]/95 backdrop-blur border-b border-[#D9D0BF] sticky top-0 z-20">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onLeaveGame}
            className="font-mono-num text-xs font-bold text-[#5A606B] hover:text-[#16181D] px-2.5 py-1.5 rounded-lg hover:bg-[#E8E1D2] transition-colors"
          >
            ← 50 SF ZONES
          </button>
          <CapacityMeter
            active={directory.activeGameCount}
            max={directory.maxConcurrentGames}
          />
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 pt-5 space-y-4">
        {/* Drop Zone Dossier Card */}
        <section className="sf-dossier-card overflow-hidden">
          <div className="px-5 py-2.5 bg-[#16181D] text-[#F2EDE2] flex items-center justify-between text-[11px] font-mono-num uppercase tracking-wider">
            <span>{gameState.locationCategory}</span>
            <span>{gameState.locationNeighborhood}</span>
          </div>
          <div className="p-5 flex items-start justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl font-bold text-[#16181D] leading-tight">
                {gameState.locationName}
              </h1>
              <p className="text-xs text-[#5A606B] mt-1">
                Staging lobby · Share this link so friends drop straight in
              </p>
            </div>
            <button
              type="button"
              onClick={copyInviteLink}
              className="px-3 py-2 rounded-xl text-xs font-bold bg-[#F2EDE2] hover:bg-[#E8E1D2] text-[#16181D] border-[1.5px] border-[#16181D] whitespace-nowrap transition-colors"
            >
              {copied ? 'Copied ✓' : 'Copy Link'}
            </button>
          </div>
        </section>

        {/* Capacity Warning if 10/10 games already live */}
        {atCapacity && (
          <div className="bg-amber-50 border-2 border-amber-500 text-amber-950 rounded-2xl p-4 text-sm">
            <div className="font-mono-num text-[11px] font-bold uppercase tracking-wider text-amber-800 mb-0.5">
              City Capacity Full ({directory.activeGameCount}/{directory.maxConcurrentGames} Live)
            </div>
            <p className="text-xs text-amber-900">
              Starting an 11th game right now will return this lobby to the directory until an active SF hunt finishes.
            </p>
          </div>
        )}

        {/* Agent Manifest */}
        <section className="sf-card p-5">
          <div className="flex items-center justify-between pb-3 mb-3 sf-perforation">
            <h2 className="font-mono-num text-xs font-bold uppercase tracking-wider text-[#16181D]">
              Agent Manifest ({gameState.playerCount})
            </h2>
            <span className="font-mono-num text-[11px] text-[#5A606B]">MIN 2 TO LAUNCH</span>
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
                  className={`flex items-center justify-between p-3 rounded-xl border-[1.5px] ${
                    player.id === currentPlayer.id
                      ? 'bg-[#FDF4F0] border-[#C84326]'
                      : 'bg-[#FAF7F0] border-[#E4DDD0]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-11 h-11 rounded-xl overflow-hidden border-[1.5px] border-[#16181D] bg-white flex-shrink-0"
                      dangerouslySetInnerHTML={{ __html: evolvedAvatar.svg }}
                    />
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-[#16181D] truncate">
                        {player.name}
                        {player.id === currentPlayer.id && (
                          <span className="ml-1.5 text-xs font-bold text-[#C84326]">(You)</span>
                        )}
                      </div>
                      <div className="text-xs text-[#5A606B]">
                        {player.isHost ? 'Field Lead' : 'Agent'} · {evolution.title} Lv.{evolution.level}
                      </div>
                    </div>
                  </div>

                  <div className="text-right flex-shrink-0">
                    {player.score > 0 && (
                      <div className="font-mono-num text-xs font-bold text-[#16181D]">
                        {player.score} PTS
                      </div>
                    )}
                    <span className="font-mono-num text-[11px] font-bold text-[#1B6B4B] whitespace-nowrap">
                      {player.connected === false ? 'OFFLINE <2M' : 'READY ✓'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Primary Launch CTA */}
        <div>
          {currentPlayer.isHost ? (
            <button
              type="button"
              onClick={onStartGame}
              disabled={!canStartGame}
              className="btn-primary"
            >
              {canStartGame
                ? `Launch Hunt at ${gameState.locationName}`
                : `Waiting for ${2 - gameState.playerCount} more agent...`}
            </button>
          ) : (
            <div className="sf-card p-4 text-center bg-[#FAF7F0]">
              <p className="font-bold text-sm text-[#16181D]">
                Standing by for Field Lead
              </p>
              <p className="text-xs text-[#5A606B] mt-1">
                {gameState.players.find(p => p.isHost)?.name || 'The host'} will start the hunt when everyone is checked in.
              </p>
            </div>
          )}
        </div>

        {/* Field Briefing */}
        <section className="sf-card p-5">
          <h3 className="font-mono-num text-xs font-bold uppercase tracking-wider text-[#16181D] mb-2.5">
            Field Briefing
          </h3>
          <ul className="text-xs text-[#5A606B] space-y-1.5 leading-relaxed">
            <li>1. Everyone gets one secret target in a closed loop (Alice → Bob → Cory → Alice).</li>
            <li>2. Pull off your social mission discreetly, then declare the elimination.</li>
            <li>3. Once confirmed, you score +100 pts and inherit their target + a fresh mission.</li>
            <li>4. Stay active: going offline for more than 2 minutes eliminates you automatically.</li>
            <li>5. Eliminated agents switch to {gameState.locationName} quests (+50 pts, witness-verified).</li>
          </ul>
        </section>
      </main>
    </div>
  );
};

export default Lobby;
