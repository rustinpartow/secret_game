#!/usr/bin/env node
/**
 * Comprehensive End-to-End Multiplayer Test for Secret Game · San Francisco
 * Verifies:
 *  - 50 always-open San Francisco location lobbies
 *  - Full game lifecycle (join, circular chain, kill claim/deny/confirm, target inheritance,
 *    location-aware quests + witness confirmation, rejoin, game over, Play Again, host transfer)
 *  - 10 simultaneous active games running at once
 *  - 11th game kicks players off with `capacityReached` until a slot opens
 */
const assert = require('assert');
const { spawn } = require('child_process');
const path = require('path');
const { io } = require('socket.io-client');

const PORT = 3099;
const BASE_URL = `http://127.0.0.1:${PORT}`;

function wait(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function waitForServer(url, timeoutMs = 10000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${url}/api/status`);
      if (res.ok) return;
    } catch {}
    await wait(200);
  }
  throw new Error('Backend server did not start in time');
}

function createClient(name) {
  const socket = io(BASE_URL, { transports: ['websocket'] });
  const state = {
    name,
    socket,
    player: null,
    target: null,
    gameState: null,
    directory: null,
    capacityKicked: null,
    errors: [],
    infos: []
  };

  socket.on('playerUpdate', p => { state.player = p; });
  socket.on('targetAssigned', t => { state.target = t; });
  socket.on('gameStateUpdate', g => { state.gameState = g; });
  socket.on('locationsUpdate', d => { state.directory = d; });
  socket.on('capacityReached', payload => { state.capacityKicked = payload; });
  socket.on('error', e => { state.errors.push(e); });
  socket.on('info', i => { state.infos.push(i); });

  state.waitUntil = async (predicate, label, timeoutMs = 6000) => {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      if (predicate()) return;
      await wait(40);
    }
    throw new Error(`Timed out waiting for: ${label} (errors=${JSON.stringify(state.errors)})`);
  };

  state.connect = () => state.waitUntil(() => socket.connected, `${name} connect`);
  state.joinLocation = async (locationId) => {
    state.player = null;
    state.gameState = null;
    socket.emit('joinGame', { name, avatar: '<svg></svg>', locationId });
    await state.waitUntil(() => state.player && state.gameState, `${name} join ${locationId}`);
  };
  state.close = () => socket.disconnect();
  return state;
}

async function run() {
  console.log('🚀 Starting backend on port', PORT);
  const server = spawn('node', [path.resolve(__dirname, '../backend/dist/index.js')], {
    env: { ...process.env, PORT: String(PORT), DISCONNECT_GRACE_MS: '700', MAX_CONCURRENT_GAMES: '10' },
    stdio: ['ignore', 'pipe', 'pipe']
  });

  const clients = [];
  try {
    await waitForServer(BASE_URL);
    console.log('✅ Backend healthy');

    // 1. Verify frontend & 50 SF locations API
    const htmlRes = await fetch(BASE_URL);
    assert.strictEqual(htmlRes.status, 200, 'Frontend index.html should be served');
    const html = await htmlRes.text();
    assert(html.includes('Secret Game · San Francisco'), 'index.html should contain SF title');

    const locRes = await fetch(`${BASE_URL}/api/locations`);
    assert.strictEqual(locRes.status, 200);
    const locData = await locRes.json();
    assert.strictEqual(locData.locations.length, 75, 'Should expose 75 SF + 15-min radius locations');
    assert(locData.locations.some(l => l.id === 'brisbane-community-park'), 'Should include Brisbane');
    assert(locData.locations.some(l => l.id === 'san-bruno-mountain'), 'Should include San Bruno Mountain');
    assert.strictEqual(locData.maxConcurrentGames, 10, 'Max concurrent games should be 10');
    assert.strictEqual(locData.activeGameCount, 0, 'Initial active games should be 0');
    console.log('✅ 75 SF + 15-min radius location lobbies (incl. Brisbane) exposed & ready');

    // 2. Full gameplay + cycle sanity + exit/rejoin + offline >2m kill + scoreboard at Dolores Park
    const alice = createClient('Alice');
    const bob = createClient('Bob');
    const cory = createClient('Cory');
    const dana = createClient('Dana');
    clients.push(alice, bob, cory, dana);

    await Promise.all([alice.connect(), bob.connect(), cory.connect(), dana.connect()]);
    await alice.joinLocation('dolores-park');
    assert.strictEqual(alice.player.isHost, true);
    assert.strictEqual(alice.gameState.locationName, 'Mission Dolores Park');

    await bob.joinLocation('dolores-park');
    await cory.joinLocation('dolores-park');
    await dana.joinLocation('dolores-park');
    await alice.waitUntil(() => alice.gameState.playerCount === 4, '4 players in Dolores Park');

    alice.socket.emit('startGame');
    await Promise.all([
      alice.waitUntil(() => alice.gameState.gameStarted && alice.target, 'Alice target'),
      bob.waitUntil(() => bob.gameState.gameStarted && bob.target, 'Bob target'),
      cory.waitUntil(() => cory.gameState.gameStarted && cory.target, 'Cory target'),
      dana.waitUntil(() => dana.gameState.gameStarted && dana.target, 'Dana target')
    ]);

    const byId = {
      [alice.player.id]: alice,
      [bob.player.id]: bob,
      [cory.player.id]: cory,
      [dana.player.id]: dana
    };

    // Verify 4-player single Hamiltonian cycle: c1 -> c2 -> c3 -> c4 -> c1
    const c1 = alice;
    const c2 = byId[c1.target.id];
    const c3 = byId[c2.target.id];
    const c4 = byId[c3.target.id];
    const visited = new Set([c1.player.id, c2.player.id, c3.player.id, c4.player.id]);
    assert.strictEqual(visited.size, 4, 'All 4 players must be in one single cycle');
    assert.strictEqual(c4.target.id, c1.player.id, 'Cycle must close cleanly back to c1');
    console.log(`✅ 4-player cycle verified: ${c1.name} -> ${c2.name} -> ${c3.name} -> ${c4.name} -> ${c1.name}`);

    const c3OriginalMission = c3.player.currentKillMission;

    // Exit & come back in within grace period using SAME NAME (fresh socket, no localStorage)
    const c4SavedTargetId = c4.target.id;
    const c4SavedMission = c4.player.currentKillMission;
    const c4Name = c4.name;
    c4.close();
    await wait(150); // still within 700ms grace window
    const c4Back = createClient(c4Name);
    clients.push(c4Back);
    await c4Back.connect();
    await c4Back.joinLocation('dolores-park');
    assert.strictEqual(c4Back.player.id, c4.player.id, 'Rejoining by name reclaims exact player ID');
    assert.strictEqual(c4Back.target.id, c4SavedTargetId, 'Rejoining preserves exact target');
    assert.strictEqual(c4Back.player.currentKillMission, c4SavedMission, 'Rejoining preserves exact mission');
    console.log('✅ Exit & return within grace period restored exact player state');

    // Kill claim + deny
    c1.socket.emit('declareKill', c2.player.id);
    await c2.waitUntil(() => c2.player.pendingKillConfirmation?.killerId === c1.player.id, 'kill claim');
    c2.socket.emit('denyKill', c1.player.id);
    await c2.waitUntil(() => !c2.player.pendingKillConfirmation, 'kill denied');
    assert.strictEqual(c2.player.isAlive, true);

    // Kill claim + confirm + target inheritance + mission preservation + scoreboard update
    c1.socket.emit('declareKill', c2.player.id);
    await c2.waitUntil(() => c2.player.pendingKillConfirmation?.killerId === c1.player.id, 'kill claim 2');
    c2.socket.emit('confirmDeath', c1.player.id);
    await Promise.all([
      c2.waitUntil(() => !c2.player.isAlive && !!c2.player.currentQuest, 'c2 quest assigned'),
      c1.waitUntil(() => c1.player.kills === 1 && c1.player.score === 100 && c1.target?.id === c3.player.id, 'c1 gets 100 pts + inherits c3')
    ]);
    assert.strictEqual(c3.target.id, c4.player.id, 'c3 target undisturbed');
    assert.strictEqual(c3.player.currentKillMission, c3OriginalMission, 'c3 mission preserved');
    assert(!c2.player.currentQuest.includes('Golden Gate Park'), 'Quest should not hardcode Golden Gate Park at Dolores Park');

    // Witness quest confirmation (+50 pts)
    const q1 = c2.player.currentQuest;
    c2.socket.emit('requestQuestConfirmation', c3.player.id);
    await c3.waitUntil(() => c3.player.pendingQuestConfirmation?.questCompleterPlayerId === c2.player.id, 'witness req');
    c3.socket.emit('confirmQuest', c2.player.id);
    await c2.waitUntil(() => c2.player.questsCompleted === 1 && c2.player.score === 50 && c2.player.currentQuest !== q1, 'quest confirmed +50 pts');

    // Offline >2m timeout (700ms in test): c3 disconnects and stays offline -> eliminated, c1 inherits c4!
    c3.close();
    await c1.waitUntil(() => c1.target?.id === c4.player.id && c1.gameState.aliveCount === 2, 'c3 eliminated for offline timeout & c1 inherits c4');
    const c3BoardEntry = c1.gameState.players.find(p => p.id === c3.player.id);
    assert(c3BoardEntry, 'Offline-eliminated player stays on scoreboard');
    assert.strictEqual(c3BoardEntry.isAlive, false);
    assert.strictEqual(c3BoardEntry.eliminatedReason, 'offline');
    // c3 returns later -> still sees offline elimination + environmental quest
    const c3BackLate = createClient(c3.name);
    clients.push(c3BackLate);
    await c3BackLate.connect();
    await c3BackLate.joinLocation('dolores-park');
    assert.strictEqual(c3BackLate.player.isAlive, false, 'Late returner sees they were eliminated');
    assert.strictEqual(c3BackLate.player.eliminatedReason, 'offline');
    assert(c3BackLate.player.currentQuest, 'Late returner has an environmental quest');
    console.log('✅ Offline >2m auto-elimination, target handoff, scoreboard retention, and late return verified');

    // Final kill -> winner (+150 win bonus) -> scoreboard sorted -> Play Again preserves scores
    c1.socket.emit('declareKill', c4Back.player.id);
    await c4Back.waitUntil(() => c4Back.player.pendingKillConfirmation?.killerId === c1.player.id, 'final kill claim');
    c4Back.socket.emit('confirmDeath', c1.player.id);
    await c1.waitUntil(() => c1.gameState.gameOver && c1.gameState.winnerId === c1.player.id, 'game over');
    assert.strictEqual(c1.player.kills, 2);
    assert.strictEqual(c1.player.roundsWon, 1);
    assert.strictEqual(c1.player.score, 350, '2 kills (200) + 1 round win (150) = 350 pts');
    assert.strictEqual(c1.gameState.players[0].id, c1.player.id, 'Winner is #1 on scoreboard');

    alice.socket.emit('resetGame');
    await alice.waitUntil(() => !alice.gameState.gameStarted && !alice.gameState.gameOver && alice.player.score === 350, 'Play Again preserves scoreboard');
    c1.socket.emit('leaveGame');
    c2.socket.emit('leaveGame');
    c3BackLate.socket.emit('leaveGame');
    c4Back.socket.emit('leaveGame');
    await wait(150);
    console.log('✅ Scoreboard math, ranking, and Play Again persistence verified');

    // 3. Spin up 10 SIMULTANEOUS active games across 10 different SF locations!
    const activeGames = [];
    for (let i = 0; i < 10; i++) {
      const locId = locData.locations[i].id;
      const pA = createClient(`Host_${i}`);
      const pB = createClient(`Guest_${i}`);
      clients.push(pA, pB);
      await Promise.all([pA.connect(), pB.connect()]);
      await pA.joinLocation(locId);
      await pB.joinLocation(locId);
      pA.socket.emit('startGame');
      await Promise.all([
        pA.waitUntil(() => pA.gameState?.gameStarted && pA.target, `game ${i} pA started`),
        pB.waitUntil(() => pB.gameState?.gameStarted && pB.target, `game ${i} pB started`)
      ]);
      activeGames.push({ locId, pA, pB });
    }

    const statusAfter10 = await (await fetch(`${BASE_URL}/api/status`)).json();
    assert.strictEqual(statusAfter10.activeGameCount, 10, 'Should have 10 simultaneous active games');
    console.log('✅ 10 simultaneous active SF games running cleanly (10/10)');

    // 4. Attempt to start an 11th game -> MUST kick players off with capacityReached!
    const loc11 = locData.locations[10].id;
    const p11A = createClient('OverflowHost');
    const p11B = createClient('OverflowGuest');
    clients.push(p11A, p11B);
    await Promise.all([p11A.connect(), p11B.connect()]);
    await p11A.joinLocation(loc11);
    await p11B.joinLocation(loc11);
    p11A.socket.emit('startGame');

    await Promise.all([
      p11A.waitUntil(() => !!p11A.capacityKicked, '11th host kicked'),
      p11B.waitUntil(() => !!p11B.capacityKicked, '11th guest kicked')
    ]);
    assert.strictEqual(p11A.capacityKicked.activeGameCount, 10);
    assert.strictEqual(p11A.capacityKicked.maxConcurrentGames, 10);

    const statusAfter11 = await (await fetch(`${BASE_URL}/api/locations`)).json();
    assert.strictEqual(statusAfter11.activeGameCount, 10, 'Active games stays capped at 10');
    const loc11Summary = statusAfter11.locations.find(l => l.id === loc11);
    assert.strictEqual(loc11Summary.playerCount, 0, '11th lobby should be cleared after kick');
    console.log('✅ 11th game kicked players off cleanly with capacityReached');

    // 5. Finish 1 of the 10 active games -> frees slot -> 11th location can now start!
    const firstGame = activeGames[0];
    firstGame.pA.socket.emit('declareKill', firstGame.pB.player.id);
    await firstGame.pB.waitUntil(() => firstGame.pB.player.pendingKillConfirmation, 'firstGame kill claim');
    firstGame.pB.socket.emit('confirmDeath', firstGame.pA.player.id);
    await firstGame.pA.waitUntil(() => firstGame.pA.gameState.gameOver, 'firstGame finished');

    p11A.capacityKicked = null;
    p11B.capacityKicked = null;
    await p11A.joinLocation(loc11);
    await p11B.joinLocation(loc11);
    p11A.socket.emit('startGame');
    await p11A.waitUntil(() => p11A.gameState?.gameStarted && p11A.target, 'loc11 starts after slot freed');
    console.log('✅ Freed slot allowed new game to start immediately (10/10)');

    console.log('\n🎉 ALL 50-LOCATION & 10-CONCURRENT-GAME E2E TESTS PASSED!');
  } finally {
    clients.forEach(c => c.close());
    server.kill('SIGTERM');
  }
}

run().catch(err => {
  console.error('❌ E2E TEST FAILED:', err);
  process.exit(1);
});
