import { v4 as uuidv4 } from 'uuid';
import { Player, GameState, KillConfirmation, PublicGameState } from '../types/game';
import { SFLocation, SF_LOCATION_MAP, DEFAULT_LOCATION_ID } from '../data/sfLocations';

const ENVIRONMENTAL_QUESTS = [
  // Social Connection Quests
  "Compliment 3 different dog owners on their dogs and learn each dog's name",
  "Find someone who's never been to Golden Gate Park before and give them one fun fact about it",
  "Start a conversation with someone about their favorite picnic food",
  "Help someone take a photo and ask them to tell you about their day",
  "Find someone wearing the same color as you and discover one thing you have in common",
  "Ask a stranger about their favorite spot in San Francisco and share yours",
  "Find someone reading a book and ask them what it's about",
  "Compliment someone's outfit and ask where they got it",
  "Ask a parent about their favorite childhood game and play it for 2 minutes",
  "Find someone exercising and ask them for their best fitness tip",
  "Ask a couple how they met and share a story about friendship",
  "Find someone with an interesting tattoo and ask about its meaning",
  "Ask an elderly person for their best life advice",
  "Find someone who works nearby and ask about their favorite lunch spot",
  "Ask a jogger about their favorite running route in the city",
  "Find someone who's traveled recently and learn about their trip",
  "Ask a musician (if any) about their favorite song to perform",
  "Find someone with kids and ask about their favorite family activity",
  "Ask a tourist what they're most excited to see in San Francisco",
  "Find someone gardening and learn one plant care tip",
  
  // Nature & Park Exploration
  "Find and touch 5 different types of trees and name at least 2 of them",
  "Locate a piece of litter, dispose of it properly, and find something beautiful in nature to balance it out",
  "Find the highest point you can access in the meadow and do a 30-second meditation",
  "Discover something in the park you've never noticed before and take a mental snapshot",
  "Find evidence of 3 different animals (birds, insects, squirrels, etc.) and observe their behavior for 1 minute each",
  "Collect 7 different natural objects and arrange them in a pattern, then scatter them back where you found them",
  "Find a tree that's over 50 years old and imagine what it has witnessed",
  "Locate 3 different types of flowers and describe their scents",
  "Find a rock formation and create a story about how it was formed",
  "Observe the wind patterns by watching grass, leaves, or trees for 3 minutes",
  "Find the quietest spot in your area and listen to nature sounds for 2 minutes",
  "Locate a water source (fountain, puddle, etc.) and observe reflections in it",
  "Find 5 different shades of green in nature and point them out",
  "Discover an interesting texture in nature and describe it in 3 words",
  "Find a sunny spot and a shady spot, compare how they feel different",
  "Locate evidence of seasonal change (fallen leaves, new growth, etc.)",
  "Find a natural 'frame' (through branches, rocks) and describe the view",
  "Observe cloud movements for 3 minutes and predict the weather",
  "Find a natural pattern (spiral, symmetry, etc.) and appreciate its design",
  "Locate the most colorful natural thing in your vicinity",
  
  // Creative & Mindfulness Challenges
  "Create a 30-second dance inspired by something you see in nature",
  "Build a small, temporary art installation using only natural materials (leave no trace)",
  "Write a haiku about Golden Gate Park and recite it to yourself",
  "Find the most interesting cloud and make up a story about what it looks like",
  "Create a nature symphony by finding 5 different natural sounds",
  "Pretend to be a nature documentary narrator for 2 minutes about your surroundings",
  "Practice gratitude by finding 5 things in nature you're thankful for",
  "Do 10 jumping jacks in the most beautiful spot you can find",
  "Create an imaginary conversation between two trees you can see",
  "Find your 'power pose' spot and hold it for 30 seconds",
  "Practice deep breathing while focusing on one natural element for 2 minutes",
  "Create a mental time capsule of this moment in the park",
  "Find a natural 'stage' and perform a 15-second monologue",
  "Imagine you're a park designer - what would you add or change here?",
  "Create a nature-inspired superhero and describe their powers",
  "Find a natural 'chair' and sit in it while appreciating the view",
  "Practice forest bathing - stand still and absorb nature for 3 minutes",
  "Create a story about the most interesting person who might have sat here before",
  "Find your inner child - what would 8-year-old you do in this spot?",
  "Practice mindful walking for 50 steps, focusing on each footstep",
  
  // Environmental Awareness & Care
  "Count how many different types of recycling bins you can find in the area",
  "Find evidence of how humans and nature coexist in this space",
  "Observe how different people use and enjoy the same natural space",
  "Find something that could be improved for wildlife and imagine the solution",
  "Notice how the park changes from morning to evening (imagine if not visible)",
  "Find an example of human impact on nature (positive or negative) and reflect on it",
  "Observe how weather has affected the landscape around you",
  "Find evidence of the season and imagine how this spot looks in other seasons",
  "Discover how water moves through this area (drainage, irrigation, etc.)",
  "Find a spot where nature is 'winning' over human development",
  "Observe how different ages of people enjoy the park differently",
  "Find evidence of the park's maintenance and appreciate the caretakers",
  "Notice how sound travels differently in natural vs urban areas of the park",
  "Find a micro-ecosystem and observe the interactions within it",
  "Appreciate how the park provides ecosystem services to the city",
  
  // Physical & Sensory Challenges
  "Walk barefoot on grass for 1 minute and describe the sensation",
  "Find the bounciest natural surface and test it gently",
  "Locate the roughest and smoothest natural textures nearby",
  "Find a natural obstacle course and navigate it safely",
  "Practice balance by standing on one foot while appreciating nature",
  "Find the best natural echo spot and test it",
  "Discover the warmest and coolest natural spots in your area",
  "Practice your stealth skills - move silently through nature for 1 minute",
  "Find a natural 'gym' and do a nature-inspired exercise",
  "Test your senses - identify 3 things by smell alone",
  "Find the softest natural thing you can sit or lie on",
  "Practice your observation skills - find 10 details others might miss",
  "Test how far you can see clearly in different directions",
  "Find natural things that represent all 5 senses",
  "Practice moving like different animals for 30 seconds each",
  
  // Artistic & Documentation Challenges
  "Create a nature mandala using found objects (leave no trace when done)",
  "Find natural colors that would make the perfect palette for painting this scene",
  "Discover interesting shadows and imagine how they change throughout the day",
  "Find a natural 'sculpture' and appreciate its artistic qualities",
  "Create a mental photograph of the most Instagram-worthy natural spot",
  "Find natural geometry - circles, triangles, lines in nature",
  "Discover natural textures that would be interesting to draw or photograph",
  "Find the best natural lighting for a portrait and imagine the photo",
  "Create a nature journal entry in your mind about this experience",
  "Find natural inspiration for a creative project you'd like to do someday",
  "Appreciate the 'composition' of a natural scene like an artist would",
  "Find natural examples of contrast - light/dark, rough/smooth, etc.",
  "Discover natural details that would make beautiful close-up photographs",
  "Find natural examples of the golden ratio or other mathematical concepts",
  "Appreciate how natural and human-made elements interact aesthetically",
  
  // Community & Cultural Appreciation
  "Find evidence of different cultures enjoying the park and appreciate the diversity",
  "Observe how the park brings different generations together",
  "Find a spot where you can see the most diverse mix of people",
  "Appreciate how this park serves as a community gathering space",
  "Find evidence of the park's history and imagine its past",
  "Observe how the park connects to the broader city around it",
  "Find a spot that represents what you love about San Francisco",
  "Appreciate how public parks serve as equalizers in urban environments",
  "Find evidence of community care and maintenance of the park",
  "Observe how the park changes with different events and seasons",
  "Find a spot that would be perfect for a community gathering",
  "Appreciate how the park provides respite from urban stress",
  "Find evidence of how the park supports local wildlife in an urban setting",
  "Observe how people from different backgrounds enjoy nature similarly",
  "Find a spot that represents hope and renewal in the urban environment"
];

