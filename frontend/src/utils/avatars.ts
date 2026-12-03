// Rustin-themed monster avatar generator with expanded parts library
export interface RustinAvatar {
  id: string;
  name: string;
  svg: string;
}

const MONSTER_TYPES = [
  // Original types
  'dragon', 'ghost', 'robot', 'wizard', 'ninja', 'pirate', 'vampire', 'werewolf',
  'alien', 'zombie', 'knight', 'mage', 'demon', 'angel', 'cyborg', 'phoenix',
  
  // New expanded types
  'goblin', 'troll', 'orc', 'elf', 'dwarf', 'fairy', 'witch', 'warlock',
  'necromancer', 'paladin', 'barbarian', 'assassin', 'ranger', 'monk', 'bard',
  'jester', 'king', 'queen', 'prince', 'princess', 'samurai', 'shinobi',
  'viking', 'gladiator', 'spartan', 'crusader', 'templar', 'berserker',
  'shaman', 'druid', 'sorcerer', 'enchanter', 'illusionist', 'summoner',
  'beast', 'chimera', 'sphinx', 'minotaur', 'centaur', 'pegasus', 'unicorn',
  'kraken', 'leviathan', 'golem', 'elemental', 'spirit', 'wraith', 'banshee'
];

const COLORS = [
  // Warm colors
  '#FF6B6B', '#FF8E53', '#FF6B9D', '#C44569', '#F8B500', '#F39800', '#FF6600',
  '#FF3838', '#FF4757', '#FF6348', '#FF7675', '#FDCB6E', '#E17055', '#D63031',
  
  // Cool colors  
  '#4ECDC4', '#45B7D1', '#3742FA', '#2F3542', '#57606F', '#5352ED', '#3742FA',
  '#70A1FF', '#5352ED', '#40407A', '#706FD3', '#474787', '#40407A', '#2C2C54',
  
  // Nature colors
  '#96CEB4', '#82E0AA', '#58D68D', '#2ECC71', '#27AE60', '#16A085', '#0E6655',
  '#A8E6CF', '#7FCDCD', '#6AB04C', '#78E08F', '#6C5CE7', '#A29BFE', '#74B9FF',
  
  // Vibrant colors
  '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9', '#F8C471',
  '#FAD5A5', '#FFD93D', '#6BCF7F', '#4834D4', '#EB4D4B', '#EA2027', '#F79F1F',
  
  // Mystical colors
  '#9B59B6', '#8E44AD', '#663399', '#9932CC', '#BA55D3', '#DA70D6', '#EE82EE',
  '#DDA0DD', '#E6E6FA', '#B19CD9', '#C39BD3', '#AF7AC5', '#BB8FCE', '#D2B4DE'
];

const FACIAL_FEATURES = {
  eyeTypes: ['normal', 'sleepy', 'wide', 'squint', 'wink', 'closed', 'angry', 'happy'],
  noseTypes: ['normal', 'big', 'small', 'long', 'button', 'hooked', 'upturned'],
  mouthTypes: ['smile', 'frown', 'open', 'grin', 'smirk', 'pout', 'line', 'surprised'],
  earTypes: ['normal', 'pointed', 'long', 'small', 'big', 'droopy', 'perked']
};

const ACCESSORIES = {
  hats: ['crown', 'cap', 'helmet', 'bandana', 'beret', 'fedora', 'top-hat', 'wizard-hat'],
  glasses: ['round', 'square', 'cat-eye', 'aviator', 'monocle', 'sunglasses', 'steampunk'],
  jewelry: ['earrings', 'necklace', 'nose-ring', 'bracelet', 'crown', 'tiara'],
  facial: ['mustache', 'goatee', 'full-beard', 'soul-patch', 'sideburns', 'chin-strap']
};

const BODY_MODIFIERS = {
  scars: ['face-scar', 'eye-scar', 'chin-scar', 'forehead-scar'],
  markings: ['tribal', 'runes', 'dots', 'stripes', 'stars', 'hearts'],
  textures: ['scales', 'fur', 'feathers', 'stone', 'metal', 'wood', 'crystal']
};

