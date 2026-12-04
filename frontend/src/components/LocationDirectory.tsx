import React, { useMemo, useState } from 'react';
import {
  DirectorySnapshot,
  LocationLobbySummary,
  LocationRegion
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

const REGIONS: Array<'All' | LocationRegion> = [
  'All',
  'San Francisco',
  'Brisbane & South',
  'Marin & Headlands',
  'Bay Islands & East'
];

function getDeepLinkedLocationId(): string {
  if (typeof window === 'undefined') return '';
  const params = new URLSearchParams(window.location.search);
  return (params.get('location') || params.get('code') || '').trim().toLowerCase();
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
      title={`${active} of ${max} simultaneous games currently live`}
    >
      <div className="hidden sm:flex items-center gap-0.5" aria-hidden="true">
        {Array.from({ length: max }).map((_, i) => (
          <span
            key={i}
            className={`w-1.5 h-2.5 rounded-[2px] transition-colors ${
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
  const [selectedRegion, setSelectedRegion] = useState<'All' | LocationRegion>('All');
  const [onlyActive, setOnlyActive] = useState(false);
  const [joiningId, setJoiningId] = useState<string | null>(null);
  const [nameError, setNameError] = useState(false);

  const deepLinkedId = useMemo(getDeepLinkedLocationId, []);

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
        if (onlyActive && loc.playerCount === 0) return false;
        if (selectedRegion !== 'All' && loc.region !== selectedRegion) return false;
        if (!q) return true;
        return (
          loc.name.toLowerCase().includes(q) ||
          loc.neighborhood.toLowerCase().includes(q) ||
          loc.region.toLowerCase().includes(q) ||
          loc.tagline.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (a.playerCount !== b.playerCount) return b.playerCount - a.playerCount;
        return 0;
      });
  }, [directory.locations, search, selectedRegion, onlyActive]);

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
      {/* Minimal Header */}
      <header className="sticky top-0 z-30 bg-[#F2EDE2]/95 backdrop-blur border-b border-[#D9D0BF]">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#C84326] text-white flex items-center justify-center border border-[#16181D] shadow-[2px_2px_0_#16181D] flex-shrink-0">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                <path d="M4 18h16M7 18V5M17 18V5M7 9h10M7 13h10M2 14c3 0 5-4 5-9M22 14c-3 0-5-4-5-9M7 5c2.5 5 7.5 5 10 0" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h1 className="font-display text-lg font-bold tracking-tight text-[#16181D] truncate">
              Secret Game
            </h1>
          </div>

          <CapacityMeter
            active={directory.activeGameCount}
            max={directory.maxConcurrentGames}
            connected={isConnected}
          />
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 pt-6 space-y-5">
        {/* Capacity Reached Banner */}
        {capacityBanner && (
          <div className="bg-red-50 border-2 border-red-600 text-red-950 rounded-2xl p-4 flex items-start justify-between gap-3">
            <p className="text-sm font-medium text-red-900">{capacityBanner}</p>
            <button
              type="button"
              onClick={onDismissCapacityBanner}
              className="text-red-700 hover:text-red-950 font-bold text-sm px-1"
              aria-label="Dismiss"
            >
              ✕
            </button>
          </div>
        )}

        {/* Calm Intro + Single-Line Name & Avatar */}
        <section className="space-y-3">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#16181D] tracking-tight">
              Pick a park to play.
            </h2>
            <p className="text-sm text-[#5A606B] mt-0.5">
              San Francisco &amp; 15-min surroundings — always-open lobbies.
            </p>
          </div>

          <div className="sf-card p-2.5 flex items-center gap-3">
            <button
              type="button"
              onClick={() => setAvatar(getRandomRustinAvatar().svg)}
              className="w-11 h-11 rounded-xl bg-[#F2EDE2] border border-[#D9D0BF] hover:border-[#16181D] transition-colors overflow-hidden flex-shrink-0 cursor-pointer"
              title="Tap to change avatar"
              dangerouslySetInnerHTML={{ __html: avatar }}
            />
            <input
              id="sf-player-name"
              type="text"
              value={playerName}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="Your name..."
              maxLength={24}
              aria-label="Your name"
              className={`flex-1 bg-transparent px-2 py-2 text-base font-semibold text-[#16181D] placeholder:text-[#8B8E94] focus:outline-none ${
                nameError ? 'placeholder:text-red-500' : ''
              }`}
            />
            <button
              type="button"
              onClick={() => setAvatar(getRandomRustinAvatar().svg)}
              className="text-xs font-bold text-[#5A606B] hover:text-[#C84326] px-2.5 py-1.5 rounded-lg hover:bg-[#F2EDE2] transition-colors whitespace-nowrap"
            >
              ↻ Avatar
            </button>
          </div>
          {nameError && (
            <p className="text-xs font-bold text-red-600 px-1">
              Enter your name above, then tap any park below.
            </p>
          )}
        </section>

        {/* Direct Invite Card (only if ?location=... is in URL) */}
        {featuredLocation && (
          <section className="sf-dossier-card p-4 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="font-mono-num text-[10px] font-bold uppercase tracking-wider text-[#C84326]">
                Invited Lobby
              </div>
              <div className="font-display text-lg font-bold text-[#16181D] truncate">
                {featuredLocation.name}
              </div>
              <div className="text-xs text-[#5A606B] truncate">
                {featuredLocation.neighborhood}
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleEnterLobby(featuredLocation)}
              disabled={joiningId !== null}
              className="btn-primary w-auto px-5 py-2.5 text-sm min-h-[42px] whitespace-nowrap"
            >
              {joiningId === featuredLocation.id ? 'Joining...' : 'Join Lobby'}
            </button>
          </section>
        )}

        {/* Quiet Search + Region Tabs */}
        <section className="space-y-2.5">
          <div className="flex items-center gap-2">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${directory.locations.length} parks (e.g. Dolores, Brisbane, Crissy)...`}
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#FFFDF9] border border-[#D9D0BF] text-sm focus:outline-none focus:border-[#16181D]"
            />
            {activeNowCount > 0 && (
              <button
                type="button"
                onClick={() => setOnlyActive(v => !v)}
                className={`px-3 py-2.5 rounded-xl text-xs font-mono-num font-bold border whitespace-nowrap transition-colors ${
                  onlyActive
                    ? 'bg-[#1B6B4B] text-white border-[#1B6B4B]'
                    : 'bg-[#FFFDF9] text-[#1B6B4B] border-[#1B6B4B]/40 hover:bg-emerald-50'
                }`}
              >
                Active ({activeNowCount})
              </button>
            )}
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-0.5">
            {REGIONS.map(region => {
              const isSelected = selectedRegion === region;
              return (
                <button
                  key={region}
                  type="button"
                  onClick={() => setSelectedRegion(region)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
                    isSelected
                      ? 'bg-[#16181D] text-[#FFFDF9]'
                      : 'text-[#5A606B] hover:bg-[#E8E1D2] hover:text-[#16181D]'
                  }`}
                >
                  {region === 'All' ? `All (${directory.locations.length})` : region}
                </button>
              );
            })}
          </div>
        </section>

        {/* Calm, Scannable Park Directory List */}
        {filteredLocations.length === 0 ? (
          <div className="sf-card p-8 text-center">
            <p className="font-display text-base font-bold text-[#16181D]">
              No parks match &ldquo;{search}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSelectedRegion('All');
                setOnlyActive(false);
              }}
              className="mt-3 text-xs font-bold text-[#C84326] hover:underline"
            >
              Show all {directory.locations.length} parks
            </button>
          </div>
        ) : (
          <section className="sf-card divide-y divide-[#ECE5D8] overflow-hidden">
            {filteredLocations.map((loc) => {
              const isLive = loc.gameStarted && !loc.gameOver;
              const hasLobbyPlayers = !isLive && loc.playerCount > 0;
              const isJoining = joiningId === loc.id;

              return (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => handleEnterLobby(loc)}
                  disabled={joiningId !== null}
                  className="w-full text-left px-4 py-3.5 hover:bg-[#FAF6EE] active:bg-[#F2ECE0] transition-colors flex items-center justify-between gap-3 cursor-pointer disabled:opacity-50 group"
                >
                  <div className="min-w-0">
                    <div className="font-display text-base font-bold text-[#16181D] group-hover:text-[#C84326] transition-colors truncate">
                      {loc.name}
                    </div>
                    <div className="text-xs text-[#5A606B] truncate mt-0.5">
                      {loc.neighborhood}
                      {selectedRegion === 'All' && loc.region !== 'San Francisco'
                        ? ` · ${loc.region}`
                        : ''}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    {isJoining ? (
                      <span className="font-mono-num text-xs font-bold text-[#C84326]">
                        Joining...
                      </span>
                    ) : isLive ? (
                      <span className="sf-stamp text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-[#1B6B4B] border-[#1B6B4B]">
                        LIVE · {loc.aliveCount}/{loc.playerCount}
                      </span>
                    ) : hasLobbyPlayers ? (
                      <span className="sf-stamp text-[10px] font-bold px-2 py-0.5 rounded-md bg-orange-50 text-[#C84326] border-[#C84326]">
                        LOBBY · {loc.playerCount}
                      </span>
                    ) : (
                      <span className="text-xs font-semibold text-[#8B8E94] group-hover:text-[#16181D] transition-colors">
                        Enter →
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </section>
        )}
      </main>
    </div>
  );
};

export default LocationDirectory;