const KILL_MISSIONS = [
  "Get your target to say 'porridge' 5 times in one conversation",
  "Get your target to use the word 'definitely' 3 times in 2 minutes",
  "Make your target laugh so hard they snort or make a weird sound",
  "Get your target to tell you about their childhood pet (real or imaginary)",
  "Convince your target to high-five you with both hands simultaneously",
  "Get your target to say something nice about someone else in the group",
  "Make your target admit they've never heard of a common movie/song you mention",
  "Get your target to describe their perfect pizza in detail",
  "Make your target unconsciously copy a gesture you do 3 times",
  "Get your target to tell you what they wanted to be when they grew up",
  "Convince your target to make a pun (good or terrible)",
  "Get your target to mention a specific color without you directly asking about colors",
  "Make your target use your name twice in one sentence naturally",
  "Get your target to admit they're bad at something they actually enjoy",
  "Convince your target to give someone else a compliment while you're talking",
  "Get your target to use a word that rhymes with 'game' in conversation",
  "Make your target tell you about the last thing they ate",
  "Get your target to count something in the environment out loud",
  "Convince your target to wave at someone across the area",
  "Get your target to mention what day of the week it is",
  "Make your target laugh at something that isn't actually that funny",
  "Get your target to ask you a question about yourself",
  "Convince your target to stretch or do a small physical movement",
  "Get your target to mention the weather in any context",
  "Make your target remember a song and hum/sing just a tiny bit of it",
  "Get your target to use the phrase 'you know what I mean' or similar",
  "Convince your target to point at something while talking to you",
  "Get your target to mention food they're craving",
  "Make your target adjust their clothing or hair while talking",
  "Get your target to say 'exactly' in agreement with something you say",
  "Convince your target to look at their phone for any reason",
  "Get your target to mention a place they've been recently",
  "Make your target guess something about you that they get wrong",
  "Get your target to use the word 'actually' in conversation",
  "Convince your target to tell you about someone they miss",
  "Get your target to mention a TV show or movie they like",
  "Make your target say 'I don't know' in response to a question",
  "Get your target to gesture with their hands while explaining something",
  "Convince your target to share an opinion about the park/location",
  "Get your target to mention something they're looking forward to",
  "Make your target repeat back something you said in their own words",
  "Get your target to use the word 'interesting' about anything",
  "Convince your target to ask what time it is",
  "Get your target to mention a hobby or interest they have",
  "Make your target pause mid-sentence to think about something",
  "Get your target to mention something they learned recently",
  "Convince your target to notice something in their peripheral vision",
  "Get your target to use the phrase 'that's funny' or 'that's cool'",
  "Make your target mention a family member or friend naturally",
  "Get your target to shift their weight or change position while talking",
  
  // New additions - 50 more subtle missions
  "Get your target to say 'obviously' or 'of course' in conversation",
  "Make your target tell you their favorite ice cream flavor",
  "Convince your target to mention what they had for breakfast",
  "Get your target to use the word 'random' or 'weird' naturally",
  "Make your target admit they've forgotten something important recently",
  "Get your target to mention their biggest fear in a casual way",
  "Convince your target to tell you about their weirdest dream",
  "Get your target to use the phrase 'no way' or 'shut up' in surprise",
  "Make your target mention their favorite season of the year",
  "Get your target to admit they're procrastinating on something",
  "Convince your target to tell you about their ideal vacation",
  "Get your target to mention their favorite childhood game",
  "Make your target use the word 'perfect' about anything",
  "Get your target to tell you about the worst gift they ever received",
  "Convince your target to mention their biggest accomplishment",
  "Get your target to use the phrase 'I wish' in conversation",
  "Make your target tell you about their weirdest habit",
  "Get your target to mention their favorite type of music",
  "Convince your target to admit they've lied about liking something",
  "Get your target to use the word 'hilarious' or 'amazing'",
  "Make your target tell you about their first job",
  "Get your target to mention their favorite holiday",
  "Convince your target to tell you about their most embarrassing moment",
  "Get your target to use the phrase 'I can't believe' about anything",
  "Make your target mention their favorite animal",
  "Get your target to tell you about their worst fashion choice",
  "Convince your target to mention their celebrity crush",
  "Get your target to use the word 'terrible' or 'awful' about anything",
  "Make your target tell you about their strangest talent",
  "Get your target to mention their favorite book or movie genre",
  "Convince your target to tell you about their biggest regret",
  "Get your target to use the phrase 'I remember when' about anything",
  "Make your target mention their favorite restaurant or cuisine",
  "Get your target to tell you about their most irrational fear",
  "Convince your target to mention their dream job",
  "Get your target to use the word 'insane' or 'crazy' naturally",
  "Make your target tell you about their weirdest roommate/neighbor",
  "Get your target to mention their favorite way to relax",
  "Convince your target to tell you about their worst date",
  "Get your target to use the phrase 'I hate it when' about anything",
  "Make your target mention their favorite childhood cartoon",
  "Get your target to tell you about their most expensive purchase",
  "Convince your target to mention their spirit animal",
  "Get your target to use the word 'ridiculous' or 'absurd'",
  "Make your target tell you about their weirdest phobia",
  "Get your target to mention their favorite time of day",
  "Convince your target to tell you about their worst cooking disaster",
  "Get your target to use the phrase 'I love how' about anything",
  "Make your target mention their favorite social media platform",
  "Get your target to tell you about their most spontaneous decision"
];