export const generateRustinAvatar = (playerId: string): RustinAvatar => {
  // Use player ID to ensure consistent avatar for same player
  const hash = simpleHash(playerId);
  const monsterType = MONSTER_TYPES[hash % MONSTER_TYPES.length];
  const primaryColor = COLORS[hash % COLORS.length];
  const secondaryColor = COLORS[(hash + 3) % COLORS.length];
  const tertiaryColor = COLORS[(hash + 7) % COLORS.length];
  
  // Generate facial features
  const eyeType = FACIAL_FEATURES.eyeTypes[(hash + 1) % FACIAL_FEATURES.eyeTypes.length];
  const noseType = FACIAL_FEATURES.noseTypes[(hash + 2) % FACIAL_FEATURES.noseTypes.length];
  const mouthType = FACIAL_FEATURES.mouthTypes[(hash + 4) % FACIAL_FEATURES.mouthTypes.length];
  const earType = FACIAL_FEATURES.earTypes[(hash + 5) % FACIAL_FEATURES.earTypes.length];
  
  // Generate accessories (chance-based)
  const hasHat = (hash + 6) % 4 === 0; // 25% chance
  const hasSpecialGlasses = (hash + 8) % 3 === 0; // 33% chance  
  const hasJewelry = (hash + 9) % 5 === 0; // 20% chance
  const hasFacialHair = (hash + 10) % 3 !== 0; // 66% chance
  const hasMarkings = (hash + 11) % 4 === 0; // 25% chance
  const hasTexture = (hash + 12) % 6 === 0; // 17% chance
  
  const hat = hasHat ? ACCESSORIES.hats[(hash + 13) % ACCESSORIES.hats.length] : null;
  const glassesStyle = hasSpecialGlasses ? ACCESSORIES.glasses[(hash + 14) % ACCESSORIES.glasses.length] : 'normal';
  const jewelry = hasJewelry ? ACCESSORIES.jewelry[(hash + 15) % ACCESSORIES.jewelry.length] : null;
  const facialHair = hasFacialHair ? ACCESSORIES.facial[(hash + 16) % ACCESSORIES.facial.length] : null;
  const markings = hasMarkings ? BODY_MODIFIERS.markings[(hash + 17) % BODY_MODIFIERS.markings.length] : null;
  const texture = hasTexture ? BODY_MODIFIERS.textures[(hash + 18) % BODY_MODIFIERS.textures.length] : null;
  
  const svg = createRustinMonsterSVG({
    monsterType, primaryColor, secondaryColor, tertiaryColor, hash,
    eyeType, noseType, mouthType, earType,
    hat, glassesStyle, jewelry, facialHair, markings, texture
  });
  
  return {
    id: `rustin-${monsterType}-${hash}`,
    name: `${monsterType.charAt(0).toUpperCase() + monsterType.slice(1)} Rustin`,
    svg
  };
};

const simpleHash = (str: string): number => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash);
};

