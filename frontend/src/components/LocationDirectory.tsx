import React, { useMemo, useState } from 'react';
import {
  DirectorySnapshot,
  LocationCategory,
  LocationLobbySummary
} from '../types/game';
import { getRandomRustinAvatar } from '../utils/avatars';

interface LocationDirectoryProps {
  directory: DirectorySnapshot;
  isConnected: boolean;
  capacityBanner: string | null;
  onDismissCapacityBanner: () => void;
  onJoinLocation: (playerName: string, avatar: string, locationId: string) => Promise<void>;
}

const PROFILE_NAME_KEY = 'secretGamePlayerName';

const CATEGORIES: Array<'All' | 'Active Now' | LocationCategory> = [
  'All',
  'Active Now',
  'Parks & Meadows',
  'Waterfront & Beaches',
  'Plazas & Markets',
  'Hilltops & Views',
  'Neighborhoods'
];

function getDeepLinkedLocationId(): string {
  if (typeof window === 'undefined') return '';
  const params = new URLSearchParams(window.location.search);
  return (params.get('location') || params.get('code') || '').trim().toLowerCase();
}

const LocationDirectory: React.FC<LocationDirectoryProps> = ({
  directory,
  isConnected,
  capacityBanner,
  onDismissCapacityBanner,
  onJoinLocation
}) => {
  const [playerName, setPlayerName] = useState<string>(() => {
    try {
      return localStorage.getItem(PROFILE_NAME_KEY) || '';
    } catch {
      return '';
    }
  });
  const [avatar, setAvatar] = useState<string>(() => getRandomRustinAvatar().svg);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | 'Active Now' | LocationCategory>('All');
  const [joiningId, setJoiningId] = useState<string | null>(null);
  const [nameError, setNameError] = useState(false);

  const deepLinkedId = useMemo(getDeepLinkedLocationId, []);
  const featuredLocation = useMemo(
    () => directory.locations.find(l => l.id === deepLinkedId),
    [directory.locations, deepLinkedId]
  );

  const atCapacity = directory.activeGameCount >= directory.maxConcurrentGames;

  const activeNowCount = useMemo(
    () => directory.locations.filter(l => l.playerCount > 0).length,
    [directory.locations]
  );

  const filteredLocations = useMemo(() => {
    const q = search.trim().toLowerCase();
    return directory.locations
      .filter(loc => {
        if (selectedCategory === 'Active Now') {
          if (loc.playerCount === 0) return false;
        } else if (selectedCategory !== 'All' && loc.category !== selectedCategory) {
          return false;
        }
        if (!q) return true;
        return (
          loc.name.toLowerCase().includes(q) ||
          loc.neighborhood.toLowerCase().includes(q) ||
          loc.category.toLowerCase().includes(q) ||
          loc.tagline.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        // Float active lobbies/games to the top when browsing
        if (a.playerCount !== b.playerCount) return b.playerCount - a.playerCount;
        return 0;
      });
  }, [directory.locations, search, selectedCategory]);

  const handleNameChange = (value: string) => {
    setPlayerName(value);
    if (nameError && value.trim()) setNameError(false);
    try {
      localStorage.setItem(PROFILE_NAME_KEY, value);
    } catch {
      // ignore storage errors
    }
  };

  const handleEnterLobby = async (loc: LocationLobbySummary) => {
    const trimmed = playerName.trim();
    if (!trimmed) {
      setNameError(true);
      const input = document.getElementById('sf-player-name');
      input?.focus();
      input?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    if (joiningId) return;
    setJoiningId(loc.id);
    try {
      await onJoinLocation(trimmed, avatar, loc.id);
    } catch {
      setJoiningId(null);
    }
  };

  return (
    <div className="min-h-screen pb-14">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-[#F5F2EB]/95 backdrop-blur border-b border-[#E4DFD5]">
        <div className="max-w-4xl mx-auto px-4 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#D94A2B] text-white font-extrabold text-lg shadow-sm flex-shrink-0">
              SG
            </span>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-[#14181F] truncate">
                Secret Game · San Francisco
              </h1>
              <p className="text-xs text-[#5C6470] truncate">
                50 always-open city lobbies · Live social hunt
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <div
              className={`font-mono-num text-xs font-bold px-2.5 py-1.5 rounded-lg border flex items-center gap-1.5 ${
                atCapacity
                  ? 'bg-red-50 text-red-700 border-red-200'
                  : 'bg-white text-[#14181F] border-[#E4DFD5]'
              }`}
              title="Maximum 10 simultaneous active games across San Francisco"
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  !isConnected
                    ? 'bg-gray-400'
                    : atCapacity
                    ? 'bg-red-500'
                    : 'bg-[#1D6F4E]'
                }`}
              />
              {directory.activeGameCount}/{directory.maxConcurrentGames} LIVE
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 pt-5 space-y-5">
        {/* Capacity Reached Banner (if kicked from an 11th game) */}
        {capacityBanner && (
          <div className="bg-red-50 border border-red-300 text-red-900 rounded-2xl p-4 flex items-start justify-between gap-3 shadow-sm">
            <div>
              <div className="font-bold text-sm mb-0.5">All 10 Live Game Slots Are Full</div>
              <p className="text-sm text-red-800">{capacityBanner}</p>
            </div>
            <button
              type="button"
              onClick={onDismissCapacityBanner}
              className="text-red-700 hover:text-red-900 font-bold text-sm px-2 py-1"
              aria-label="Dismiss"
            >
              ✕
            </button>
          </div>
        )}

        {/* Player Identity Bar */}
        <section className="sf-card p-4 sm:p-5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex items-center gap-3.5">
              <button
                type="button"
                onClick={() => setAvatar(getRandomRustinAvatar().svg)}
                className="w-16 h-16 rounded-2xl bg-[#F5F2EB] border-2 border-[#E4DFD5] hover:border-[#D94A2B] transition-colors overflow-hidden flex-shrink-0 cursor-pointer"
                title="Tap to randomize your avatar"
                dangerouslySetInnerHTML={{ __html: avatar }}
              />
              <div className="sm:hidden">
                <div className="text-xs font-bold uppercase tracking-wider text-[#5C6470]">
                  Your Identity
                </div>
                <button
                  type="button"
                  onClick={() => setAvatar(getRandomRustinAvatar().svg)}
                  className="text-xs font-semibold text-[#D94A2B] hover:underline mt-0.5"
                >
                  Randomize avatar
                </button>
              </div>
            </div>

            <div className="flex-1">
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="sf-player-name"
                  className="text-xs font-bold uppercase tracking-wider text-[#5C6470]"
                >
                  Display Name
                </label>
                <button
                  type="button"
                  onClick={() => setAvatar(getRandomRustinAvatar().svg)}
                  className="hidden sm:inline text-xs font-semibold text-[#D94A2B] hover:underline"
                >
                  Randomize avatar
                </button>
              </div>
              <input
                id="sf-player-name"
                type="text"
                value={playerName}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="Enter your name, then pick any SF location below"
                maxLength={24}
                className={`w-full px-4 py-3 rounded-xl border text-base bg-[#FAF8F4] focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                  nameError
                    ? 'border-red-500 focus:ring-red-200'
                    : 'border-[#DDD7CB] focus:ring-[#D94A2B]/25 focus:border-[#D94A2B]'
                }`}
              />
              {nameError && (
                <p className="text-xs font-semibold text-red-600 mt-1.5">
                  Enter your name first to step into a lobby.
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Deep-linked Location Hero (when opening ?location=...) */}
        {featuredLocation && (
          <section className="sf-card p-5 border-2 border-[#D94A2B] bg-white">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#D94A2B] mb-1">
                  Invited Location
                </div>
                <h2 className="text-xl font-extrabold text-[#14181F]">{featuredLocation.name}</h2>
                <p className="text-sm text-[#5C6470] mt-0.5">
                  {featuredLocation.neighborhood} · {featuredLocation.tagline}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleEnterLobby(featuredLocation)}
                disabled={joiningId !== null}
                className="btn-primary sm:w-auto sm:min-w-[180px]"
              >
                {joiningId === featuredLocation.id
                  ? 'Joining...'
                  : featuredLocation.gameStarted && !featuredLocation.gameOver
                  ? 'Join Live Game'
                  : 'Enter Lobby'}
              </button>
            </div>
          </section>
        )}

        {/* Search & Category Filter Bar */}
        <section className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search 50 SF parks, beaches, plazas, or neighborhoods..."
                className="w-full px-4 py-3 rounded-xl bg-white border border-[#E4DFD5] text-sm focus:outline-none focus:ring-2 focus:ring-[#D94A2B]/25 focus:border-[#D94A2B]"
              />
            </div>
            <div className="text-xs font-medium text-[#5C6470] sm:text-right px-1">
              Showing <strong className="text-[#14181F]">{filteredLocations.length}</strong> of{' '}
              {directory.locations.length} SF lobbies
            </div>
          </div>

          <div className="flex sm:flex-wrap gap-2 overflow-x-auto pb-1">
            {CATEGORIES.map(cat => {
              const isSelected = selectedCategory === cat;
              const label =
                cat === 'All'
                  ? `All (${directory.locations.length})`
                  : cat === 'Active Now'
                  ? `Active Now (${activeNowCount})`
                  : cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors border ${
                    isSelected
                      ? 'bg-[#14181F] text-white border-[#14181F]'
                      : 'bg-white text-[#3F4652] border-[#E4DFD5] hover:bg-[#EFECE4]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </section>

        {/* 50 SF Locations Grid */}
        {filteredLocations.length === 0 ? (
          <div className="sf-card p-10 text-center">
            <p className="font-bold text-[#14181F]">No locations match &ldquo;{search}&rdquo;</p>
            <p className="text-sm text-[#5C6470] mt-1">
              Try another park, beach, or neighborhood in San Francisco.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSelectedCategory('All');
              }}
              className="mt-4 inline-flex px-4 py-2 rounded-xl text-xs font-bold bg-[#14181F] text-white"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {filteredLocations.map((loc) => {
              const isLive = loc.gameStarted && !loc.gameOver;
              const hasLobbyPlayers = !isLive && loc.playerCount > 0;
              const isJoining = joiningId === loc.id;

              return (
                <article
                  key={loc.id}
                  className={`sf-card p-4 flex flex-col justify-between transition-colors ${
                    isLive
                      ? 'border-[#1D6F4E]/50'
                      : hasLobbyPlayers
                      ? 'border-[#D94A2B]/40'
                      : 'hover:border-[#CFC8BA]'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <div className="min-w-0">
                        <h3 className="font-bold text-base text-[#14181F] leading-snug truncate">
                          {loc.name}
                        </h3>
                        <div className="text-xs text-[#5C6470] font-medium">
                          {loc.neighborhood} · {loc.category}
                        </div>
                      </div>

                      {isLive ? (
                        <span className="font-mono-num text-[11px] font-bold px-2 py-1 rounded-md bg-emerald-50 text-[#1D6F4E] border border-emerald-200 whitespace-nowrap">
                          LIVE · {loc.aliveCount}/{loc.playerCount}
                        </span>
                      ) : hasLobbyPlayers ? (
                        <span className="font-mono-num text-[11px] font-bold px-2 py-1 rounded-md bg-orange-50 text-[#D94A2B] border border-orange-200 whitespace-nowrap">
                          LOBBY · {loc.playerCount}
                        </span>
                      ) : (
                        <span className="font-mono-num text-[11px] font-medium px-2 py-1 rounded-md bg-[#F5F2EB] text-[#5C6470] whitespace-nowrap">
                          OPEN
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-[#5C6470] leading-relaxed mb-4">
                      {loc.tagline}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleEnterLobby(loc)}
                    disabled={joiningId !== null}
                    className={`w-full py-2.5 px-4 rounded-xl text-sm font-bold min-h-[44px] transition-all cursor-pointer disabled:opacity-50 ${
                      isLive
                        ? 'bg-[#1D6F4E] hover:bg-[#16593E] text-white'
                        : 'bg-[#14181F] hover:bg-[#2A313D] text-white'
                    }`}
                  >
                    {isJoining
                      ? 'Entering...'
                      : isLive
                      ? 'Join Live Game'
                      : hasLobbyPlayers
                      ? `Join Lobby (${loc.playerCount} waiting)`
                      : 'Enter Lobby'}
                  </button>
                </article>
              );
            })}
          </section>
        )}
      </main>
    </div>
  );
};

export default LocationDirectory;