// Generate a short 4-character session code
function generateSessionCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export interface TargetChangeResult {
  affectedPlayerIds: string[];
}

export class GameService {
  private gameState: GameState;
  private killConfirmations: Map<string, KillConfirmation> = new Map();
  public sessionCode: string;
  public location: SFLocation;

  constructor(sessionCode?: string, location?: SFLocation) {
    const resolvedLocation =
      location ||
      (sessionCode ? SF_LOCATION_MAP.get(sessionCode.toLowerCase()) : undefined) ||
      SF_LOCATION_MAP.get(DEFAULT_LOCATION_ID)!;

    this.location = resolvedLocation;
    this.sessionCode = sessionCode || resolvedLocation.id;
    this.gameState = {
      players: {},
      targetChain: [],
      availableQuests: ENVIRONMENTAL_QUESTS,
      gameStarted: false,
      gameOver: false,
      winnerId: undefined,
      gameId: `sf-secret-${this.sessionCode}`,
      createdAt: Date.now(),
      hostId: undefined,
      sessionCode: this.sessionCode,
      locationId: resolvedLocation.id,
      locationName: resolvedLocation.name,
      locationNeighborhood: resolvedLocation.neighborhood,
      locationCategory: resolvedLocation.category
    };
  }

  // Player Management
  addPlayer(name: string, avatar: string): { player: Player; affectedPlayerIds: string[] } {
    const trimmedName = name.trim();
    if (!trimmedName) {
      throw new Error('Name cannot be empty');
    }

    const playerId = uuidv4();
    const existingPlayers = Object.values(this.gameState.players);
    const isFirstPlayer = existingPlayers.length === 0;

    const player: Player = {
      id: playerId,
      name: trimmedName.slice(0, 24),
      avatar,
      kills: 0,
      questsCompleted: 0,
      roundsWon: 0,
      score: 0,
      isAlive: true,
      eliminatedReason: undefined,
      connected: true,
      disconnectedAt: undefined,
      sessionCode: this.sessionCode,
      locationId: this.location.id,
      locationName: this.location.name,
      currentQuest: undefined,
      currentKillMission: undefined,
      lastSeen: Date.now(),
      isHost: isFirstPlayer
    };

    this.gameState.players[playerId] = player;

    if (isFirstPlayer) {
      this.gameState.hostId = playerId;
    }

    const affectedPlayerIds: string[] = [playerId];

    // If game is already active (and not over), splice the late joiner into the circular chain
    // without disrupting other players' existing targets/missions.
    if (this.gameState.gameStarted && !this.gameState.gameOver) {
      const aliveChain = this.gameState.targetChain.filter(id => this.gameState.players[id]?.isAlive);
      if (aliveChain.length === 0) {
        this.gameState.targetChain = [playerId];
      } else if (aliveChain.length === 1) {
        const onlyId = aliveChain[0];
        const onlyPlayer = this.gameState.players[onlyId];
        this.gameState.targetChain = [onlyId, playerId];
        onlyPlayer.currentTarget = playerId;
        onlyPlayer.currentKillMission = this.getRandomKillMission();
        player.currentTarget = onlyId;
        player.currentKillMission = this.getRandomKillMission();
        affectedPlayerIds.push(onlyId);
      } else {
        // Splice between last player in chain and first player in chain
        const hunterId = aliveChain[aliveChain.length - 1];
        const nextTargetId = aliveChain[0];
        const hunter = this.gameState.players[hunterId];
        hunter.currentTarget = playerId;
        hunter.currentKillMission = this.getRandomKillMission();
        player.currentTarget = nextTargetId;
        player.currentKillMission = this.getRandomKillMission();
        this.gameState.targetChain = [...aliveChain, playerId];
        affectedPlayerIds.push(hunterId);
      }
    }

    console.log(`Player ${player.name} (${playerId}) joined session ${this.sessionCode}${isFirstPlayer ? ' as host' : ''}`);
    return { player, affectedPlayerIds };
  }