const createRustinMonsterSVG = (params: {
  monsterType: string;
  primaryColor: string;
  secondaryColor: string;
  tertiaryColor: string;
  hash: number;
  eyeType: string;
  noseType: string;
  mouthType: string;
  earType: string;
  hat: string | null;
  glassesStyle: string;
  jewelry: string | null;
  facialHair: string | null;
  markings: string | null;
  texture: string | null;
}): string => {
  const hasGlasses = params.glassesStyle !== 'normal';
  const hasBeard = params.hash % 3 !== 0; // 2/3 chance of beard
  const jawlineStrong = params.hash % 2 === 0; // 1/2 chance of strong jawline
  
  // Base face shape (Persian features)
  const faceShape = jawlineStrong 
    ? "M50 20 Q70 25 80 45 Q75 70 50 75 Q25 70 20 45 Q30 25 50 20 Z"
    : "M50 20 Q65 25 75 45 Q70 65 50 70 Q30 65 25 45 Q35 25 50 20 Z";
  
  // Monster-specific features
  const monsterFeatures = getMonsterFeatures(params.monsterType, params.primaryColor, params.secondaryColor);
  
  return `
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <!-- Background circle -->
      <circle cx="50" cy="50" r="48" fill="${params.secondaryColor}" opacity="0.2"/>
      
      <!-- Face -->
      <path d="${faceShape}" fill="${params.primaryColor}" stroke="#333" stroke-width="1"/>
      
      <!-- Monster features -->
      ${monsterFeatures}
      
      <!-- Eyes -->
      <circle cx="40" cy="40" r="4" fill="white"/>
      <circle cx="60" cy="40" r="4" fill="white"/>
      <circle cx="40" cy="40" r="2" fill="#333"/>
      <circle cx="60" cy="40" r="2" fill="#333"/>
      
      <!-- Glasses -->
      ${hasGlasses ? `
        <circle cx="40" cy="40" r="8" fill="none" stroke="#333" stroke-width="2"/>
        <circle cx="60" cy="40" r="8" fill="none" stroke="#333" stroke-width="2"/>
        <line x1="48" y1="40" x2="52" y2="40" stroke="#333" stroke-width="2"/>
        <line x1="32" y1="38" x2="28" y2="36" stroke="#333" stroke-width="2"/>
        <line x1="68" y1="38" x2="72" y2="36" stroke="#333" stroke-width="2"/>
      ` : ''}
      
      <!-- Nose -->
      <path d="M50 45 Q52 48 50 50 Q48 48 50 45" fill="#333" opacity="0.3"/>
      
      <!-- Mouth -->
      <path d="M45 55 Q50 60 55 55" fill="none" stroke="#333" stroke-width="2" stroke-linecap="round"/>
      
      <!-- Beard -->
      ${hasBeard ? `
        <path d="M35 60 Q50 70 65 60 Q60 75 50 78 Q40 75 35 60" fill="#8B4513" opacity="0.8"/>
      ` : ''}
      
      <!-- Hat -->
      ${params.hat ? `
        <path d="M50 20 Q45 5 35 10 Q50 15 50 20" fill="${params.primaryColor}" stroke="#333" stroke-width="1"/>
      ` : ''}
      
      <!-- Jewelry -->
      ${params.jewelry ? `
        <circle cx="50" cy="50" r="2" fill="${params.jewelry}"/>
      ` : ''}
      
      <!-- Facial Hair -->
      ${params.facialHair ? `
        <path d="M35 60 Q50 70 65 60 Q60 75 50 78 Q40 75 35 60" fill="${params.facialHair}" opacity="0.8"/>
      ` : ''}
      
      <!-- Markings -->
      ${params.markings ? `
        <path d="M30 25 L25 20 L35 22 Z" fill="${params.markings}" opacity="0.8"/>
        <path d="M70 25 L75 20 L65 22 Z" fill="${params.markings}" opacity="0.8"/>
      ` : ''}
      
      <!-- Texture -->
      ${params.texture ? `
        <circle cx="30" cy="35" r="2" fill="${params.texture}" opacity="0.6"/>
        <circle cx="70" cy="35" r="2" fill="${params.texture}" opacity="0.6"/>
        <circle cx="25" cy="50" r="2" fill="${params.texture}" opacity="0.6"/>
        <circle cx="75" cy="50" r="2" fill="${params.texture}" opacity="0.6"/>
      ` : ''}
    </svg>
  `;
};

