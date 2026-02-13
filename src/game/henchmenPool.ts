// ============================================
// Henchmen recruit pools — $BLACK Drug Warz
// ============================================
// Per-zone: name pools, base stats, hire cost, daily upkeep.
// Tougher zones = stronger, costlier henchmen.

export interface RecruitTemplate {
  id: string;
  namePool: string[];       // Random pick for display name
  strength: number;
  defense: number;
  speed: number;
  health: number;
  carry: number;
  hireCost: number;
  upkeepCost: number;
  loyaltyStart: number;    // 0-100 initial loyalty
  imageUrl?: string;
}

export interface ZoneRecruitPool {
  zoneId: string;
  recruits: RecruitTemplate[];
}

const SUBURB_NAMES = ['Rookie', 'Local', 'Runner', 'Scout', 'Newbie', 'Kid', 'Wannabe', 'Hopeful'];
const MIDTOWN_NAMES = ['Slick', 'Smooth', 'Wheels', 'Ghost', 'Shadow', 'Fixer', 'Operator', 'Dealer'];
const BLOCKS_NAMES = ['Tank', 'Brick', 'Bruiser', 'Hawk', 'Smoke', 'Trigga', 'Grit', 'Bone'];
const DOCKS_NAMES = ['Veteran', 'Enforcer', 'Hammer', 'Razor', 'Ice', 'Stone', 'Cutter', 'Boss'];
const WARZONE_NAMES = ['Reaper', 'Widow', 'Phantom', 'Wraith', 'Viper', 'Fang', 'Blade', 'Zero'];

export const HENCHMEN_POOLS: Record<string, RecruitTemplate[]> = {
  suburbs: [
    { id: 'suburbs_1', namePool: SUBURB_NAMES, strength: 4, defense: 3, speed: 5, health: 40, carry: 15, hireCost: 300, upkeepCost: 25, loyaltyStart: 70, imageUrl: '/henchmen/henchman_1.png' },
    { id: 'suburbs_2', namePool: SUBURB_NAMES, strength: 3, defense: 5, speed: 4, health: 50, carry: 20, hireCost: 400, upkeepCost: 35, loyaltyStart: 65, imageUrl: '/henchmen/henchman_2.png' },
  ],
  midtown: [
    { id: 'midtown_1', namePool: MIDTOWN_NAMES, strength: 6, defense: 5, speed: 6, health: 55, carry: 25, hireCost: 800, upkeepCost: 60, loyaltyStart: 60, imageUrl: '/henchmen/henchman_3.png' },
    { id: 'midtown_2', namePool: MIDTOWN_NAMES, strength: 5, defense: 7, speed: 5, health: 65, carry: 30, hireCost: 1000, upkeepCost: 75, loyaltyStart: 55, imageUrl: '/henchmen/henchman_4.png' },
  ],
  the_blocks: [
    { id: 'blocks_1', namePool: BLOCKS_NAMES, strength: 9, defense: 6, speed: 7, health: 70, carry: 35, hireCost: 1500, upkeepCost: 100, loyaltyStart: 50, imageUrl: '/henchmen/henchman_5.png' },
    { id: 'blocks_2', namePool: BLOCKS_NAMES, strength: 8, defense: 9, speed: 6, health: 80, carry: 40, hireCost: 2000, upkeepCost: 120, loyaltyStart: 48, imageUrl: '/henchmen/henchman_6.png' },
  ],
  the_docks: [
    { id: 'docks_1', namePool: DOCKS_NAMES, strength: 11, defense: 8, speed: 8, health: 85, carry: 45, hireCost: 3500, upkeepCost: 180, loyaltyStart: 45, imageUrl: '/henchmen/henchman_7.png' },
    { id: 'docks_2', namePool: DOCKS_NAMES, strength: 10, defense: 11, speed: 7, health: 95, carry: 50, hireCost: 4500, upkeepCost: 220, loyaltyStart: 42, imageUrl: '/henchmen/henchman_8.png' },
  ],
  the_warzone: [
    { id: 'warzone_1', namePool: WARZONE_NAMES, strength: 14, defense: 10, speed: 9, health: 100, carry: 55, hireCost: 7000, upkeepCost: 350, loyaltyStart: 40, imageUrl: '/henchmen/henchman_9.png' },
    { id: 'warzone_2', namePool: WARZONE_NAMES, strength: 12, defense: 13, speed: 8, health: 110, carry: 60, hireCost: 9000, upkeepCost: 400, loyaltyStart: 38, imageUrl: '/henchmen/henchman_10.png' },
  ],
};

/**
 * Get recruit pool for a zone (copy so we can attach random names).
 */
export function getRecruitPool(zoneId: string): RecruitTemplate[] {
  return HENCHMEN_POOLS[zoneId] ?? [];
}

/**
 * Pick a random name from a template's name pool.
 */
export function pickRecruitName(template: RecruitTemplate): string {
  const names = template.namePool;
  return names[Math.floor(Math.random() * names.length)];
}