  private recomputeScore(player: Player): void {
    player.score = player.kills * 100 + player.questsCompleted * 50 + player.roundsWon * 150;
  }

  findDisconnectedPlayerByName(name: string): Player | undefined {
    const target = name.trim().toLowerCase();
    if (!target) return undefined;
    return Object.values(this.gameState.players).find(
      p => p.connected === false && p.name.toLowerCase() === target
    );
  }

  setPlayerConnected(playerId: string, connected: boolean): Player | undefined {
    const player = this.gameState.players[playerId];
    if (!player) return undefined;
    player.connected = connected;
    player.disconnectedAt = connected ? undefined : Date.now();
    player.lastSeen = Date.now();
    return player;
  }

  // Eliminate a player who stayed disconnected for > 2 minutes during an active game.
  // Keeps them on the scoreboard & assigns a quest if they later return.
  eliminateForDisconnect(playerId: string): {
    eliminated: boolean;
    affectedPlayerIds: string[];
    hunterId?: string;
    newTarget?: Player;
    gameOver?: boolean;
  } {
    const victim = this.gameState.players[playerId];
    if (!victim || !this.gameState.gameStarted || this.gameState.gameOver || !victim.isAlive) {
      return { eliminated: false, affectedPlayerIds: [] };
    }

    const affectedPlayerIds: string[] = [playerId];
    const victimOldTargetId = victim.currentTarget;

    // Clear any pending kill claim victim had made against their own target
    if (victimOldTargetId) {
      const victimsTarget = this.gameState.players[victimOldTargetId];
      if (victimsTarget?.pendingKillConfirmation?.killerId === playerId) {
        victimsTarget.pendingKillConfirmation = undefined;
        affectedPlayerIds.push(victimOldTargetId);
      }
      this.killConfirmations.delete(`${playerId}-${victimOldTargetId}`);
    }

    // Clear any pending kill claim against victim
    if (victim.pendingKillConfirmation) {
      this.killConfirmations.delete(`${victim.pendingKillConfirmation.killerId}-${playerId}`);
      victim.pendingKillConfirmation = undefined;
    }

    const hunter = Object.values(this.gameState.players).find(
      p => p.isAlive && p.id !== playerId && p.currentTarget === playerId
    );

    victim.isAlive = false;
    victim.eliminatedReason = 'offline';
    victim.currentTarget = undefined;
    victim.currentKillMission = undefined;
    victim.currentQuest = this.getRandomQuest();

    this.gameState.targetChain = this.gameState.targetChain.filter(id => id !== playerId);

    const alivePlayers = Object.values(this.gameState.players).filter(p => p.isAlive);
    let newTarget: Player | undefined;

    if (alivePlayers.length <= 1) {
      this.finishGame(alivePlayers[0]);
      if (alivePlayers[0]) {
        affectedPlayerIds.push(alivePlayers[0].id);
      }
    } else if (hunter && hunter.isAlive) {
      if (victimOldTargetId && victimOldTargetId !== hunter.id && this.gameState.players[victimOldTargetId]?.isAlive) {
        hunter.currentTarget = victimOldTargetId;
        hunter.currentKillMission = this.getRandomKillMission();
        newTarget = this.gameState.players[victimOldTargetId];
        affectedPlayerIds.push(hunter.id);
      } else {
        this.rebuildTargetChain();
        alivePlayers.forEach(p => affectedPlayerIds.push(p.id));
        newTarget = this.getCurrentTarget(hunter.id);
      }
    }

    console.log(`Offline timeout (>2m): ${victim.name} eliminated in ${this.sessionCode}`);
    return {
      eliminated: true,
      affectedPlayerIds: Array.from(new Set(affectedPlayerIds)),
      hunterId: hunter?.id,
      newTarget,
      gameOver: this.gameState.gameOver
    };
  }

