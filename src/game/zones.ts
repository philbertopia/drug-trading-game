import { Zone } from './types';

// ============================================
// Zone Definitions — $BLACK Drug Warz
// ============================================
// Each zone has different:
// - Police presence (higher = more cop encounters)
// - Rob chance (chance AI dealer tries to rob you)
// - Price multiplier (affects base prices)
// - Price chaos (how volatile prices are)
// - Available products (harder zones have better products)
// - Unlock requirements

export const ZONES: Record<string, Zone> = {
  suburbs: {
    id: 'suburbs',
    name: 'The Suburbs',
    description: 'Quiet neighborhoods. Low risk, low reward. Cops everywhere but deals are small.',
    emoji: '🏘️',
    difficulty: 'easy',
    policePresence: 60,
    robChance: 5,
    priceMultiplier: 1.0,
    priceChaos: 0.2,
    availableProducts: ['weed', 'adderall', 'vicodin'],
    unlockReputation: 0,
    color: '#22c55e',
  },
  midtown: {
    id: 'midtown',
    name: 'Midtown',
    description: 'Business district. Moderate risk. White collar clients pay well.',
    emoji: '🏙️',
    difficulty: 'medium',
    policePresence: 40,
    robChance: 15,
    priceMultiplier: 1.3,
    priceChaos: 0.4,
    availableProducts: ['weed', 'adderall', 'vicodin', 'speed', 'meth', 'cocaine'],
    unlockReputation: 10,
    color: '#3b82f6',
  },
  the_blocks: {
    id: 'the_blocks',
    name: 'The Blocks',
    description: 'Hood territory. Good money but you better come correct.',
    emoji: '🏚️',
    difficulty: 'hard',
    policePresence: 25,
    robChance: 30,
    priceMultiplier: 1.6,
    priceChaos: 0.6,
    availableProducts: ['speed', 'meth', 'crack', 'cocaine', 'heroin'],
    unlockReputation: 25,
    color: '#f97316',
  },
  the_docks: {
    id: 'the_docks',
    name: 'The Docks',
    description: 'Import central. Bulk deals, big money, serious players.',
    emoji: '🚢',
    difficulty: 'extreme',
    policePresence: 15,
    robChance: 45,
    priceMultiplier: 2.0,
    priceChaos: 0.75,
    availableProducts: ['crack', 'cocaine', 'heroin', 'fentanyl'],
    unlockReputation: 50,
    color: '#a855f7',
  },
  the_warzone: {
    id: 'the_warzone',
    name: 'The Warzone',
    description: 'Lawless territory. No cops, no rules. Only the strong survive.',
    emoji: '💀',
    difficulty: 'nightmare',
    policePresence: 5,
    robChance: 60,
    priceMultiplier: 3.0,
    priceChaos: 0.9,
    availableProducts: ['cocaine', 'heroin', 'fentanyl'],
    unlockReputation: 75,
    color: '#ef4444',
  },
};

export const ZONE_LIST = Object.values(ZONES);