const getMonsterFeatures = (type: string, primaryColor: string, secondaryColor: string): string => {
  switch (type) {
    case 'dragon':
      return `
        <!-- Dragon horns -->
        <path d="M35 25 Q30 15 25 20 Q32 22 35 25" fill="${secondaryColor}"/>
        <path d="M65 25 Q70 15 75 20 Q68 22 65 25" fill="${secondaryColor}"/>
        <!-- Dragon scales -->
        <circle cx="30" cy="35" r="2" fill="${secondaryColor}" opacity="0.6"/>
        <circle cx="70" cy="35" r="2" fill="${secondaryColor}" opacity="0.6"/>
        <circle cx="25" cy="50" r="2" fill="${secondaryColor}" opacity="0.6"/>
        <circle cx="75" cy="50" r="2" fill="${secondaryColor}" opacity="0.6"/>
      `;
    case 'robot':
      return `
        <!-- Robot antenna -->
        <line x1="50" y1="20" x2="50" y2="10" stroke="#333" stroke-width="2"/>
        <circle cx="50" cy="10" r="3" fill="${secondaryColor}"/>
        <!-- Robot panels -->
        <rect x="25" y="30" width="8" height="4" fill="${secondaryColor}" opacity="0.7"/>
        <rect x="67" y="30" width="8" height="4" fill="${secondaryColor}" opacity="0.7"/>
      `;
    case 'ghost':
      return `
        <!-- Ghost wispy edges -->
        <path d="M20 45 Q15 40 18 35 Q22 38 25 35 Q28 38 30 35" fill="${primaryColor}" opacity="0.8"/>
        <path d="M80 45 Q85 40 82 35 Q78 38 75 35 Q72 38 70 35" fill="${primaryColor}" opacity="0.8"/>
      `;
    case 'wizard':
      return `
        <!-- Wizard hat -->
        <path d="M50 20 Q45 5 35 10 Q50 15 50 20" fill="${secondaryColor}"/>
        <circle cx="38" cy="12" r="2" fill="#FFD700"/>
        <!-- Magic sparkles -->
        <circle cx="25" cy="30" r="1" fill="#FFD700"/>
        <circle cx="75" cy="35" r="1" fill="#FFD700"/>
      `;
    case 'vampire':
      return `
        <!-- Vampire fangs -->
        <path d="M45 58 L43 62 L47 62 Z" fill="white"/>
        <path d="M55 58 L53 62 L57 62 Z" fill="white"/>
        <!-- Vampire cape collar -->
        <path d="M20 70 Q35 65 50 70 Q65 65 80 70" fill="#8B0000"/>
      `;
    case 'alien':
      return `
        <!-- Alien antennae -->
        <line x1="40" y1="25" x2="35" y2="15" stroke="#333" stroke-width="1"/>
        <line x1="60" y1="25" x2="65" y2="15" stroke="#333" stroke-width="1"/>
        <circle cx="35" cy="15" r="2" fill="${secondaryColor}"/>
        <circle cx="65" cy="15" r="2" fill="${secondaryColor}"/>
      `;
    case 'ninja':
      return `
        <!-- Ninja mask -->
        <path d="M25 35 Q50 30 75 35 Q75 55 50 50 Q25 55 25 35" fill="#2C3E50"/>
        <!-- Ninja star -->
        <path d="M20 20 L22 22 L20 24 L18 22 Z" fill="#95A5A6"/>
      `;
    case 'pirate':
      return `
        <!-- Pirate eye patch -->
        <circle cx="40" cy="40" r="6" fill="#2C3E50"/>
        <line x1="32" y1="38" x2="28" y2="36" stroke="#2C3E50" stroke-width="2"/>
        <!-- Pirate hat -->
        <path d="M30 25 Q50 15 70 25 Q65 20 50 22 Q35 20 30 25" fill="#2C3E50"/>
      `;
    case 'elf':
      return `
        <!-- Elf ears -->
        <path d="M15 40 Q10 35 15 30 Q20 35 15 40" fill="${primaryColor}"/>
        <path d="M85 40 Q90 35 85 30 Q80 35 85 40" fill="${primaryColor}"/>
        <!-- Nature crown -->
        <path d="M40 25 L45 20 L50 22 L55 20 L60 25" stroke="#228B22" stroke-width="2" fill="none"/>
      `;
    case 'dwarf':
      return `
        <!-- Dwarf beard -->
        <path d="M30 55 Q50 75 70 55 Q65 80 50 82 Q35 80 30 55" fill="#8B4513"/>
        <!-- Mining helmet -->
        <path d="M35 25 Q50 15 65 25 Q60 20 50 22 Q40 20 35 25" fill="#FFD700"/>
        <circle cx="50" cy="22" r="2" fill="#FFFF00"/>
      `;
    case 'fairy':
      return `
        <!-- Fairy wings -->
        <path d="M20 45 Q15 35 25 40 Q30 35 25 45" fill="${secondaryColor}" opacity="0.7"/>
        <path d="M80 45 Q85 35 75 40 Q70 35 75 45" fill="${secondaryColor}" opacity="0.7"/>
        <!-- Sparkles -->
        <circle cx="25" cy="30" r="1" fill="#FFD700"/>
        <circle cx="75" cy="30" r="1" fill="#FFD700"/>
        <circle cx="30" cy="50" r="1" fill="#FFD700"/>
        <circle cx="70" cy="50" r="1" fill="#FFD700"/>
      `;
    case 'orc':
      return `
        <!-- Orc tusks -->
        <path d="M45 58 L42 65 L48 62 Z" fill="white"/>
        <path d="M55 58 L52 62 L58 65 Z" fill="white"/>
        <!-- War paint -->
        <path d="M30 35 L35 30 L40 35" stroke="#8B0000" stroke-width="2" fill="none"/>
        <path d="M60 35 L65 30 L70 35" stroke="#8B0000" stroke-width="2" fill="none"/>
      `;
    case 'troll':
      return `
        <!-- Troll hair -->
        <path d="M30 25 Q35 15 40 25 Q45 15 50 25 Q55 15 60 25 Q65 15 70 25" stroke="${secondaryColor}" stroke-width="3" fill="none"/>
        <!-- Stone skin texture -->
        <circle cx="25" cy="40" r="2" fill="#808080" opacity="0.5"/>
        <circle cx="75" cy="40" r="2" fill="#808080" opacity="0.5"/>
      `;
    case 'knight':
      return `
        <!-- Knight helmet -->
        <path d="M30 25 Q50 10 70 25 Q65 15 50 17 Q35 15 30 25" fill="#C0C0C0"/>
        <!-- Visor -->
        <rect x="35" y="35" width="30" height="5" fill="#2C3E50"/>
        <!-- Plume -->
        <path d="M50 17 Q48 5 52 10 Q54 5 50 17" fill="#FF0000"/>
      `;
    case 'samurai':
      return `
        <!-- Samurai topknot -->
        <circle cx="50" cy="20" r="3" fill="#2C3E50"/>
        <line x1="50" y1="17" x2="50" y2="10" stroke="#2C3E50" stroke-width="2"/>
        <!-- Face mask -->
        <path d="M35 50 Q50 55 65 50 Q60 60 50 58 Q40 60 35 50" fill="#8B0000"/>
      `;
    case 'viking':
      return `
        <!-- Viking horns -->
        <path d="M35 25 Q30 10 25 15 Q32 20 35 25" fill="#FFFF88"/>
        <path d="M65 25 Q70 10 75 15 Q68 20 65 25" fill="#FFFF88"/>
        <!-- Viking beard braids -->
        <path d="M40 65 Q45 75 40 80" stroke="#8B4513" stroke-width="3" fill="none"/>
        <path d="M60 65 Q55 75 60 80" stroke="#8B4513" stroke-width="3" fill="none"/>
      `;
    case 'witch':
      return `
        <!-- Witch hat -->
        <path d="M50 20 Q45 0 40 5 Q48 10 50 20" fill="#2C3E50"/>
        <ellipse cx="43" cy="8" rx="3" ry="1" fill="#2C3E50"/>
        <!-- Warts -->
        <circle cx="35" cy="45" r="1" fill="#8B4513"/>
        <circle cx="65" cy="50" r="1" fill="#8B4513"/>
      `;
    case 'necromancer':
      return `
        <!-- Dark hood -->
        <path d="M25 25 Q50 10 75 25 Q70 30 50 28 Q30 30 25 25" fill="#1A1A1A"/>
        <!-- Glowing eyes -->
        <circle cx="40" cy="40" r="4" fill="#00FF00"/>
        <circle cx="60" cy="40" r="4" fill="#00FF00"/>
        <!-- Dark markings -->
        <path d="M35 50 L40 55 L35 60" stroke="#8B0000" stroke-width="2" fill="none"/>
        <path d="M65 50 L60 55 L65 60" stroke="#8B0000" stroke-width="2" fill="none"/>
      `;
    case 'phoenix':
      return `
        <!-- Fire plume -->
        <path d="M40 25 Q35 10 30 15 Q38 18 40 25" fill="#FF4500"/>
        <path d="M50 25 Q45 5 40 10 Q48 15 50 25" fill="#FF6600"/>
        <path d="M60 25 Q65 10 70 15 Q62 18 60 25" fill="#FF4500"/>
        <!-- Fire aura -->
        <circle cx="50" cy="50" r="25" fill="#FFD700" opacity="0.2"/>
      `;
    case 'golem':
      return `
        <!-- Stone joints -->
        <rect x="20" y="35" width="15" height="3" fill="#696969"/>
        <rect x="65" y="35" width="15" height="3" fill="#696969"/>
        <!-- Runes -->
        <path d="M30 50 L35 45 L40 50" stroke="#4169E1" stroke-width="2" fill="none"/>
        <path d="M60 50 L65 45 L70 50" stroke="#4169E1" stroke-width="2" fill="none"/>
      `;
    case 'elemental':
      return `
        <!-- Elemental energy -->
        <circle cx="40" cy="40" r="8" fill="${secondaryColor}" opacity="0.5"/>
        <circle cx="60" cy="40" r="8" fill="${secondaryColor}" opacity="0.5"/>
        <!-- Energy tendrils -->
        <path d="M25 45 Q20 40 25 35 Q30 40 25 45" fill="${secondaryColor}" opacity="0.6"/>
        <path d="M75 45 Q80 40 75 35 Q70 40 75 45" fill="${secondaryColor}" opacity="0.6"/>
      `;
    default:
      return `
        <!-- Default monster spikes -->
        <path d="M30 25 L25 20 L35 22 Z" fill="${secondaryColor}"/>
        <path d="M70 25 L75 20 L65 22 Z" fill="${secondaryColor}"/>
      `;
  }
};