  removePlayer(playerId: string): { removed: boolean; affectedPlayerIds: string[] } {
    const player = this.gameState.players[playerId];
    if (!player) return { removed: false, affectedPlayerIds: [] };

    const affectedPlayerIds: string[] = [];
    const wasHost = this.gameState.hostId === playerId;
    const oldTargetId = player.currentTarget;

    // Clear any pending confirmations referencing this player
    for (const other of Object.values(this.gameState.players)) {
      if (other.id === playerId) continue;
      if (other.pendingKillConfirmation?.killerId === playerId) {
        other.pendingKillConfirmation = undefined;
        affectedPlayerIds.push(other.id);
      }
      if (other.pendingQuestConfirmation?.questCompleterPlayerId === playerId) {
        other.pendingQuestConfirmation = undefined;
        affectedPlayerIds.push(other.id);
      }
    }

    // Remove kill confirmation entries involving this player
    for (const [key, conf] of this.killConfirmations.entries()) {
      if (conf.killerId === playerId || conf.victimId === playerId) {
        this.killConfirmations.delete(key);
      }
    }

    delete this.gameState.players[playerId];

    const remainingPlayers = Object.values(this.gameState.players);

    if (remainingPlayers.length === 0) {
      this.resetToLobby();
      console.log(`Player ${player.name} (${playerId}) left; session ${this.sessionCode} is now empty`);
      return { removed: true, affectedPlayerIds };
    }

    // Transfer host if the host left (prefer connected players)
    if (wasHost) {
      const nextHost = remainingPlayers.find(p => p.connected !== false) || remainingPlayers[0];
      this.gameState.hostId = nextHost.id;
      nextHost.isHost = true;
      affectedPlayerIds.push(nextHost.id);
      console.log(`Host transferred to ${nextHost.name} in session ${this.sessionCode}`);
    }

    // Splice player out of target chain if game is active
    if (this.gameState.gameStarted && !this.gameState.gameOver) {
      this.gameState.targetChain = this.gameState.targetChain.filter(id => id !== playerId);

      // Find whoever was hunting the departed player
      const hunter = remainingPlayers.find(p => p.isAlive && p.currentTarget === playerId);
      const alivePlayers = remainingPlayers.filter(p => p.isAlive);

      if (alivePlayers.length <= 1) {
        this.finishGame(alivePlayers[0]);
        if (alivePlayers[0]) {
          affectedPlayerIds.push(alivePlayers[0].id);
        }
      } else if (hunter && oldTargetId && oldTargetId !== hunter.id && this.gameState.players[oldTargetId]?.isAlive) {
        hunter.currentTarget = oldTargetId;
        hunter.currentKillMission = this.getRandomKillMission();
        affectedPlayerIds.push(hunter.id);
      } else if (hunter) {
        // Fallback: rebuild chain safely if chain became inconsistent
        this.rebuildTargetChain();
        alivePlayers.forEach(p => affectedPlayerIds.push(p.id));
      }
    }

    console.log(`Player ${player.name} (${playerId}) left session ${this.sessionCode}`);
    return { removed: true, affectedPlayerIds: Array.from(new Set(affectedPlayerIds)) };
  }

  getPlayer(playerId: string): Player | undefined {
    return this.gameState.players[playerId];
  }

  updatePlayerLastSeen(playerId: string): void {
    if (this.gameState.players[playerId]) {
      this.gameState.players[playerId].lastSeen = Date.now();
    }
  }

  // Target Management (Circular, randomized)
  private rebuildTargetChain(): void {
    const alivePlayers = shuffle(Object.values(this.gameState.players).filter(p => p.isAlive));
    this.gameState.targetChain = alivePlayers.map(p => p.id);

    alivePlayers.forEach((player, index) => {
      if (alivePlayers.length > 1) {
        const nextIndex = (index + 1) % alivePlayers.length;
        player.currentTarget = alivePlayers[nextIndex].id;
        player.currentKillMission = this.getRandomKillMission();
      } else {
        player.currentTarget = undefined;
        player.currentKillMission = undefined;
      }
    });

    console.log(`Target chain built for ${this.sessionCode}: ${this.gameState.targetChain.map(id => this.gameState.players[id]?.name).join(' -> ')}`);
  }

