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

function CategoryGlyph({ category }: { category: LocationCategory }) {
  switch (category) {
    case 'Parks & Meadows':
      return (
        <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M8 2L3.5 8.5h3L4.5 12h7l-2-3.5h3L8 2z" strokeLinejoin="round" />
          <path d="M8 12v2.5" strokeLinecap="round" />
        </svg>
      );
    case 'Waterfront & Beaches':
      return (
        <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M1.5 6.5c1.5-1.5 3-1.5 4.5 0s3 1.5 4.5 0 3-1.5 4-0.5" strokeLinecap="round" />
          <path d="M1.5 10.5c1.5-1.5 3-1.5 4.5 0s3 1.5 4.5 0 3-1.5 4-0.5" strokeLinecap="round" />
        </svg>
      );
    case 'Plazas & Markets':
      return (
        <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M2.5 13.5h11M4 13.5V7m8 6.5V7M2.5 7l5.5-4 5.5 4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'Hilltops & Views':
      return (
        <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M1.5 13L6.2 5l3 4.5 2-2.8L14.5 13H1.5z" strokeLinejoin="round" />
        </svg>
      );
    case 'Neighborhoods':
      return (
        <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
          <rect x="3" y="3.5" width="10" height="8" rx="1.5" />
          <path d="M3 8.5h10M5.5 13l-1 1M10.5 13l1 1" strokeLinecap="round" />
        </svg>
      );
  }
}

export function CapacityMeter({
  active,
  max,
  connected = true
}: {
  active: number;
  max: number;
  connected?: boolean;
}) {
  const full = active >= max;
  return (
    <div
      className={`inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl border text-xs font-mono-num font-bold ${
        full
          ? 'bg-red-50 text-red-700 border-red-300'
          : 'bg-[#FFFDF9] text-[#16181D] border-[#D9D0BF]'
      }`}
      title={`${active} of ${max} simultaneous San Francisco games currently live`}
    >
      <div className="hidden sm:flex items-center gap-0.5" aria-hidden="true">
        {Array.from({ length: max }).map((_, i) => (
          <span
            key={i}
            className={`w-1.5 h-3 rounded-[2px] transition-colors ${
              !connected
                ? 'bg-stone-300'
                : i < active
                ? full
                  ? 'bg-red-600'
                  : 'bg-[#C84326]'
                : 'bg-[#E2DACB]'
            }`}
          />
        ))}
      </div>
      <span className="flex items-center gap-1.5">
        <span
          className={`w-2 h-2 rounded-full sm:hidden ${
            !connected ? 'bg-stone-400' : full ? 'bg-red-600' : 'bg-[#1B6B4B]'
          }`}
        />
        {active}/{max} LIVE
      </span>
    </div>
  );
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
  const locationIndexMap = useMemo(() => {
    const map = new Map<string, number>();
    directory.locations.forEach((loc, idx) => map.set(loc.id, idx + 1));
    return map;
  }, [directory.locations]);

  const featuredLocation = useMemo(
    () => directory.locations.find(l => l.id === deepLinkedId),
    [directory.locations, deepLinkedId]
  );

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
    <div className="min-h-screen pb-16">
      {/* Top Field Header */}
      <header className="sticky top-0 z-30 bg-[#F2EDE2]/95 backdrop-blur border-b border-[#D9D0BF]">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#C84326] text-white flex items-center justify-center shadow-[2px_2px_0_#16181D] border border-[#16181D] flex-shrink-0">
              {/* Minimal Golden Gate tower motif */}
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M4 18h16M7 18V5M17 18V5M7 9h10M7 13h10M2 14c3 0 5-4 5-9M22 14c-3 0-5-4-5-9M7 5c2.5 5 7.5 5 10 0" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#16181D] truncate">
                  Secret Game
                </h1>
                <span className="hidden sm:inline font-mono-num text-[10px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded bg-[#E8E1D2] text-[#5A606B]">
                  SF EDITION
                </span>
              </div>
              <p className="text-xs text-[#5A606B] truncate">
                50 always-open San Francisco field lobbies · Max 10 live hunts
              </p>
            </div>
          </div>

          <CapacityMeter
            active={directory.activeGameCount}
            max={directory.maxConcurrentGames}
            connected={isConnected}
          />
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 pt-5 space-y-5">
        {/* Capacity Reached Dispatch */}
        {capacityBanner && (
          <div className="bg-red-50 border-2 border-red-600 text-red-950 rounded-2xl p-4 flex items-start justify-between gap-3 shadow-[3px_3px_0_#DC2626]">
            <div>
              <div className="font-mono-num text-[11px] font-bold uppercase tracking-wider text-red-700 mb-0.5">
                Dispatch // Capacity Reached
              </div>
              <p className="text-sm font-medium text-red-900">{capacityBanner}</p>
            </div>
            <button
              type="button"
              onClick={onDismissCapacityBanner}
              className="text-red-700 hover:text-red-950 font-bold text-sm px-2 py-1"
              aria-label="Dismiss"
            >
              ✕
            </button>
          </div>
        )}

        {/* Agent Field Pass (Identity) */}
        <section className="sf-dossier-card overflow-hidden">
          <div className="px-4 sm:px-5 py-2.5 bg-[#16181D] text-[#F2EDE2] flex items-center justify-between text-[11px] font-mono-num tracking-wider uppercase">
            <span>SF Field Agent Pass</span>
            <span className="text-[#E59886]">
              {playerName.trim() ? `CODENAME: ${playerName.trim().toUpperCase()}` : 'UNREGISTERED'}
            </span>
          </div>
          <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex items-center gap-3.5">
              <button
                type="button"
                onClick={() => setAvatar(getRandomRustinAvatar().svg)}
                className="w-16 h-16 rounded-2xl bg-[#F2EDE2] border-2 border-[#16181D] hover:border-[#C84326] transition-colors overflow-hidden flex-shrink-0 cursor-pointer shadow-[2px_2px_0_#16181D]"
                title="Tap to swap your disguise"
                dangerouslySetInnerHTML={{ __html: avatar }}
              />
              <div className="sm:hidden">
                <div className="font-mono-num text-[11px] font-bold uppercase tracking-wider text-[#5A606B]">
                  Agent Disguise
                </div>
                <button
                  type="button"
                  onClick={() => setAvatar(getRandomRustinAvatar().svg)}
                  className="text-xs font-bold text-[#C84326] hover:underline mt-0.5"
                >
                  Shuffle avatar ↻
                </button>
              </div>
            </div>

            <div className="flex-1">
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="sf-player-name"
                  className="font-mono-num text-[11px] font-bold uppercase tracking-wider text-[#5A606B]"
                >
                  Your Codename / Name
                </label>
                <button
                  type="button"
                  onClick={() => setAvatar(getRandomRustinAvatar().svg)}
                  className="hidden sm:inline text-xs font-bold text-[#C84326] hover:underline"
                >
                  Shuffle avatar ↻
                </button>
              </div>
              <input
                id="sf-player-name"
                type="text"
                value={playerName}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="Enter your name, then pick any SF drop zone below..."
                maxLength={24}
                className={`w-full px-4 py-3 rounded-xl border-2 text-base font-medium bg-[#FAF7F0] focus:bg-white focus:outline-none transition-all ${
                  nameError
                    ? 'border-red-600 bg-red-50/40'
                    : 'border-[#D9D0BF] focus:border-[#16181D]'
                }`}
              />
              {nameError && (
                <p className="text-xs font-bold text-red-600 mt-1.5">
                  Stamp your name on your pass first before entering a lobby.
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Deep-linked Location Hero */}
        {featuredLocation && (
          <section className="sf-dossier-card p-5 border-[#C84326] shadow-[4px_4px_0_#C84326]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="font-mono-num text-[11px] font-bold uppercase tracking-wider text-[#C84326] mb-1">
                  Direct Invite · Drop Zone SF-{String(locationIndexMap.get(featuredLocation.id) || 1).padStart(2, '0')}
                </div>
                <h2 className="font-display text-2xl font-bold text-[#16181D]">
                  {featuredLocation.name}
                </h2>
                <p className="text-sm text-[#5A606B] mt-0.5">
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
                  ? 'Deploying...'
                  : featuredLocation.gameStarted && !featuredLocation.gameOver
                  ? 'Join Live Hunt'
                  : 'Enter Lobby'}
              </button>
            </div>
          </section>
        )}

        {/* Search & Filter Controls */}
        <section className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search 50 SF parks, beaches, plazas, hilltops, or neighborhoods..."
                className="w-full px-4 py-3 rounded-xl bg-[#FFFDF9] border-[1.5px] border-[#D9D0BF] text-sm font-medium focus:outline-none focus:border-[#16181D] shadow-[0_2px_0_rgba(22,24,29,0.05)]"
              />
            </div>
            <div className="font-mono-num text-xs font-bold text-[#5A606B] sm:text-right px-1">
              {filteredLocations.length} / {directory.locations.length} ZONES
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
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border-[1.5px] ${
                    isSelected
                      ? 'bg-[#16181D] text-[#FFFDF9] border-[#16181D] shadow-[2px_2px_0_#C84326]'
                      : 'bg-[#FFFDF9] text-[#3B404A] border-[#D9D0BF] hover:border-[#16181D]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </section>

        {/* 50 SF Field Locations Grid */}
        {filteredLocations.length === 0 ? (
          <div className="sf-card p-10 text-center">
            <p className="font-display text-lg font-bold text-[#16181D]">
              No drop zones match &ldquo;{search}&rdquo;
            </p>
            <p className="text-sm text-[#5A606B] mt-1">
              Try searching a neighborhood like Mission, Marina, Sunset, or Presidio.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSelectedCategory('All');
              }}
              className="mt-4 inline-flex px-4 py-2 rounded-xl text-xs font-bold bg-[#16181D] text-white"
            >
              Show all 50 SF zones
            </button>
          </div>
        ) : (
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {filteredLocations.map((loc) => {
              const isLive = loc.gameStarted && !loc.gameOver;
              const hasLobbyPlayers = !isLive && loc.playerCount > 0;
              const isJoining = joiningId === loc.id;
              const zoneNum = String(locationIndexMap.get(loc.id) || 0).padStart(2, '0');

              return (
                <article
                  key={loc.id}
                  className={`sf-card p-4 flex flex-col justify-between transition-all hover:-translate-y-[1px] ${
                    isLive
                      ? 'border-[#1B6B4B] shadow-[3px_3px_0_rgba(27,107,75,0.22)]'
                      : hasLobbyPlayers
                      ? 'border-[#C84326] shadow-[3px_3px_0_rgba(200,67,38,0.18)]'
                      : 'hover:border-[#16181D]'
                  }`}
                >
                  <div>
                    {/* Top Stamp Row */}
                    <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 sf-perforation">
                      <span className="inline-flex items-center gap-1.5 font-mono-num text-[11px] font-bold text-[#5A606B]">
                        <span className="text-[#C84326]">SF-{zoneNum}</span>
                        <span>·</span>
                        <CategoryGlyph category={loc.category} />
                        <span className="truncate max-w-[130px]">{loc.neighborhood}</span>
                      </span>

                      {isLive ? (
                        <span className="sf-stamp text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-[#1B6B4B] border-[#1B6B4B]">
                          LIVE · {loc.aliveCount}/{loc.playerCount}
                        </span>
                      ) : hasLobbyPlayers ? (
                        <span className="sf-stamp text-[10px] font-bold px-2 py-0.5 rounded-md bg-orange-50 text-[#C84326] border-[#C84326]">
                          LOBBY · {loc.playerCount}
                        </span>
                      ) : (
                        <span className="sf-stamp text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#F2EDE2] text-[#5A606B] border-[#D9D0BF]">
                          OPEN
                        </span>
                      )}
                    </div>

                    <h3 className="font-display text-lg font-bold text-[#16181D] leading-snug">
                      {loc.name}
                    </h3>
                    <p className="text-xs text-[#5A606B] leading-relaxed mt-1 mb-4">
                      {loc.tagline}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleEnterLobby(loc)}
                    disabled={joiningId !== null}
                    className={
                      isLive
                        ? 'btn-secondary py-2.5 text-sm min-h-[44px]'
                        : hasLobbyPlayers
                        ? 'btn-primary py-2.5 text-sm min-h-[44px]'
                        : 'btn-ink'
                    }
                  >
                    {isJoining
                      ? 'Entering...'
                      : isLive
                      ? 'Join Live Hunt'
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
