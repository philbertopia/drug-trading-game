// ============================================
// Weapons and Armor — $BLACK Trading Game
// ============================================

export interface Weapon {
  id: string;
  name: string;
  emoji: string;
  attackBonus: number;
  price: number;
  tier: 'low' | 'mid' | 'high' | 'heavy';
  description: string;
  legal?: boolean; // true = regular market only
}

export interface Armor {
  id: string;
  name: string;
  emoji: string;
  defenseBonus: number;
  healthBonus: number;
  price: number;
  tier: 'low' | 'mid' | 'high' | 'heavy';
  description: string;
  legal?: boolean;
}

export const WEAPONS: Record<string, Weapon> = {
  unarmed: {
    id: 'unarmed',
    name: 'Unarmed',
    emoji: '✊',
    attackBonus: 0,
    price: 0,
    tier: 'low',
    description: 'Fists only.',
  },
  knife: {
    id: 'knife',
    name: 'Knife',
    emoji: '🔪',
    attackBonus: 3,
    price: 200,
    tier: 'low',
    description: 'Cheap and quick.',
    legal: true,
  },
  machete: {
    id: 'machete',
    name: 'Machete',
    emoji: '🔪',
    attackBonus: 5,
    price: 400,
    tier: 'low',
    description: 'Hardware store special.',
    legal: true,
  },
  bat: {
    id: 'bat',
    name: 'Baseball Bat',
    emoji: '🏏',
    attackBonus: 5,
    price: 500,
    tier: 'low',
    description: 'Classic street option.',
    legal: true,
  },
  brass_knuckles: {
    id: 'brass_knuckles',
    name: 'Brass Knuckles',
    emoji: '👊',
    attackBonus: 4,
    price: 350,
    tier: 'low',
    description: 'Hits harder than fists.',
    legal: true,
  },
  tools: {
    id: 'tools',
    name: 'Pipe Wrench',
    emoji: '🔧',
    attackBonus: 6,
    price: 280,
    tier: 'low',
    description: 'Tools. Nothing suspicious.',
    legal: true,
  },
  pistol: {
    id: 'pistol',
    name: 'Pistol',
    emoji: '🔫',
    attackBonus: 10,
    price: 2000,
    tier: 'mid',
    description: 'Standard sidearm.',
  },
  shotgun: {
    id: 'shotgun',
    name: 'Shotgun',
    emoji: '💥',
    attackBonus: 14,
    price: 4500,
    tier: 'mid',
    description: 'Devastating up close.',
  },
  smg: {
    id: 'smg',
    name: 'SMG',
    emoji: '🔫',
    attackBonus: 12,
    price: 3500,
    tier: 'mid',
    description: 'Spray and pray.',
  },
  ar: {
    id: 'ar',
    name: 'Assault Rifle',
    emoji: '🛡️',
    attackBonus: 18,
    price: 8000,
    tier: 'heavy',
    description: 'Serious firepower.',
  },
};

export const ARMOR: Record<string, Armor> = {
  none: {
    id: 'none',
    name: 'None',
    emoji: '👕',
    defenseBonus: 0,
    healthBonus: 0,
    price: 0,
    tier: 'low',
    description: 'Street clothes.',
  },
  hoodie: {
    id: 'hoodie',
    name: 'Thick Hoodie',
    emoji: '🧥',
    defenseBonus: 2,
    healthBonus: 5,
    price: 100,
    tier: 'low',
    description: 'Better than nothing.',
    legal: true,
  },
  ski_mask: {
    id: 'ski_mask',
    name: 'Ski Mask',
    emoji: '🎭',
    defenseBonus: 1,
    healthBonus: 0,
    price: 80,
    tier: 'low',
    description: 'Winter gear. Stays on.',
    legal: true,
  },
  vest: {
    id: 'vest',
    name: 'Kevlar Vest',
    emoji: '🦺',
    defenseBonus: 6,
    healthBonus: 15,
    price: 2500,
    tier: 'mid',
    description: 'Stops a few rounds.',
  },
  plate: {
    id: 'plate',
    name: 'Plate Carrier',
    emoji: '🛡️',
    defenseBonus: 10,
    healthBonus: 25,
    price: 6000,
    tier: 'heavy',
    description: 'Military grade.',
  },
};

export const WEAPON_LIST = Object.values(WEAPONS).filter(w => w.id !== 'unarmed');
export const ARMOR_LIST = Object.values(ARMOR).filter(a => a.id !== 'none');

/** Legal items — sold in The Store only */
export const LEGAL_WEAPON_LIST = WEAPON_LIST.filter(w => w.legal === true);
export const LEGAL_ARMOR_LIST = ARMOR_LIST.filter(a => a.legal === true);

/** Black market gear — illegal, only from street */
export const BLACK_MARKET_WEAPON_LIST = WEAPON_LIST.filter(w => w.legal !== true);
export const BLACK_MARKET_ARMOR_LIST = ARMOR_LIST.filter(a => a.legal !== true);

export function isLegalWeapon(id: string): boolean {
  return WEAPONS[id]?.legal === true;
}

export function isLegalArmor(id: string): boolean {
  return ARMOR[id]?.legal === true;
}