  private finishGame(winner?: Player): void {
    this.gameState.gameOver = true;
    this.gameState.winnerId = winner?.id;
    if (winner) {
      winner.roundsWon += 1;
      this.recomputeScore(winner);
      winner.currentTarget = undefined;
      winner.currentKillMission = undefined;
      winner.pendingKillConfirmation = undefined;
      console.log(`🏆 Game over in ${this.sessionCode}! Winner: ${winner.name}`);
    } else {
      console.log(`Game over in ${this.sessionCode} with no survivors.`);
    }
  }

  getCurrentTarget(playerId: string): Player | undefined {
    const player = this.gameState.players[playerId];
    if (!player || !player.isAlive || !player.currentTarget) return undefined;

    return this.gameState.players[player.currentTarget];
  }

  // Kill System
  declareKill(killerId: string, victimId: string): { success: boolean; message: string } {
    const killer = this.gameState.players[killerId];
    const victim = this.gameState.players[victimId];

    if (!this.gameState.gameStarted || this.gameState.gameOver) {
      return { success: false, message: 'Game is not currently active' };
    }

    if (!killer || !victim) {
      return { success: false, message: 'Player not found' };
    }

    if (!killer.isAlive) {
      return { success: false, message: 'Dead players cannot declare kills' };
    }

    if (!victim.isAlive) {
      return { success: false, message: 'Target is already eliminated' };
    }

    if (killer.currentTarget !== victimId) {
      return { success: false, message: 'You can only eliminate your assigned target' };
    }

    if (victim.pendingKillConfirmation?.killerId === killerId) {
      return { success: true, message: 'Kill already declared — waiting for target confirmation' };
    }

    victim.pendingKillConfirmation = {
      killerId,
      killerName: killer.name,
      timestamp: Date.now()
    };

    const confirmationId = `${killerId}-${victimId}`;
    this.killConfirmations.set(confirmationId, {
      killerId,
      victimId,
      timestamp: Date.now(),
      confirmed: false
    });

    console.log(`Kill declared in ${this.sessionCode}: ${killer.name} -> ${victim.name}`);
    return { success: true, message: 'Kill declared — waiting for target confirmation' };
  }

  denyKill(victimId: string, killerId?: string): { success: boolean; message: string; killerId?: string } {
    const victim = this.gameState.players[victimId];
    if (!victim) {
      return { success: false, message: 'Player not found' };
    }

    if (!victim.pendingKillConfirmation) {
      return { success: false, message: 'No pending elimination claim to deny' };
    }

    const actualKillerId = killerId || victim.pendingKillConfirmation.killerId;
    if (victim.pendingKillConfirmation.killerId !== actualKillerId) {
      return { success: false, message: 'No pending elimination claim from this player' };
    }

    victim.pendingKillConfirmation = undefined;
    this.killConfirmations.delete(`${actualKillerId}-${victimId}`);

    console.log(`Kill denied in ${this.sessionCode}: ${victim.name} rejected claim from ${actualKillerId}`);
    return { success: true, message: 'Elimination claim denied', killerId: actualKillerId };
  }

