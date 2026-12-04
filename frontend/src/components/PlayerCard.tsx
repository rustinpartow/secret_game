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
      {/* Pending Kill Confirmation Alert (highest visual priority) */}
      {player.pendingKillConfirmation && (
        <div className="bg-red-50 border-2 border-red-600 rounded-2xl p-5 shadow-md">
          <div className="text-xs font-extrabold uppercase tracking-wider text-red-700 text-center mb-1">
            Elimination Claim
          </div>
          <p className="text-red-950 text-center text-base mb-4">
            <strong className="text-lg">{player.pendingKillConfirmation.killerName}</strong> claims to have eliminated you.
          </p>
          <div className="space-y-2.5">
            <button type="button" onClick={onConfirmDeath} className="btn-danger">
              Confirm — They Got Me
            </button>
            <button
              type="button"
              onClick={onDenyKill}
              className="w-full py-2.5 px-4 rounded-xl bg-white border border-red-300 text-red-700 font-bold text-sm hover:bg-red-100 transition-colors"
            >
              Deny — I&apos;m Still Alive
            </button>
          </div>
        </div>
      )}

      {/* Pending Quest Witness Request */}
      {player.pendingQuestConfirmation && (
        <div className="bg-amber-50 border-2 border-amber-400 rounded-2xl p-5 shadow-sm">
          <div className="text-xs font-extrabold uppercase tracking-wider text-amber-800 mb-1">
            Quest Witness Request
          </div>
          <p className="text-sm text-amber-950 mb-2">
            <strong>{player.pendingQuestConfirmation.questCompleterName}</strong> asks you to verify they completed:
          </p>
          <p className="text-sm text-amber-900 bg-white rounded-xl p-3 mb-3 italic border border-amber-200">
            &ldquo;{player.pendingQuestConfirmation.questDescription}&rdquo;
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onConfirmQuestAsWitness}
              className="flex-1 py-2.5 px-3 bg-[#1D6F4E] text-white font-bold text-sm rounded-xl hover:brightness-95 transition-all"
            >
              Confirm
            </button>
            <button
              type="button"
              onClick={onDenyQuestAsWitness}
              className="flex-1 py-2.5 px-3 bg-white border border-red-300 text-red-700 font-bold text-sm rounded-xl hover:bg-red-50 transition-colors"
            >
              Deny
            </button>
          </div>
        </div>
      )}

      {/* Player Identity & Status Card */}
      <section className="sf-card p-5">
        <div className="flex items-center gap-4 mb-4">
          <div
            className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-[#E4DFD5] flex-shrink-0 bg-[#F5F2EB]"
            dangerouslySetInnerHTML={{ __html: evolvedAvatar.svg }}
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-extrabold text-[#14181F] truncate">{player.name}</h2>
              {player.isHost && (
                <span className="text-[11px] font-bold uppercase tracking-wide text-amber-800 bg-amber-100 px-2 py-0.5 rounded-md">
                  Host
                </span>
              )}
            </div>
            <div className="text-xs font-semibold text-[#5C6470] mt-0.5">
              {evolution.title} · Lv.{evolution.level}
            </div>
            <div className="font-mono-num flex flex-wrap gap-3 text-xs text-[#14181F] font-bold mt-1.5">
              <span className="text-[#D94A2B]">{player.score} PTS</span>
              <span>{player.kills} {player.kills === 1 ? 'KILL' : 'KILLS'}</span>
              <span>{player.questsCompleted} {player.questsCompleted === 1 ? 'QUEST' : 'QUESTS'}</span>
            </div>
          </div>
        </div>

        {evolution.level < 5 && (
          <div className="mb-4">
            <div className="flex justify-between text-[11px] font-semibold text-[#5C6470] mb-1">
              <span>Next evolution</span>
              <span className="font-mono-num">{totalAchievements}/{nextLevelThreshold}</span>
            </div>
            <div className="w-full bg-[#ECE7DD] rounded-full h-1.5">
              <div
                className="bg-[#D94A2B] h-1.5 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, (totalAchievements / nextLevelThreshold) * 100)}%` }}
              />
            </div>
          </div>
        )}

        <div
          className={`px-3.5 py-2.5 rounded-xl flex items-center justify-between text-xs font-bold ${
            player.isAlive
              ? 'bg-emerald-50 text-[#1D6F4E] border border-emerald-200'
              : 'bg-stone-100 text-[#5C6470] border border-[#E4DFD5]'
          }`}
        >
          <span>
            {player.isAlive
              ? 'ALIVE · HUNTING'
              : player.eliminatedReason === 'offline'
              ? 'ELIMINATED (OFFLINE >2 MIN) · QUEST MODE'
              : 'ELIMINATED · QUEST MODE'}
          </span>
          <span className="truncate ml-2">{player.locationName}</span>
        </div>
      </section>

      {/* Alive View: Secret Target & Kill Mission */}
      {player.isAlive && currentTarget && (
        <section className="sf-card p-5 border-2 border-[#14181F]">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#D94A2B] mb-3">
            Your Secret Target
          </div>
          <div className="flex items-center gap-3.5 mb-4">
            {targetAvatar && (
              <div
                className="w-14 h-14 rounded-2xl overflow-hidden border border-[#E4DFD5] bg-[#F5F2EB] flex-shrink-0"
                dangerouslySetInnerHTML={{ __html: targetAvatar.svg }}
              />
            )}
            <div className="min-w-0">
              <div className="text-xl font-extrabold text-[#14181F] truncate">
                {currentTarget.name}
              </div>
              <div className="text-xs text-[#5C6470]">
                Keep it discreet — don&apos;t tip them off.
              </div>
            </div>
          </div>

          {player.currentKillMission && (
            <div className="bg-[#FAF8F4] rounded-xl p-4 border border-[#E4DFD5] mb-4">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#5C6470] mb-1">
                Secret Mission
              </div>
              <p className="text-[#14181F] font-semibold text-base leading-relaxed">
                {player.currentKillMission}
              </p>
            </div>
          )}

          <button type="button" onClick={onDeclareKill} className="btn-primary">
            I Eliminated {currentTarget.name}
          </button>

          {/* Subtle Self-Elimination Option */}
          <div className="mt-3 text-center">
            {!confirmingSelfOut ? (
              <button
                type="button"
                onClick={() => setConfirmingSelfOut(true)}
                className="text-xs text-[#5C6470] hover:text-[#14181F] underline"
              >
                Need to bow out? Self-eliminate
              </button>
            ) : (
              <div className="mt-2 p-3 bg-[#FAF8F4] rounded-xl border border-[#E4DFD5] text-xs">
                <p className="text-[#14181F] font-semibold mb-2">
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
                    className="flex-1 py-2 bg-white border border-[#E4DFD5] text-[#14181F] rounded-lg font-bold"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Dead View: Location Quest */}
      {!player.isAlive && player.currentQuest && (
        <section className="sf-card p-5 border-2 border-[#1D6F4E]">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#1D6F4E] mb-2">
            {player.locationName} Quest
          </div>
          <p className="text-[#14181F] font-semibold leading-relaxed bg-[#FAF8F4] rounded-xl p-4 border border-[#E4DFD5] mb-4">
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
              <p className="text-xs font-bold text-[#14181F]">
                Select a player who witnessed your quest:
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
                    className="w-full p-3 text-left bg-[#FAF8F4] border border-[#E4DFD5] rounded-xl hover:bg-emerald-50 hover:border-[#1D6F4E] transition-colors flex items-center justify-between"
                  >
                    <span className="font-bold text-sm text-[#14181F]">{witness.name}</span>
                    <span className="text-xs font-semibold text-[#5C6470]">
                      {witness.isAlive ? 'Alive' : 'Questing'}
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
        </section>
      )}
    </div>
  );
};

export default PlayerCard;
