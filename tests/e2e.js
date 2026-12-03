#!/usr/bin/env node
/**
 * Comprehensive End-to-End Multiplayer Test for Rustin's Secret Game
 * Exercises the real Express + Socket.IO backend across the full game lifecycle.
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
    errors: [],
    infos: []
  };

  socket.on('playerUpdate', p => { state.player = p; });
  socket.on('targetAssigned', t => { state.target = t; });
  socket.on('gameStateUpdate', g => { state.gameState = g; });
  socket.on('error', e => { state.errors.push(e); });
  socket.on('info', i => { state.infos.push(i); });

  state.waitUntil = async (predicate, label, timeoutMs = 5000) => {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      if (predicate()) return;
      await wait(50);
    }
    throw new Error(`Timed out waiting for: ${label} (errors=${JSON.stringify(state.errors)})`);
  };

  state.connect = () => state.waitUntil(() => socket.connected, `${name} connect`);
  state.join = async (sessionCode) => {
    socket.emit('joinGame', { name, avatar: '<svg></svg>', sessionCode });
    await state.waitUntil(() => state.player && state.gameState, `${name} join`);
  };
  state.close = () => socket.disconnect();
  return state;
}

async function run() {
  console.log('🚀 Starting backend on port', PORT);
  const server = spawn('node', [path.resolve(__dirname, '../backend/dist/index.js')], {
    env: { ...process.env, PORT: String(PORT), DISCONNECT_GRACE_MS: '500' },
    stdio: ['ignore', 'pipe', 'pipe']
  });

  const clients = [];
  try {
    await waitForServer(BASE_URL);
    console.log('✅ Backend healthy');

    // Also verify built frontend is served from same origin
    const htmlRes = await fetch(BASE_URL);
    assert.strictEqual(htmlRes.status, 200, 'Frontend index.html should be served');
    const html = await htmlRes.text();
    assert(html.includes("Rustin's Secret Game"), 'index.html should contain updated title');
    console.log('✅ Frontend bundle served from backend origin');

    // 1. Join 3 players with mixed-case session code
    const alice = createClient('Alice');
    const bob = createClient('Bob');
    const charlie = createClient('Charlie');
    clients.push(alice, bob, charlie);

    await Promise.all([alice.connect(), bob.connect(), charlie.connect()]);
    await alice.join('park');
    assert.strictEqual(alice.player.isHost, true, 'First player should be host');
    assert.strictEqual(alice.gameState.sessionCode, 'PARK', 'Session code normalized to uppercase');

    await bob.join('PARK');
    await charlie.join('Park');
    await alice.waitUntil(() => alice.gameState.playerCount === 3, '3 players in lobby');
    console.log('✅ 3 players joined same session regardless of case');

    // 2. Start game and verify circular target chain
    alice.socket.emit('startGame');
    await Promise.all([
      alice.waitUntil(() => alice.gameState.gameStarted && alice.target, 'Alice target'),
      bob.waitUntil(() => bob.gameState.gameStarted && bob.target, 'Bob target'),
      charlie.waitUntil(() => charlie.gameState.gameStarted && charlie.target, 'Charlie target')
    ]);

    const byId = {
      [alice.player.id]: alice,
      [bob.player.id]: bob,
      [charlie.player.id]: charlie
    };

    // Verify 3-cycle: A -> B -> C -> A
    const c1 = alice;
    const c2 = byId[c1.target.id];
    const c3 = byId[c2.target.id];
    assert.notStrictEqual(c1.player.id, c2.player.id, 'Cannot target self');
    assert.notStrictEqual(c2.player.id, c3.player.id, 'Targets must be distinct');
    assert.strictEqual(c3.target.id, c1.player.id, 'Must form a closed 3-cycle');
    assert(c1.player.currentKillMission && c2.player.currentKillMission && c3.player.currentKillMission, 'All alive players have kill missions');
    console.log(`✅ Circular chain verified: ${c1.name} -> ${c2.name} -> ${c3.name} -> ${c1.name}`);

    const c3OriginalMission = c3.player.currentKillMission;
    const c3OriginalTargetId = c3.target.id;

    // 3. Declare kill -> Victim denies -> Stays alive
    c1.socket.emit('declareKill', c2.player.id);
    await c2.waitUntil(() => c2.player.pendingKillConfirmation?.killerId === c1.player.id, 'c2 gets kill claim');
    c2.socket.emit('denyKill', c1.player.id);
    await c2.waitUntil(() => !c2.player.pendingKillConfirmation, 'c2 pending cleared after deny');
    assert.strictEqual(c2.player.isAlive, true, 'Victim stays alive after denying');
    console.log('✅ Kill claim + deny flow verified');

    // 4. Declare kill -> Victim confirms -> Killer inherits victim's target, 3rd player undisturbed
    c1.socket.emit('declareKill', c2.player.id);
    await c2.waitUntil(() => c2.player.pendingKillConfirmation?.killerId === c1.player.id, 'c2 gets kill claim again');
    c2.socket.emit('confirmDeath', c1.player.id);

    await Promise.all([
      c2.waitUntil(() => !c2.player.isAlive && !!c2.player.currentQuest, 'c2 becomes dead with quest'),
      c1.waitUntil(() => c1.player.kills === 1 && c1.target?.id === c3.player.id, 'c1 gets kill + inherits c3')
    ]);
    assert.strictEqual(c3.target.id, c3OriginalTargetId, '3rd player target should NOT change');
    assert.strictEqual(c3.player.currentKillMission, c3OriginalMission, '3rd player kill mission should NOT be wiped');
    console.log('✅ Kill confirmation, target inheritance, and mission preservation verified');

    // 5. Dead player completes environmental quest with witness confirmation
    const firstQuest = c2.player.currentQuest;
    c2.socket.emit('requestQuestConfirmation', c3.player.id);
    await c3.waitUntil(() => c3.player.pendingQuestConfirmation?.questCompleterPlayerId === c2.player.id, 'c3 gets witness request');
    c3.socket.emit('confirmQuest', c2.player.id);
    await c2.waitUntil(() => c2.player.questsCompleted === 1 && c2.player.currentQuest !== firstQuest, 'c2 quest completed & new quest assigned');
    console.log('✅ Environmental quest + witness confirmation verified');

    // 6. Rejoin flow (simulate mobile refresh)
    const savedId = c3.player.id;
    const savedCode = c3.player.sessionCode;
    c3.close();
    const c3Rejoined = createClient('Charlie');
    clients.push(c3Rejoined);
    await c3Rejoined.connect();
    c3Rejoined.socket.emit('rejoinGame', { playerId: savedId, sessionCode: savedCode });
    await c3Rejoined.waitUntil(() => c3Rejoined.player?.id === savedId && c3Rejoined.target?.id === c1.player.id, 'c3 rejoined seamlessly');
    console.log('✅ Rejoin after disconnect verified');

    // 7. Final kill -> Game Over & Winner
    c1.socket.emit('declareKill', c3Rejoined.player.id);
    await c3Rejoined.waitUntil(() => c3Rejoined.player.pendingKillConfirmation?.killerId === c1.player.id, 'c3 gets final kill claim');
    c3Rejoined.socket.emit('confirmDeath', c1.player.id);
    await c1.waitUntil(() => c1.gameState.gameOver && c1.gameState.winnerId === c1.player.id, 'c1 wins game');
    console.log(`✅ Game Over & Winner verified: ${c1.gameState.winnerName}`);

    // 8. Host resets game (Play Again) -> Back to lobby, all alive
    alice.socket.emit('resetGame');
    await Promise.all([
      alice.waitUntil(() => !alice.gameState.gameStarted && !alice.gameState.gameOver && alice.player.isAlive, 'alice back in lobby'),
      c2.waitUntil(() => !c2.gameState.gameStarted && c2.player.isAlive && !c2.player.currentQuest, 'c2 revived in lobby')
    ]);
    console.log('✅ Play Again / resetGame verified');

    // 9. Host leaves -> Host transfers cleanly to another player
    alice.socket.emit('leaveGame');
    await bob.waitUntil(() => bob.gameState.playerCount === 2 && bob.gameState.hostId && bob.gameState.hostId !== alice.player.id, 'host transferred');
    console.log('✅ Host transfer on leave verified');

    console.log('\n🎉 ALL E2E MULTIPLAYER TESTS PASSED!');
  } finally {
    clients.forEach(c => c.close());
    server.kill('SIGTERM');
  }
}

run().catch(err => {
  console.error('❌ E2E TEST FAILED:', err);
  process.exit(1);
});