  confirmDeath(victimId: string, killerId?: string): {
    success: boolean;
    message: string;
    affectedPlayerIds: string[];
    newTarget?: Player;
    hunterId?: string;
    gameOver?: boolean;
  } {
    const victim = this.gameState.players[victimId];

    if (!victim) {
      return { success: false, message: 'Player not found', affectedPlayerIds: [] };
    }

    if (!victim.isAlive) {
      return { success: false, message: 'Player is already eliminated', affectedPlayerIds: [] };
    }

    const affectedPlayerIds: string[] = [victimId];

    // Capture victim's old target BEFORE mutating victim
    const victimOldTargetId = victim.currentTarget;

    // If victim had a pending kill declaration against their own target, clear it
    if (victimOldTargetId) {
      const victimsTarget = this.gameState.players[victimOldTargetId];
      if (victimsTarget?.pendingKillConfirmation?.killerId === victimId) {
        victimsTarget.pendingKillConfirmation = undefined;
        affectedPlayerIds.push(victimOldTargetId);
      }
      this.killConfirmations.delete(`${victimId}-${victimOldTargetId}`);
    }

    // Identify who was hunting the victim
    let hunter: Player | undefined;

    if (killerId) {
      const killer = this.gameState.players[killerId];
      const confirmationId = `${killerId}-${victimId}`;
      const confirmation = this.killConfirmations.get(confirmationId);

      if (!killer || !confirmation) {
        return { success: false, message: 'Invalid kill confirmation', affectedPlayerIds: [] };
      }

      if (!victim.pendingKillConfirmation || victim.pendingKillConfirmation.killerId !== killerId) {
        return { success: false, message: 'No pending kill confirmation from this killer', affectedPlayerIds: [] };
      }

      confirmation.confirmed = true;
      killer.kills += 1;
      this.recomputeScore(killer);
      hunter = killer;
    } else {
      // Self-elimination: find whoever was hunting this victim
      hunter = Object.values(this.gameState.players).find(
        p => p.isAlive && p.id !== victimId && p.currentTarget === victimId
      );
    }

    // Mark victim as eliminated and assign an environmental quest
    victim.isAlive = false;
    victim.eliminatedReason = killerId ? 'killed' : 'self';
    victim.currentTarget = undefined;
    victim.currentKillMission = undefined;
    victim.currentQuest = this.getRandomQuest();
    victim.pendingKillConfirmation = undefined;

    // Remove victim from circular chain
    this.gameState.targetChain = this.gameState.targetChain.filter(id => id !== victimId);

    const alivePlayers = Object.values(this.gameState.players).filter(p => p.isAlive);
    let newTarget: Player | undefined;

    if (alivePlayers.length <= 1) {
      this.finishGame(alivePlayers[0]);
      if (alivePlayers[0]) {
        affectedPlayerIds.push(alivePlayers[0].id);
      }
    } else if (hunter && hunter.isAlive) {
      if (victimOldTargetId && victimOldTargetId !== hunter.id && this.gameState.players[victimOldTargetId]?.isAlive) {
        hunter.currentTarget = victimOldTargetId;
        hunter.currentKillMission = this.getRandomKillMission();
        newTarget = this.gameState.players[victimOldTargetId];
        affectedPlayerIds.push(hunter.id);
      } else {
        // Fallback if chain was somehow broken
        this.rebuildTargetChain();
        alivePlayers.forEach(p => affectedPlayerIds.push(p.id));
        newTarget = this.getCurrentTarget(hunter.id);
      }
    }

    console.log(
      killerId
        ? `Kill confirmed in ${this.sessionCode}: ${hunter?.name} eliminated ${victim.name}`
        : `Self-elimination in ${this.sessionCode}: ${victim.name}`
    );

    return {
      success: true,
      message: killerId ? 'Elimination confirmed!' : 'Self-elimination confirmed',
      affectedPlayerIds: Array.from(new Set(affectedPlayerIds)),
      newTarget,
      hunterId: hunter?.id,
      gameOver: this.gameState.gameOver
    };
  }

  // Quest System - Request witness confirmation
  requestQuestConfirmation(playerId: string, witnessId: string): { success: boolean; message: string } {
    const player = this.gameState.players[playerId];
    const witness = this.gameState.players[witnessId];

    if (!player || !witness) {
      return { success: false, message: 'Player or witness not found' };
    }

    if (!player.currentQuest) {
      return { success: false, message: 'No active quest' };
    }

    if (playerId === witnessId) {
      return { success: false, message: 'You cannot witness your own quest completion' };
    }

    witness.pendingQuestConfirmation = {
      questCompleterPlayerId: playerId,
      questCompleterName: player.name,
      questDescription: player.currentQuest,
      timestamp: Date.now()
    };

    console.log(`Quest confirmation requested in ${this.sessionCode}: ${player.name} -> ${witness.name}`);
    return { success: true, message: `Sent quest confirmation request to ${witness.name}` };
  }

  // Confirm quest completion as a witness
  confirmQuestCompletion(witnessId: string, questCompleterPlayerId: string): { success: boolean; message: string; newQuest?: string } {
    const witness = this.gameState.players[witnessId];
    const questCompleter = this.gameState.players[questCompleterPlayerId];

    if (!witness || !questCompleter) {
      return { success: false, message: 'Player not found' };
    }

    if (!witness.pendingQuestConfirmation || witness.pendingQuestConfirmation.questCompleterPlayerId !== questCompleterPlayerId) {
      return { success: false, message: 'No pending quest confirmation for this player' };
    }

    questCompleter.questsCompleted += 1;
    this.recomputeScore(questCompleter);
    const newQuest = this.getRandomQuest(questCompleter.currentQuest);
    questCompleter.currentQuest = newQuest;
    witness.pendingQuestConfirmation = undefined;

    console.log(`Quest confirmed by ${witness.name} for ${questCompleter.name} in ${this.sessionCode}`);

    return {
      success: true,
      message: 'Quest confirmed by witness!',
      newQuest
    };
  }

  // Deny quest completion as a witness
  denyQuestCompletion(witnessId: string, questCompleterPlayerId: string): { success: boolean; message: string } {
    const witness = this.gameState.players[witnessId];

    if (!witness) {
      return { success: false, message: 'Witness not found' };
    }

    if (!witness.pendingQuestConfirmation || witness.pendingQuestConfirmation.questCompleterPlayerId !== questCompleterPlayerId) {
      return { success: false, message: 'No pending quest confirmation for this player' };
    }

    witness.pendingQuestConfirmation = undefined;

    console.log(`Quest denied by ${witness.name} for player ${questCompleterPlayerId}`);

    return {
      success: true,
      message: 'Quest completion denied'
    };
  }

