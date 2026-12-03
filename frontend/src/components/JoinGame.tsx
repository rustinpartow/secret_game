import React, { useState, useEffect } from 'react';
import { getRandomRustinAvatar } from '../utils/avatars';
import { ActiveSession } from '../types/game';
import { socketService } from '../services/SocketService';

interface JoinGameProps {
  onJoinGame: (playerName: string, avatar: string, sessionCode?: string) => Promise<void>;
}

function getInitialCodeFromUrl(): string {
  if (typeof window === 'undefined') return '';
  const params = new URLSearchParams(window.location.search);
  return (params.get('code') || '').trim().toUpperCase().slice(0, 8);
}

const JoinGame: React.FC<JoinGameProps> = ({ onJoinGame }) => {
  const [playerName, setPlayerName] = useState('');
  const [sessionCode, setSessionCode] = useState(getInitialCodeFromUrl);
  const [avatar, setAvatar] = useState(() => getRandomRustinAvatar().svg);
  const [isJoining, setIsJoining] = useState(false);
  const [activeSessions, setActiveSessions] = useState<ActiveSession[]>([]);

  useEffect(() => {
    const unsub = socketService.onActiveSessions((sessions) => {
      setActiveSessions(sessions);
    });
    socketService.getActiveSessions();
    return unsub;
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (playerName.trim() && !isJoining) {
      setIsJoining(true);
      try {
        await onJoinGame(playerName.trim(), avatar, sessionCode.trim() || undefined);
      } catch {
        setIsJoining(false);
      }
    }
  };

  const regenerateAvatar = () => {
    setAvatar(getRandomRustinAvatar().svg);
  };

  return (
    <div className="text-center">
      <h1 className="text-3xl font-bold text-gray-900 mb-1">🎯 Rustin&apos;s Secret Game</h1>
      <p className="text-sm text-gray-500 mb-6">Golden Gate Park Social Hunt</p>

      <form onSubmit={handleSubmit} className="space-y-5 text-left">
        {/* Avatar Preview */}
        <div className="flex flex-col items-center space-y-2">
          <div
            className="w-24 h-24 rounded-full bg-indigo-50 border-4 border-indigo-200 flex items-center justify-center cursor-pointer hover:border-indigo-400 transition-colors overflow-hidden shadow-sm"
            onClick={regenerateAvatar}
            title="Click to randomize avatar"
            dangerouslySetInnerHTML={{ __html: avatar }}
          />
          <button
            type="button"
            onClick={regenerateAvatar}
            className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
          >
            🎲 Randomize Avatar
          </button>
        </div>

        {/* Player Name */}
        <div>
          <label htmlFor="playerName" className="block text-sm font-semibold text-gray-700 mb-1.5">
            Your Name
          </label>
          <input
            type="text"
            id="playerName"
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            placeholder="Enter your name"
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-lg"
            maxLength={24}
            autoFocus
            required
          />
        </div>

        {/* Session Code (Optional) */}
        <div>
          <label htmlFor="sessionCode" className="block text-sm font-semibold text-gray-700 mb-1.5">
            Session Code <span className="font-normal text-gray-400">(Optional)</span>
          </label>
          <input
            type="text"
            id="sessionCode"
            value={sessionCode}
            onChange={(e) => setSessionCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
            placeholder="Leave empty to start a new game"
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-lg text-center font-mono tracking-widest uppercase"
            maxLength={8}
          />
        </div>

        {/* Join Button */}
        <button
          type="submit"
          disabled={!playerName.trim() || isJoining}
          className="btn-primary"
        >
          {isJoining ? 'Joining...' : sessionCode ? `Join Game ${sessionCode}` : 'Create / Join Game'}
        </button>
      </form>

      {/* Active Sessions Quick-Pick */}
      {activeSessions.length > 0 && (
        <div className="mt-6 pt-5 border-t border-gray-200 text-left">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-2">
            Active Games Right Now
          </p>
          <div className="flex flex-wrap gap-2">
            {activeSessions.map((s) => (
              <button
                key={s.code}
                type="button"
                onClick={() => setSessionCode(s.code)}
                className={`px-3 py-1.5 rounded-lg text-sm font-mono font-semibold border transition-colors ${
                  sessionCode === s.code
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-indigo-50 hover:border-indigo-300'
                }`}
              >
                {s.code} · {s.playerCount}p {s.gameStarted ? '🎮' : '⏳'}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default JoinGame;
