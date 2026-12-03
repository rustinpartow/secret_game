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
    <div className="card max-w-md mx-auto">
      {/* Player Header with Evolution */}
      <div className="flex items-center mb-5">
        <div
          className="w-20 h-20 mr-4 rounded-full overflow-hidden border-4 border-indigo-200 flex-shrink-0 bg-indigo-50"
          dangerouslySetInnerHTML={{ __html: evolvedAvatar.svg }}
        />
        <div className="flex-1 min-w-0">
          <h2 className="text-2xl font-bold text-gray-900 truncate">{player.name}</h2>
          <div className="text-sm font-semibold text-indigo-600 mb-1">
            {evolution.title} · Level {evolution.level}
          </div>
          <div className="flex space-x-4 text-sm text-gray-600">
            <span>⚔️ {player.kills} {player.kills === 1 ? 'kill' : 'kills'}</span>
            <span>🌿 {player.questsCompleted} {player.questsCompleted === 1 ? 'quest' : 'quests'}</span>
          </div>

          {evolution.level < 5 && (
            <div className="mt-2">
              <div className="flex justify-between text-xs text-gray-500 mb-1">
                <span>Next evolution</span>
                <span>{totalAchievements}/{nextLevelThreshold}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-1.5">
                <div
                  className="bg-gradient-to-r from-indigo-500 to-purple-600 h-1.5 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, (totalAchievements / nextLevelThreshold) * 100)}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Status Banner */}
      <div className={`px-4 py-2.5 rounded-xl mb-5 flex items-center justify-between ${
        player.isAlive ? 'bg-emerald-50 border border-emerald-200' : 'bg-rose-50 border border-rose-200'
      }`}>
        <span className={`font-semibold text-sm ${player.isAlive ? 'text-emerald-800' : 'text-rose-800'}`}>
          {player.isAlive ? '✅ Alive & Hunting' : '👻 Eliminated — Quest Mode'}
        </span>
        {player.isHost && (
          <span className="text-xs font-semibold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
            👑 Host
          </span>
        )}
      </div>

      {/* Pending Kill Confirmation Alert */}
      {player.pendingKillConfirmation && (
        <div className="bg-red-50 border-2 border-red-500 rounded-2xl p-5 mb-5 shadow-md">
          <h3 className="font-extrabold text-red-900 mb-2 text-lg text-center">
            🚨 Elimination Claim!
          </h3>
          <p className="text-red-800 mb-4 text-center">
            <strong className="text-lg">{player.pendingKillConfirmation.killerName}</strong> claims to have eliminated you!
          </p>
          <div className="space-y-2.5">
            <button onClick={onConfirmDeath} className="btn-danger">
              💀 Confirm — They Got Me
            </button>
            <button
              type="button"
              onClick={onDenyKill}
              className="w-full py-2.5 px-4 rounded-xl bg-white border border-red-300 text-red-700 font-semibold hover:bg-red-100 transition-colors"
            >
              🙅 Deny — I&apos;m Still Alive
            </button>
          </div>
        </div>
      )}

      {/* Pending Quest Witness Confirmation Request */}
      {player.pendingQuestConfirmation && (
        <div className="bg-amber-50 border-2 border-amber-400 rounded-2xl p-5 mb-5 shadow-sm">
          <h3 className="font-bold text-amber-900 mb-1.5">🤝 Quest Witness Request</h3>
          <p className="text-sm text-amber-800 mb-2">
            <strong>{player.pendingQuestConfirmation.questCompleterName}</strong> asks you to verify they completed:
          </p>
          <p className="text-sm text-amber-900 bg-white/80 rounded-lg p-3 mb-3 italic border border-amber-200">
            &ldquo;{player.pendingQuestConfirmation.questDescription}&rdquo;
          </p>
          <div className="flex space-x-2">
            <button
              onClick={onConfirmQuestAsWitness}
              className="flex-1 py-2.5 px-3 bg-emerald-600 text-white font-semibold rounded-xl hover:bg-emerald-700 transition-colors"
            >
              ✅ Confirm
            </button>
            <button
              onClick={onDenyQuestAsWitness}
              className="flex-1 py-2.5 px-3 bg-red-500 text-white font-semibold rounded-xl hover:bg-red-600 transition-colors"
            >
              ❌ Deny
            </button>
          </div>
        </div>
      )}

      {/* Alive Player: Secret Target & Kill Mission */}
      {player.isAlive && currentTarget && (
        <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-5 mb-5">
          <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 mb-3">
            🎯 Your Secret Target
          </div>
          <div className="flex items-center mb-4">
            {targetAvatar && (
              <div
                className="w-14 h-14 mr-3 rounded-full overflow-hidden border-2 border-indigo-300 bg-white flex-shrink-0"
                dangerouslySetInnerHTML={{ __html: targetAvatar.svg }}
              />
            )}
            <div>
              <div className="text-xl font-extrabold text-gray-900">{currentTarget.name}</div>
              <div className="text-xs text-gray-500">Keep it secret — don&apos;t tip them off!</div>
            </div>
          </div>

          {player.currentKillMission && (
            <div className="bg-white rounded-xl p-4 border border-indigo-100 mb-4 shadow-sm">
              <div className="text-xs font-bold uppercase tracking-wider text-purple-600 mb-1">
                🗡️ Secret Mission
              </div>
              <p className="text-gray-800 font-medium leading-relaxed">
                {player.currentKillMission}
              </p>
            </div>
          )}

          <button onClick={onDeclareKill} className="btn-primary">
            ⚔️ I Eliminated {currentTarget.name}!
          </button>

          {/* Subtle Self-Elimination option */}
          <div className="mt-3 text-center">
            {!confirmingSelfOut ? (
              <button
                type="button"
                onClick={() => setConfirmingSelfOut(true)}
                className="text-xs text-gray-400 hover:text-gray-600 underline"
              >
                Need to bow out? Self-eliminate
              </button>
            ) : (
              <div className="mt-2 p-3 bg-white rounded-xl border border-gray-200 text-xs">
                <p className="text-gray-700 font-medium mb-2">
                  Eliminate yourself and switch to Park Quest mode?
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmingSelfOut(false);
                      onSelfEliminate();
                    }}
                    className="flex-1 py-1.5 bg-red-600 text-white rounded-lg font-semibold"
                  >
                    Yes, Eliminate Me
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingSelfOut(false)}
                    className="flex-1 py-1.5 bg-gray-100 text-gray-700 rounded-lg font-semibold"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Dead Player: Environmental Quest */}
      {!player.isAlive && player.currentQuest && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 mb-5">
          <div className="text-xs font-bold uppercase tracking-wider text-emerald-700 mb-2">
            🌿 Your Park Quest
          </div>
          <p className="text-gray-800 font-medium leading-relaxed bg-white rounded-xl p-4 border border-emerald-100 mb-4 shadow-sm">
            {player.currentQuest}
          </p>

          {!showWitnessSelection ? (
            <button
              type="button"
              onClick={() => setShowWitnessSelection(true)}
              className="btn-secondary"
              disabled={potentialWitnesses.length === 0}
            >
              ✅ I Completed This Quest!
            </button>
          ) : (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-emerald-800">
                Pick another player who witnessed your quest:
              </p>
              <div className="space-y-1.5 max-h-44 overflow-y-auto">
                {potentialWitnesses.map((witness) => (
                  <button
                    key={witness.id}
                    type="button"
                    onClick={() => {
                      onRequestQuestConfirmation(witness.id);
                      setShowWitnessSelection(false);
                    }}
                    className="w-full p-3 text-left bg-white border border-emerald-200 rounded-xl hover:bg-emerald-100 transition-colors flex items-center justify-between"
                  >
                    <span className="font-semibold text-gray-800">{witness.name}</span>
                    <span className="text-xs text-gray-500">
                      {witness.isAlive ? '✅ Alive' : '👻 Questing'}
                    </span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setShowWitnessSelection(false)}
                className="w-full py-2 text-sm text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl font-medium"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PlayerCard;