  private getRandomQuest(exclude?: string): string {
    const pool = exclude && ENVIRONMENTAL_QUESTS.length > 1
      ? ENVIRONMENTAL_QUESTS.filter(q => this.formatQuestForLocation(q) !== exclude)
      : ENVIRONMENTAL_QUESTS;
    const raw = pool[Math.floor(Math.random() * pool.length)];
    return this.formatQuestForLocation(raw);
  }

  private formatQuestForLocation(quest: string): string {
    return quest
      .replace(/Golden Gate Park/g, this.location.name)
      .replace(/\bthe meadow\b/gi, this.location.name);
  }

  private getRandomKillMission(): string {
    return KILL_MISSIONS[Math.floor(Math.random() * KILL_MISSIONS.length)];
  }

  // Game State
  getGameState(): GameState {
    return { ...this.gameState };
  }

  getPublicGameState(): PublicGameState {
    const winner = this.gameState.winnerId ? this.gameState.players[this.gameState.winnerId] : undefined;
    const players = Object.values(this.gameState.players).sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.kills !== a.kills) return b.kills - a.kills;
      if (Number(b.isAlive) !== Number(a.isAlive)) return Number(b.isAlive) - Number(a.isAlive);
      return a.name.localeCompare(b.name);
    });
    return {
      gameId: this.gameState.gameId,
      sessionCode: this.gameState.sessionCode,
      locationId: this.gameState.locationId,
      locationName: this.gameState.locationName,
      locationNeighborhood: this.gameState.locationNeighborhood,
      locationCategory: this.gameState.locationCategory,
      gameStarted: this.gameState.gameStarted,
      gameOver: this.gameState.gameOver,
      winnerId: this.gameState.winnerId,
      winnerName: winner?.name,
      playerCount: players.length,
      aliveCount: players.filter(p => p.isAlive).length,
      hostId: this.gameState.hostId,
      players: players.map(p => ({
        id: p.id,
        name: p.name,
        avatar: p.avatar,
        isHost: p.isHost,
        isAlive: p.isAlive,
        eliminatedReason: p.eliminatedReason,
        connected: p.connected !== false,
        disconnectedAt: p.disconnectedAt,
        kills: p.kills,
        questsCompleted: p.questsCompleted,
        roundsWon: p.roundsWon,
        score: p.score
      }))
    };
  }

  // Evict all players from this lobby (used when 10-concurrent-game capacity is exceeded)
  clearAllPlayers(): string[] {
    const evictedIds = Object.keys(this.gameState.players);
    this.gameState.players = {};
    this.resetToLobby();
    return evictedIds;
  }

  startGame(): void {
    this.gameState.gameStarted = true;
    this.gameState.gameOver = false;
    this.gameState.winnerId = undefined;
    this.killConfirmations.clear();

    // Ensure all players start alive and clean (preserving scoreboard stats across rounds)
    for (const player of Object.values(this.gameState.players)) {
      player.isAlive = true;
      player.eliminatedReason = undefined;
      player.currentQuest = undefined;
      player.pendingKillConfirmation = undefined;
      player.pendingQuestConfirmation = undefined;
    }

    this.rebuildTargetChain();
    console.log(`Game started in ${this.sessionCode}!`);
  }

  canStartGame(playerId: string): boolean {
    const player = this.gameState.players[playerId];
    if (!player || !player.isHost) return false;
    if (this.gameState.gameStarted && !this.gameState.gameOver) return false;
    return Object.keys(this.gameState.players).length >= 2;
  }

  // Reset back to lobby while keeping players (for Play Again)
  resetGameForNewRound(requesterId: string): { success: boolean; message: string } {
    const player = this.gameState.players[requesterId];
    if (!player || !player.isHost) {
      return { success: false, message: 'Only the host can reset the game' };
    }

    this.gameState.gameStarted = false;
    this.gameState.gameOver = false;
    this.gameState.winnerId = undefined;
    this.gameState.targetChain = [];
    this.killConfirmations.clear();

    for (const p of Object.values(this.gameState.players)) {
      p.isAlive = true;
      p.eliminatedReason = undefined;
      p.currentTarget = undefined;
      p.currentKillMission = undefined;
      p.currentQuest = undefined;
      p.pendingKillConfirmation = undefined;
      p.pendingQuestConfirmation = undefined;
    }

    console.log(`Game reset to lobby in ${this.sessionCode} by ${player.name}`);
    return { success: true, message: 'Returned to lobby for a new round!' };
  }

  // Reset empty session to lobby phase
  private resetToLobby(): void {
    this.gameState.gameStarted = false;
    this.gameState.gameOver = false;
    this.gameState.winnerId = undefined;
    this.gameState.hostId = undefined;
    this.gameState.targetChain = [];
    this.killConfirmations.clear();
    console.log(`Session ${this.sessionCode} reset to empty lobby`);
  }
} 