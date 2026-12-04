import React, { useState } from 'react';
import { Player, PublicGameState } from '../types/game';
import { generateEvolvedRustinAvatar, getAvatarEvolution } from '../utils/avatars';

interface PlayerCardProps {
  player: Player;
  currentTarget?: Player | null;
  gameState?: PublicGameState | null;
  onDeclareKill: () => void;
  onConfirmDeath: () => void;
  onDenyKill: () => void;
  onSelfEliminate: () => void;
  onRequestQuestConfirmation: (witnessId: string) => void;
  onConfirmQuestAsWitness: () => void;
  onDenyQuestAsWitness: () => void;
}

const PlayerCard: React.FC<PlayerCardProps> = ({
  player,
  currentTarget,
  gameState,
  onDeclareKill,
  onConfirmDeath,
  onDenyKill,
  onSelfEliminate,
  onRequestQuestConfirmation,
  onConfirmQuestAsWitness,
  onDenyQuestAsWitness
}) => {
  const evolvedAvatar = generateEvolvedRustinAvatar(player.id, player.kills, player.questsCompleted);
  const evolution = getAvatarEvolution(player.kills, player.questsCompleted);
  const totalAchievements = player.kills + player.questsCompleted;

  const [isRedacted, setIsRedacted] = useState(false);
  const [showWitnessSelection, setShowWitnessSelection] = useState(false);
  const [confirmingSelfOut, setConfirmingSelfOut] = useState(false);

  const potentialWitnesses = gameState?.players.filter(p => p.id !== player.id) || [];

  const nextLevelThreshold =
    evolution.level === 0 ? 1
    : evolution.level === 1 ? 3
    : evolution.level === 2 ? 5
    : evolution.level === 3 ? 7
    : 10;

  const targetAvatar = currentTarget
    ? generateEvolvedRustinAvatar(currentTarget.id, currentTarget.kills, currentTarget.questsCompleted)
    : null;

  return (
    <div className="space-y-4">
      {/* Urgent Dispatch: Elimination Claim */}
      {player.pendingKillConfirmation && (
        <div className="bg-red-50 border-2 border-red-600 rounded-2xl p-5 shadow-[4px_4px_0_#DC2626]">
          <div className="font-mono-num text-[11px] font-bold uppercase tracking-widest text-red-700 text-center mb-1">
            Urgent Dispatch // Elimination Claim
          </div>
          <p className="text-red-950 text-center text-base mb-4">
            <strong className="font-display text-xl">{player.pendingKillConfirmation.killerName}</strong>{' '}
            claims to have eliminated you.
          </p>
          <div className="space-y-2.5">
            <button type="button" onClick={onConfirmDeath} className="btn-danger">
              Confirm — They Got Me
            </button>
            <button
              type="button"
              onClick={onDenyKill}
              className="w-full py-2.5 px-4 rounded-xl bg-white border-[1.5px] border-red-400 text-red-700 font-bold text-sm hover:bg-red-100 transition-colors"
            >
              Deny — I&apos;m Still Alive
            </button>
          </div>
        </div>
      )}

      {/* Pending Quest Witness Request */}
      {player.pendingQuestConfirmation && (
        <div className="bg-amber-50 border-2 border-amber-500 rounded-2xl p-5 shadow-[4px_4px_0_#D97706]">
          <div className="font-mono-num text-[11px] font-bold uppercase tracking-widest text-amber-800 mb-1">
            Field Verification // Quest Witness
          </div>
          <p className="text-sm text-amber-950 mb-2">
            <strong>{player.pendingQuestConfirmation.questCompleterName}</strong> asks you to verify:
          </p>
          <p className="text-sm text-amber-950 bg-white rounded-xl p-3 mb-3 italic border border-amber-300">
            &ldquo;{player.pendingQuestConfirmation.questDescription}&rdquo;
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onConfirmQuestAsWitness}
              className="flex-1 py-2.5 px-3 bg-[#1B6B4B] text-white font-bold text-sm rounded-xl hover:brightness-95 transition-all"
            >
              Verify ✓
            </button>
            <button
              type="button"
              onClick={onDenyQuestAsWitness}
              className="flex-1 py-2.5 px-3 bg-white border-[1.5px] border-red-400 text-red-700 font-bold text-sm rounded-xl hover:bg-red-50 transition-colors"
            >
              Deny ✕
            </button>
          </div>
        </div>
      )}

      {/* Alive View: Classified Target Dossier with 1-Tap Redaction Shield */}
      {player.isAlive && currentTarget && (
        <section className="sf-dossier-card overflow-hidden">
          <div className="px-4 py-2.5 bg-[#16181D] text-[#F2EDE2] flex items-center justify-between gap-2">
            <span className="font-mono-num text-[11px] font-bold uppercase tracking-widest text-[#F0A08E]">
              {isRedacted ? 'Dossier Sealed' : 'Classified Target'}
            </span>
            <button
              type="button"
              onClick={() => setIsRedacted(r => !r)}
              className="font-mono-num text-[11px] font-bold px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/20 text-white transition-colors"
              title="Quickly hide your target if someone looks at your phone"
            >
              {isRedacted ? 'Unseal Dossier' : 'Hide Screen'}
            </button>
          </div>

          <div className="p-5">
            {isRedacted ? (
              <button
                type="button"
                onClick={() => setIsRedacted(false)}
                className="w-full text-left p-5 rounded-xl bg-[#FAF7F0] border-2 border-dashed border-[#16181D] hover:bg-[#F2EDE2] transition-colors space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="sf-stamp text-[10px] font-bold px-2 py-0.5 rounded bg-[#16181D] text-[#F2EDE2] border-[#16181D]">
                    REDACTED
                  </span>
                  <span className="font-mono-num text-[11px] font-bold text-[#C84326]">
                    TAP TO UNSEAL
                  </span>
                </div>
                <div className="sf-redacted-bar h-6 w-2/3 rounded" />
                <div className="sf-redacted-bar h-4 w-full rounded" />
                <div className="sf-redacted-bar h-4 w-4/5 rounded" />
                <p className="text-xs text-[#5A606B] pt-1">
                  Discreet shield active — safe if your target glances at your phone.
                </p>
              </button>
            ) : (
              <>
                <div className="flex items-center gap-3.5 mb-4">
                  {targetAvatar && (
                    <div
                      className="w-14 h-14 rounded-2xl overflow-hidden border-2 border-[#16181D] bg-[#F2EDE2] flex-shrink-0"
                      dangerouslySetInnerHTML={{ __html: targetAvatar.svg }}
                    />
                  )}
                  <div className="min-w-0">
                    <div className="font-display text-2xl font-bold text-[#16181D] truncate leading-tight">
                      {currentTarget.name}
                    </div>
                    <div className="text-xs text-[#5A606B] mt-0.5">
                      Tap &ldquo;Hide Screen&rdquo; above if they walk up to you.
                    </div>
                  </div>
                </div>

                {player.currentKillMission && (
                  <div className="bg-[#FAF7F0] rounded-xl p-4 border-[1.5px] border-[#D9D0BF] mb-4">
                    <div className="font-mono-num text-[10px] font-bold uppercase tracking-widest text-[#C84326] mb-1">
                      Elimination Objective
                    </div>
                    <p className="text-[#16181D] font-semibold text-base leading-relaxed">
                      {player.currentKillMission}
                    </p>
                  </div>
                )}

                <button type="button" onClick={onDeclareKill} className="btn-primary">
                  Declare Elimination on {currentTarget.name}
                </button>

                {/* Subtle Self-Elimination Option */}
                <div className="mt-3 text-center">
                  {!confirmingSelfOut ? (
                    <button
                      type="button"
                      onClick={() => setConfirmingSelfOut(true)}
                      className="text-xs text-[#5A606B] hover:text-[#16181D] underline"
                    >
                      Need to bow out? Self-eliminate
                    </button>
                  ) : (
                    <div className="mt-2 p-3 bg-[#FAF7F0] rounded-xl border border-[#D9D0BF] text-xs">
                      <p className="text-[#16181D] font-bold mb-2">
                        Switch yourself to {player.locationName} Quest Mode?
                      </p>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmingSelfOut(false);
                            onSelfEliminate();
                          }}
                          className="flex-1 py-2 bg-red-600 text-white rounded-lg font-bold"
                        >
                          Yes, Eliminate Me
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmingSelfOut(false)}
                          className="flex-1 py-2 bg-white border border-[#D9D0BF] text-[#16181D] rounded-lg font-bold"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </section>
      )}

      {/* Dead View: Location Quest Dossier */}
      {!player.isAlive && player.currentQuest && (
        <section className="sf-dossier-card overflow-hidden border-[#1B6B4B] shadow-[4px_4px_0_#1B6B4B]">
          <div className="px-4 py-2.5 bg-[#1B6B4B] text-white flex items-center justify-between">
            <span className="font-mono-num text-[11px] font-bold uppercase tracking-widest">
              Field Quest · {player.locationName}
            </span>
            <span className="font-mono-num text-[11px] font-bold">+50 PTS</span>
          </div>
          <div className="p-5">
            <p className="text-[#16181D] font-semibold leading-relaxed bg-[#FAF7F0] rounded-xl p-4 border border-[#D9D0BF] mb-4">
              {player.currentQuest}
            </p>

            {!showWitnessSelection ? (
              <button
                type="button"
                onClick={() => setShowWitnessSelection(true)}
                className="btn-secondary"
                disabled={potentialWitnesses.length === 0}
              >
                I Completed This Quest
              </button>
            ) : (
              <div className="space-y-2">
                <p className="font-mono-num text-[11px] font-bold uppercase tracking-wider text-[#16181D]">
                  Select a witness to verify:
                </p>
                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                  {potentialWitnesses.map((witness) => (
                    <button
                      key={witness.id}
                      type="button"
                      onClick={() => {
                        onRequestQuestConfirmation(witness.id);
                        setShowWitnessSelection(false);
                      }}
                      className="w-full p-3 text-left bg-[#FAF7F0] border border-[#D9D0BF] rounded-xl hover:bg-emerald-50 hover:border-[#1B6B4B] transition-colors flex items-center justify-between"
                    >
                      <span className="font-bold text-sm text-[#16181D]">{witness.name}</span>
                      <span className="font-mono-num text-[11px] font-bold text-[#5A606B]">
                        {witness.isAlive ? 'ALIVE' : 'QUESTING'}
                      </span>
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setShowWitnessSelection(false)}
                  className="btn-outline"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Agent Credentials Card */}
      <section className="sf-card p-4">
        <div className="flex items-center gap-3.5 mb-3">
          <div
            className="w-14 h-14 rounded-xl overflow-hidden border-[1.5px] border-[#16181D] flex-shrink-0 bg-[#F2EDE2]"
            dangerouslySetInnerHTML={{ __html: evolvedAvatar.svg }}
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-extrabold text-[#16181D] truncate">{player.name}</h2>
              {player.isHost && (
                <span className="sf-stamp text-[10px] font-bold text-amber-800 bg-amber-100 border-amber-400 px-1.5 py-0.5 rounded">
                  LEAD
                </span>
              )}
            </div>
            <div className="text-xs font-semibold text-[#5A606B]">
              {evolution.title} · Lv.{evolution.level}
            </div>
            <div className="font-mono-num flex flex-wrap gap-3 text-xs text-[#16181D] font-bold mt-1">
              <span className="text-[#C84326]">{player.score} PTS</span>
              <span>{player.kills}K</span>
              <span>{player.questsCompleted}Q</span>
            </div>
          </div>
        </div>

        {evolution.level < 5 && (
          <div className="mb-3">
            <div className="flex justify-between font-mono-num text-[10px] font-bold text-[#5A606B] mb-1">
              <span>EVOLUTION PROGRESS</span>
              <span>{totalAchievements}/{nextLevelThreshold}</span>
            </div>
            <div className="w-full bg-[#E8E1D2] rounded-full h-1.5">
              <div
                className="bg-[#C84326] h-1.5 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, (totalAchievements / nextLevelThreshold) * 100)}%` }}
              />
            </div>
          </div>
        )}

        <div
          className={`px-3 py-2 rounded-xl flex items-center justify-between font-mono-num text-[11px] font-bold border ${
            player.isAlive
              ? 'bg-emerald-50 text-[#1B6B4B] border-emerald-300'
              : 'bg-stone-100 text-[#5A606B] border-[#D9D0BF]'
          }`}
        >
          <span>
            {player.isAlive
              ? 'STATUS: ACTIVE'
              : player.eliminatedReason === 'offline'
              ? 'ELIMINATED (OFFLINE >2M)'
              : 'STATUS: ELIMINATED'}
          </span>
          <span className="truncate ml-2">{player.locationName}</span>
        </div>
      </section>
    </div>
  );
};

export default PlayerCard;
