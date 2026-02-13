import { PRODUCTS } from './products';
import { ZONES } from './zones';
import { BLACK_MARKET_WEAPON_LIST, BLACK_MARKET_ARMOR_LIST, WEAPONS, ARMOR } from './items';
import {
  DealListing,
  GameMessage,
  GameState,
  InventoryItem,
  MeetChoice,
  MeetOutcome,
  RandomEvent,
} from './types';

// ============================================
// Game Engine — $BLACK Drug Warz
// ============================================

// Utility: random number between min and max
function rand(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Utility: random float
function randFloat(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

// Utility: percentage chance check
function chance(percent: number): boolean {
  return Math.random() * 100 < percent;
}

// Unique ID generator
let idCounter = 0;
function uid(): string {
  return `${Date.now()}-${++idCounter}`;
}

// ============================================
// Price Engine
// ============================================

/**
 * Generate a price for a product in a specific zone.
 * Factors: base price, zone multiplier, zone chaos, product volatility, random events
 */
export function generatePrice(productId: string, zoneId: string): number {
  const product = PRODUCTS[productId];
  const zone = ZONES[zoneId];
  if (!product || !zone) return 0;

  // Base price with zone multiplier
  const base = product.basePrice * zone.priceMultiplier;

  // Volatility swing: random deviation based on product volatility and zone chaos
  const maxSwing = base * product.volatility * zone.priceChaos;
  const swing = randFloat(-maxSwing, maxSwing);

  // Calculate final price
  let price = Math.round(base + swing);

  // Clamp to product min/max
  price = Math.max(product.minPrice, Math.min(product.maxPrice, price));

  return price;
}

/**
 * Generate all prices for a zone — returns a map of productId -> price
 */
export function generateZonePrices(zoneId: string): Record<string, number> {
  const zone = ZONES[zoneId];
  if (!zone) return {};

  const prices: Record<string, number> = {};
  for (const productId of zone.availableProducts) {
    prices[productId] = generatePrice(productId, zoneId);
  }
  return prices;
}

// ============================================
// Deal Generation
// ============================================

const DEALER_NAMES = [
  'Slim', 'Big Mike', 'Ghost', 'Lil D', 'Snake Eyes', 'Razor',
  'Shadow', 'Ice', 'Blaze', 'Viper', 'Bones', 'Trigger',
  'Smoke', 'Reaper', 'Ace', 'Bullet', 'Spider', 'Chains',
  'Knuckles', 'Diesel', 'Hawk', 'Slash', 'Venom', 'Crow',
];

/**
 * Generate deal listings for a zone.
 * Some dealers are trustworthy, some are shady, some are undercover cops.
 */
export function generateDeals(zoneId: string, playerHeat: number): DealListing[] {
  const zone = ZONES[zoneId];
  if (!zone) return [];

  const deals: DealListing[] = [];
  const numDeals = rand(3, 6);
  const usedNames = new Set<string>();

  for (let i = 0; i < numDeals; i++) {
    // Pick a random product available in this zone
    const productId = zone.availableProducts[rand(0, zone.availableProducts.length - 1)];
    const product = PRODUCTS[productId];
    
    // Generate price with some variance
    const basePrice = generatePrice(productId, zoneId);
    const isBuying = chance(50); // Is the dealer buying or selling?
    
    // Dealers selling offer slightly above market, dealers buying offer slightly below
    const priceAdjust = isBuying ? randFloat(0.85, 0.95) : randFloat(1.05, 1.2);
    const pricePerUnit = Math.round(basePrice * priceAdjust);
    
    // Quantity
    const quantity = rand(5, 50);
    
    // Dealer name
    let dealerName: string;
    do {
      dealerName = DEALER_NAMES[rand(0, DEALER_NAMES.length - 1)];
    } while (usedNames.has(dealerName));
    usedNames.add(dealerName);

    // Determine dealer type
    let dealerType: DealListing['dealerType'] = 'normal';
    let isPolice = false;
    let suspicionLevel = 0;

    // Undercover cop chance based on zone police presence + player heat
    const copChance = (zone.policePresence * 0.3) + (playerHeat * 0.2);
    if (chance(copChance)) {
      isPolice = true;
      dealerType = 'undercover_cop';
      suspicionLevel = rand(10, 60); // Some stings are more obvious than others
    } else if (chance(zone.robChance)) {
      dealerType = 'shady';
      suspicionLevel = rand(20, 70);
    } else if (chance(30)) {
      dealerType = 'trustworthy';
      suspicionLevel = 0;
    }

    deals.push({
      id: uid(),
      dealerName,
      dealerType,
      dealKind: 'product',
      productId,
      quantity,
      pricePerUnit,
      totalPrice: pricePerUnit * quantity,
      side: isBuying ? 'buying' : 'selling',
      zone: zoneId,
      isPolice,
      suspicionLevel,
    });
  }

  // Gear deals: 0–2 per zone (weapons/armor from black market)
  const numGearDeals = rand(0, 2);
  for (let i = 0; i < numGearDeals; i++) {
    let dealerName: string;
    do {
      dealerName = DEALER_NAMES[rand(0, DEALER_NAMES.length - 1)];
    } while (usedNames.has(dealerName));
    usedNames.add(dealerName);

    let dealerType: DealListing['dealerType'] = 'normal';
    let isPolice = false;
    let suspicionLevel = 0;
    const copChance = (zone.policePresence * 0.3) + (playerHeat * 0.2);
    if (chance(copChance)) {
      isPolice = true;
      dealerType = 'undercover_cop';
      suspicionLevel = rand(10, 60);
    } else if (chance(zone.robChance)) {
      dealerType = 'shady';
      suspicionLevel = rand(20, 70);
    } else if (chance(30)) {
      dealerType = 'trustworthy';
      suspicionLevel = 0;
    }

    const isWeapon = chance(50) && BLACK_MARKET_WEAPON_LIST.length > 0;
    const isArmor = !isWeapon && BLACK_MARKET_ARMOR_LIST.length > 0;
    if (isWeapon) {
      const weapon = BLACK_MARKET_WEAPON_LIST[rand(0, BLACK_MARKET_WEAPON_LIST.length - 1)];
      const priceVariance = randFloat(0.9, 1.15);
      const pricePerUnit = Math.round(weapon.price * priceVariance);
      deals.push({
        id: uid(),
        dealerName,
        dealerType,
        dealKind: 'weapon',
        weaponId: weapon.id,
        quantity: 1,
        pricePerUnit,
        totalPrice: pricePerUnit,
        side: 'selling',
        zone: zoneId,
        isPolice,
        suspicionLevel,
      });
    } else if (isArmor) {
      const armor = BLACK_MARKET_ARMOR_LIST[rand(0, BLACK_MARKET_ARMOR_LIST.length - 1)];
      const priceVariance = randFloat(0.9, 1.15);
      const pricePerUnit = Math.round(armor.price * priceVariance);
      deals.push({
        id: uid(),
        dealerName,
        dealerType,
        dealKind: 'armor',
        armorId: armor.id,
        quantity: 1,
        pricePerUnit,
        totalPrice: pricePerUnit,
        side: 'selling',
        zone: zoneId,
        isPolice,
        suspicionLevel,
      });
    }
  }

  return deals;
}

// ============================================
// Meet / Deal Resolution
// ============================================

/**
 * Determine what the AI dealer chooses (DEAL, ROB, or RUN)
 */
function getDealerChoice(deal: DealListing): MeetChoice {
  if (deal.isPolice) {
    // Cops always try to "deal" (arrest on completion) or ambush
    return 'deal';
  }

  switch (deal.dealerType) {
    case 'trustworthy':
      return 'deal'; // Always deals fairly
    case 'shady':
      // Shady dealers might rob you
      if (chance(50)) return 'rob';
      if (chance(20)) return 'run';
      return 'deal';
    default:
      // Normal dealers mostly deal, small chance of other
      if (chance(15)) return 'rob';
      if (chance(10)) return 'run';
      return 'deal';
  }
}

/**
 * Resolve meet outcome for gear deals (weapon/armor). Uses weaponChange/armorChange.
 */
function resolveGearMeet(
  playerChoice: MeetChoice,
  dealerChoice: MeetChoice,
  deal: DealListing,
  playerState: Pick<GameState, 'cash' | 'inventory' | 'heat'>,
): MeetOutcome {
  const key = `${playerChoice}/${dealerChoice}` as const;
  const itemName = deal.dealKind === 'weapon'
    ? (WEAPONS[deal.weaponId!]?.name ?? deal.weaponId)
    : (ARMOR[deal.armorId!]?.name ?? deal.armorId);
  const weaponChange = deal.dealKind === 'weapon' && deal.weaponId
    ? [{ weaponId: deal.weaponId, add: true }] as { weaponId: string; add: boolean }[]
    : undefined;
  const armorChange = deal.dealKind === 'armor' && deal.armorId
    ? [{ armorId: deal.armorId, add: true }] as { armorId: string; add: boolean }[]
    : undefined;

  switch (key) {
    case 'deal/deal':
      return {
        playerChoice,
        dealerChoice,
        result: 'trade_complete',
        cashChange: -deal.totalPrice,
        productChange: [],
        weaponChange: deal.dealKind === 'weapon' ? weaponChange : undefined,
        armorChange: deal.dealKind === 'armor' ? armorChange : undefined,
        heatChange: 5,
        reputationChange: 3,
        message: `Deal completed with ${deal.dealerName}. Bought ${itemName} for $${deal.totalPrice.toLocaleString()}.`,
        triggerCombat: false,
      };
    case 'deal/rob':
      return {
        playerChoice,
        dealerChoice,
        result: 'player_robbed',
        cashChange: -Math.min(playerState.cash, deal.totalPrice),
        productChange: [],
        heatChange: 2,
        reputationChange: -2,
        message: `${deal.dealerName} pulled a weapon! "Run your pockets!" You've been ambushed!`,
        triggerCombat: true,
      };
    case 'deal/run':
      return {
        playerChoice,
        dealerChoice,
        result: 'dealer_escapes',
        cashChange: 0,
        productChange: [],
        heatChange: 0,
        reputationChange: 0,
        message: `${deal.dealerName} got spooked and disappeared. The deal is off.`,
        triggerCombat: false,
      };
    case 'rob/deal':
      return {
        playerChoice,
        dealerChoice,
        result: 'player_robs',
        cashChange: 0,
        productChange: [],
        weaponChange: deal.dealKind === 'weapon' ? weaponChange : undefined,
        armorChange: deal.dealKind === 'armor' ? armorChange : undefined,
        heatChange: 15,
        reputationChange: -10,
        message: `You caught ${deal.dealerName} off guard! Snatched ${itemName}!`,
        triggerCombat: true,
      };
    case 'rob/rob':
      return {
        playerChoice,
        dealerChoice,
        result: 'fight',
        cashChange: 0,
        productChange: [],
        heatChange: 10,
        reputationChange: -5,
        message: `Both sides came strapped! You and ${deal.dealerName} draw on each other — it's a full firefight!`,
        triggerCombat: true,
      };
    case 'rob/run':
      if (chance(60)) {
        return {
          playerChoice,
          dealerChoice,
          result: 'dealer_escapes',
          cashChange: 0,
          productChange: [],
          heatChange: 5,
          reputationChange: -3,
          message: `${deal.dealerName} saw it coming and bolted. They got away clean.`,
          triggerCombat: false,
        };
      } else {
        return {
          playerChoice,
          dealerChoice,
          result: 'player_robs',
          cashChange: 0,
          productChange: [],
          weaponChange: deal.dealKind === 'weapon' ? weaponChange : undefined,
          armorChange: deal.dealKind === 'armor' ? armorChange : undefined,
          heatChange: 12,
          reputationChange: -8,
          message: `${deal.dealerName} tried to run but you caught up! Grabbed the ${itemName}!`,
          triggerCombat: false,
        };
      }
    case 'run/deal':
      return {
        playerChoice,
        dealerChoice,
        result: 'player_escapes',
        cashChange: 0,
        productChange: [],
        heatChange: 0,
        reputationChange: -1,
        message: `You backed out of the deal. ${deal.dealerName} looks confused as you leave.`,
        triggerCombat: false,
      };
    case 'run/rob':
      if (chance(50)) {
        return {
          playerChoice,
          dealerChoice,
          result: 'player_escapes',
          cashChange: 0,
          productChange: [],
          heatChange: 1,
          reputationChange: 0,
          message: `${deal.dealerName} tried to jump you but you were already moving. You escaped!`,
          triggerCombat: false,
        };
      } else {
        const lostCash = Math.round(playerState.cash * randFloat(0.1, 0.3));
        return {
          playerChoice,
          dealerChoice,
          result: 'player_robbed',
          cashChange: -lostCash,
          productChange: [],
          heatChange: 2,
          reputationChange: -2,
          message: `${deal.dealerName} grabbed you before you could run! Lost $${lostCash.toLocaleString()} in the scramble.`,
          triggerCombat: false,
        };
      }
    case 'run/run':
      return {
        playerChoice,
        dealerChoice,
        result: 'both_flee',
        cashChange: 0,
        productChange: [],
        heatChange: 0,
        reputationChange: 0,
        message: `Both sides got cold feet. Nobody showed. Nothing happened.`,
        triggerCombat: false,
      };
    default:
      return {
        playerChoice,
        dealerChoice,
        result: 'both_flee',
        cashChange: 0,
        productChange: [],
        heatChange: 0,
        reputationChange: 0,
        message: 'Something went wrong.',
        triggerCombat: false,
      };
  }
}

/**
 * Resolve the meet outcome based on both choices.
 */
export function resolveMeet(
  playerChoice: MeetChoice,
  deal: DealListing,
  playerState: Pick<GameState, 'cash' | 'inventory' | 'heat'>
): MeetOutcome {
  const dealerChoice = getDealerChoice(deal);

  // Police encounter override
  if (deal.isPolice) {
    return resolvePoliceEncounter(playerChoice, deal);
  }

  // Gear deals: use weaponChange/armorChange instead of productChange
  if (deal.dealKind === 'weapon' || deal.dealKind === 'armor') {
    return resolveGearMeet(playerChoice, dealerChoice, deal, playerState);
  }

  const product = PRODUCTS[deal.productId!];
  if (!product) {
    return {
      playerChoice,
      dealerChoice,
      result: 'both_flee',
      cashChange: 0,
      productChange: [],
      heatChange: 0,
      reputationChange: 0,
      message: 'Something went wrong.',
      triggerCombat: false,
    };
  }

  // Resolve based on choice matrix (product deals)
  const key = `${playerChoice}/${dealerChoice}` as const;

  switch (key) {
    case 'deal/deal':
      return {
        playerChoice,
        dealerChoice,
        result: 'trade_complete',
        cashChange: deal.side === 'selling' ? -deal.totalPrice : deal.totalPrice,
        productChange: [{
          productId: deal.productId!,
          quantity: deal.side === 'selling' ? deal.quantity : -deal.quantity,
        }],
        heatChange: product.heatGenerated,
        reputationChange: 3,
        message: `Deal completed with ${deal.dealerName}. ${deal.side === 'selling' ? `Bought ${deal.quantity} ${product.name} for $${deal.totalPrice.toLocaleString()}` : `Sold ${deal.quantity} ${product.name} for $${deal.totalPrice.toLocaleString()}`}`,
        triggerCombat: false,
      };

    case 'deal/rob':
      return {
        playerChoice,
        dealerChoice,
        result: 'player_robbed',
        cashChange: deal.side === 'buying' ? 0 : -Math.min(playerState.cash, deal.totalPrice),
        productChange: deal.side === 'selling' ? [{
          productId: deal.productId!,
          quantity: -Math.min(getInventoryQuantity(playerState.inventory, deal.productId!), deal.quantity),
        }] : [],
        heatChange: 2,
        reputationChange: -2,
        message: `${deal.dealerName} pulled a weapon! "Run your pockets!" You've been ambushed!`,
        triggerCombat: true,
      };

    case 'deal/run':
      return {
        playerChoice,
        dealerChoice,
        result: 'dealer_escapes',
        cashChange: 0,
        productChange: [],
        heatChange: 0,
        reputationChange: 0,
        message: `${deal.dealerName} got spooked and disappeared. The deal is off.`,
        triggerCombat: false,
      };

    case 'rob/deal':
      return {
        playerChoice,
        dealerChoice,
        result: 'player_robs',
        cashChange: deal.side === 'buying' ? deal.totalPrice : 0,
        productChange: deal.side === 'selling' ? [{
          productId: deal.productId!,
          quantity: deal.quantity,
        }] : [],
        heatChange: 15,
        reputationChange: -10,
        message: `You caught ${deal.dealerName} off guard! ${deal.side === 'buying' ? `Grabbed $${deal.totalPrice.toLocaleString()} cash!` : `Snatched ${deal.quantity} ${product.name}!`}`,
        triggerCombat: true,
      };

    case 'rob/rob':
      return {
        playerChoice,
        dealerChoice,
        result: 'fight',
        cashChange: 0,
        productChange: [],
        heatChange: 10,
        reputationChange: -5,
        message: `Both sides came strapped! You and ${deal.dealerName} draw on each other — it's a full firefight!`,
        triggerCombat: true,
      };

    case 'rob/run':
      if (chance(60)) {
        return {
          playerChoice,
          dealerChoice,
          result: 'dealer_escapes',
          cashChange: 0,
          productChange: [],
          heatChange: 5,
          reputationChange: -3,
          message: `${deal.dealerName} saw it coming and bolted. They got away clean.`,
          triggerCombat: false,
        };
      } else {
        return {
          playerChoice,
          dealerChoice,
          result: 'player_robs',
          cashChange: deal.side === 'buying' ? Math.round(deal.totalPrice * 0.5) : 0,
          productChange: deal.side === 'selling' ? [{
            productId: deal.productId!,
            quantity: Math.round(deal.quantity * 0.5),
          }] : [],
          heatChange: 12,
          reputationChange: -8,
          message: `${deal.dealerName} tried to run but you caught up! Grabbed half their stash before they escaped.`,
          triggerCombat: false,
        };
      }

    case 'run/deal':
      return {
        playerChoice,
        dealerChoice,
        result: 'player_escapes',
        cashChange: 0,
        productChange: [],
        heatChange: 0,
        reputationChange: -1,
        message: `You backed out of the deal. ${deal.dealerName} looks confused as you leave.`,
        triggerCombat: false,
      };

    case 'run/rob':
      if (chance(50)) {
        return {
          playerChoice,
          dealerChoice,
          result: 'player_escapes',
          cashChange: 0,
          productChange: [],
          heatChange: 1,
          reputationChange: 0,
          message: `${deal.dealerName} tried to jump you but you were already moving. You escaped!`,
          triggerCombat: false,
        };
      } else {
        const lostCash = Math.round(playerState.cash * randFloat(0.1, 0.3));
        return {
          playerChoice,
          dealerChoice,
          result: 'player_robbed',
          cashChange: -lostCash,
          productChange: [],
          heatChange: 2,
          reputationChange: -2,
          message: `${deal.dealerName} grabbed you before you could run! Lost $${lostCash.toLocaleString()} in the scramble.`,
          triggerCombat: false,
        };
      }

    case 'run/run':
      return {
        playerChoice,
        dealerChoice,
        result: 'both_flee',
        cashChange: 0,
        productChange: [],
        heatChange: 0,
        reputationChange: 0,
        message: `Both sides got cold feet. Nobody showed. Nothing happened.`,
        triggerCombat: false,
      };

    default:
      return {
        playerChoice,
        dealerChoice,
        result: 'both_flee',
        cashChange: 0,
        productChange: [],
        heatChange: 0,
        reputationChange: 0,
        message: 'Something went wrong.',
        triggerCombat: false,
      };
  }
}

/**
 * Handle police encounter
 */
function resolvePoliceEncounter(playerChoice: MeetChoice, deal: DealListing): MeetOutcome {
  switch (playerChoice) {
    case 'deal':
      const productChangeArrest = deal.dealKind === 'product' && deal.productId
        ? [{
            productId: deal.productId!,
            quantity: deal.side === 'selling' ? 0 : -deal.quantity,
          }].filter(p => p.quantity !== 0)
        : [];
      return {
        playerChoice,
        dealerChoice: 'deal',
        result: 'arrested',
        cashChange: -Math.round(deal.totalPrice * 0.5), // Bail
        productChange: productChangeArrest,
        heatChange: 25,
        reputationChange: -5,
        message: deal.dealKind === 'product'
          ? `IT'S A STING! "${deal.dealerName}" was an undercover cop! You're busted! Lost money on bail and any product you brought.`
          : `IT'S A STING! "${deal.dealerName}" was an undercover cop! You're busted! Lost money on bail.`,
        triggerCombat: false,
      };
    case 'rob':
      return {
        playerChoice,
        dealerChoice: 'deal',
        result: 'fight_cops',
        cashChange: 0,
        productChange: [],
        heatChange: 35,
        reputationChange: 5, // Street cred for fighting cops
        message: `You tried to rob an UNDERCOVER COP! Shots fired! This is bad — real bad.`,
        triggerCombat: true,
      };
    case 'run':
      if (chance(60)) {
        return {
          playerChoice,
          dealerChoice: 'deal',
          result: 'player_escapes',
          cashChange: 0,
          productChange: [],
          heatChange: 10,
          reputationChange: 1,
          message: `Something felt off... you trusted your gut and bounced before the sting closed. Smart move.`,
          triggerCombat: false,
        };
      } else {
        return {
          playerChoice,
          dealerChoice: 'deal',
          result: 'arrested',
          cashChange: -rand(1000, 5000),
          productChange: [],
          heatChange: 20,
          reputationChange: -3,
          message: `You tried to run but the cops had the exits covered. Busted. Pay up or rot.`,
          triggerCombat: false,
        };
      }
  }
}

// ============================================
// Random Events
// ============================================

export const RANDOM_EVENTS: RandomEvent[] = [
  {
    id: 'price_spike_cocaine',
    title: 'Cocaine Shortage!',
    emoji: '📈',
    description: 'A major shipment got seized at the border. Cocaine prices are through the roof!',
    type: 'price_spike',
    effect: () => ({}), // Price effects handled in store
  },
  {
    id: 'price_crash_weed',
    title: 'Weed Flood!',
    emoji: '📉',
    description: 'Someone dumped a massive harvest on the streets. Weed prices just cratered.',
    type: 'price_crash',
    effect: () => ({}),
  },
  {
    id: 'found_stash',
    title: 'Lucky Find!',
    emoji: '🎁',
    description: 'You found an abandoned stash behind a dumpster!',
    type: 'found_product',
    effect: () => ({}),
  },
  {
    id: 'mugged',
    title: 'Mugged!',
    emoji: '🔪',
    description: 'Some junkie jumped you in an alley and grabbed some cash!',
    type: 'mugged',
    effect: (state) => ({
      cash: Math.max(0, state.cash - rand(200, 1000)),
    }),
  },
  {
    id: 'police_raid',
    title: 'Police Raid!',
    emoji: '🚔',
    description: 'Cops are sweeping the area! They confiscated some of your stash!',
    type: 'police_raid',
    effect: (state) => ({
      heat: Math.min(100, state.heat + 15),
    }),
  },
  {
    id: 'tip_off',
    title: 'Tip Off',
    emoji: '🤫',
    description: 'A contact tipped you off — cops are watching this area. Your heat drops.',
    type: 'tip_off',
    effect: (state) => ({
      heat: Math.max(0, state.heat - 10),
    }),
  },
  {
    id: 'found_cash',
    title: 'Found Cash!',
    emoji: '💰',
    description: 'You found a wallet stuffed with cash on the ground. Today is your day.',
    type: 'lucky_find',
    effect: (state) => ({
      cash: state.cash + rand(500, 3000),
    }),
  },
  {
    id: 'bribe_works',
    title: 'Heat Reduced',
    emoji: '🤝',
    description: 'A dirty cop owed you a favor. Some of your heat just disappeared from the system.',
    type: 'heat_reduction',
    effect: (state) => ({
      heat: Math.max(0, state.heat - 15),
    }),
  },
];

/**
 * Maybe trigger a random event when traveling
 */
export function maybeGetRandomEvent(heat: number): RandomEvent | null {
  // 30% base chance of an event, increases with heat
  const eventChance = 30 + (heat * 0.3);
  if (!chance(eventChance)) return null;

  // Pick random event
  return RANDOM_EVENTS[rand(0, RANDOM_EVENTS.length - 1)];
}

// ============================================
// Helpers
// ============================================

export function getInventoryQuantity(inventory: InventoryItem[], productId: string): number {
  const item = inventory.find(i => i.productId === productId);
  return item ? item.quantity : 0;
}

export function getTotalInventoryUnits(inventory: InventoryItem[]): number {
  return inventory.reduce((sum, item) => sum + item.quantity, 0);
}

export function createMessage(text: string, type: GameMessage['type'], day: number): GameMessage {
  return {
    id: uid(),
    text,
    type,
    day,
    timestamp: Date.now(),
  };
}

export function getHeatStatus(heat: number): { label: string; color: string } {
  if (heat <= 15) return { label: 'Cold', color: '#22c55e' };
  if (heat <= 35) return { label: 'Warm', color: '#eab308' };
  if (heat <= 60) return { label: 'Hot', color: '#f97316' };
  if (heat <= 85) return { label: 'Wanted', color: '#ef4444' };
  return { label: 'Most Wanted', color: '#dc2626' };
}

export function getReputationTitle(rep: number): string {
  if (rep < 10) return 'Nobody';
  if (rep < 25) return 'Street Rat';
  if (rep < 50) return 'Hustler';
  if (rep < 75) return 'Shot Caller';
  if (rep < 90) return 'Kingpin';
  return 'Cartel Boss';
}

/** Max henchmen slot count by reputation. */
export function getMaxHenchmen(reputation: number): number {
  if (reputation < 10) return 1;
  if (reputation < 25) return 2;
  if (reputation < 50) return 3;
  return 4;
}