// Pre-generate a set of avatars for quick selection
export const RUSTIN_AVATARS: RustinAvatar[] = MONSTER_TYPES.map((type, index) => 
  generateRustinAvatar(`preset-${type}-${index}`)
);

export const getRandomRustinAvatar = (): RustinAvatar => {
  return RUSTIN_AVATARS[Math.floor(Math.random() * RUSTIN_AVATARS.length)];
};

// Avatar evolution system - upgrades based on achievements
export interface AvatarEvolution {
  level: number;
  title: string;
  enhancements: string[];
}

export const getAvatarEvolution = (kills: number, questsCompleted: number): AvatarEvolution => {
  const totalAchievements = kills + questsCompleted;
  
  if (totalAchievements >= 10) {
    return {
      level: 5,
      title: 'Legendary',
      enhancements: ['crown', 'aura', 'flames', 'sparkles', 'size-boost']
    };
  } else if (totalAchievements >= 7) {
    return {
      level: 4,
      title: 'Epic',
      enhancements: ['crown', 'aura', 'flames', 'sparkles']
    };
  } else if (totalAchievements >= 5) {
    return {
      level: 3,
      title: 'Elite',
      enhancements: ['crown', 'aura', 'flames']
    };
  } else if (totalAchievements >= 3) {
    return {
      level: 2,
      title: 'Veteran',
      enhancements: ['crown', 'aura']
    };
  } else if (totalAchievements >= 1) {
    return {
      level: 1,
      title: 'Novice',
      enhancements: ['crown']
    };
  } else {
    return {
      level: 0,
      title: 'Rookie',
      enhancements: []
    };
  }
};

export const generateEvolutionSVG = (baseAvatar: string, evolution: AvatarEvolution): string => {
  // Extract the base SVG content
  const svgMatch = baseAvatar.match(/<svg[^>]*>([\s\S]*)<\/svg>/);
  if (!svgMatch) return baseAvatar;
  
  const baseContent = svgMatch[1];
  const sizeMultiplier = evolution.enhancements.includes('size-boost') ? 1.1 : 1;
  
  // Generate evolution enhancements
  const enhancements = evolution.enhancements.map(enhancement => {
    switch (enhancement) {
      case 'crown':
        return `
          <!-- Achievement Crown -->
          <path d="M35 15 L40 10 L45 12 L50 8 L55 12 L60 10 L65 15 Q60 18 50 20 Q40 18 35 15" 
                fill="#FFD700" stroke="#FFA500" stroke-width="1"/>
          <circle cx="45" cy="12" r="1" fill="#FF0000"/>
          <circle cx="55" cy="12" r="1" fill="#FF0000"/>
          <circle cx="50" cy="8" r="1.5" fill="#FF0000"/>
        `;
      case 'aura':
        return `
          <!-- Power Aura -->
          <circle cx="50" cy="50" r="45" fill="none" stroke="#FFD700" stroke-width="2" opacity="0.6" 
                  stroke-dasharray="5,5">
            <animateTransform attributeName="transform" attributeType="XML" type="rotate" 
                              from="0 50 50" to="360 50 50" dur="8s" repeatCount="indefinite"/>
          </circle>
        `;
      case 'flames':
        return `
          <!-- Victory Flames -->
          <g opacity="0.8">
            <path d="M25 30 Q20 20 25 25 Q30 15 35 25 Q40 10 45 25" 
                  fill="#FF4500" opacity="0.7">
              <animateTransform attributeName="transform" attributeType="XML" type="scale" 
                                values="1;1.2;1" dur="2s" repeatCount="indefinite"/>
            </path>
            <path d="M55 25 Q60 10 65 25 Q70 15 75 25 Q80 20 75 30" 
                  fill="#FF6600" opacity="0.7">
              <animateTransform attributeName="transform" attributeType="XML" type="scale" 
                                values="1;1.1;1" dur="2.5s" repeatCount="indefinite"/>
            </path>
          </g>
        `;
      case 'sparkles':
        return `
          <!-- Achievement Sparkles -->
          <g opacity="0.9">
            <circle cx="20" cy="25" r="1" fill="#FFD700">
              <animate attributeName="opacity" values="0;1;0" dur="1.5s" repeatCount="indefinite"/>
            </circle>
            <circle cx="80" cy="30" r="1" fill="#FFD700">
              <animate attributeName="opacity" values="0;1;0" dur="2s" repeatCount="indefinite"/>
            </circle>
            <circle cx="25" cy="70" r="1" fill="#FFD700">
              <animate attributeName="opacity" values="0;1;0" dur="1.8s" repeatCount="indefinite"/>
            </circle>
            <circle cx="75" cy="75" r="1" fill="#FFD700">
              <animate attributeName="opacity" values="0;1;0" dur="2.2s" repeatCount="indefinite"/>
            </circle>
            <path d="M15 50 L17 52 L15 54 L13 52 Z" fill="#FFFFFF">
              <animate attributeName="opacity" values="0;1;0" dur="1.3s" repeatCount="indefinite"/>
            </path>
            <path d="M85 40 L87 42 L85 44 L83 42 Z" fill="#FFFFFF">
              <animate attributeName="opacity" values="0;1;0" dur="1.7s" repeatCount="indefinite"/>
            </path>
          </g>
        `;
      default:
        return '';
    }
  }).join('');
  
  // Reconstruct the SVG with enhancements
  return `
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" 
         style="transform: scale(${sizeMultiplier})">
      ${baseContent}
      ${enhancements}
      
      <!-- Evolution Level Badge -->
      ${evolution.level > 0 ? `
        <g transform="translate(75, 15)">
          <circle cx="0" cy="0" r="8" fill="#2C3E50" stroke="#FFD700" stroke-width="2"/>
          <text x="0" y="3" text-anchor="middle" fill="#FFD700" font-size="8" font-weight="bold">
            ${evolution.level}
          </text>
        </g>
      ` : ''}
    </svg>
  `;
};

// Enhanced avatar generation with evolution
export const generateEvolvedRustinAvatar = (playerId: string, kills: number = 0, questsCompleted: number = 0): RustinAvatar => {
  const baseAvatar = generateRustinAvatar(playerId);
  const evolution = getAvatarEvolution(kills, questsCompleted);
  const evolvedSvg = generateEvolutionSVG(baseAvatar.svg, evolution);
  
  return {
    ...baseAvatar,
    name: `${evolution.title} ${baseAvatar.name}`,
    svg: evolvedSvg
  };
}; 