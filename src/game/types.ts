// ============================================
// $BLACK — Drug Warz Game Types
// ============================================

export interface Product {
  id: string;
  name: string;
  emoji: string;
  tier: 'low' | 'mid' | 'high' | 'extreme';
  basePrice: number;        // Average price
  minPrice: number;         // Floor price (crash events)
  maxPrice: number;         // Ceiling price (spike events)
  volatility: number;       // 0-1, how much price swings
  heatGenerated: number;    // How much police heat per unit traded
  description: string;
}

export interface Zone {
  id: string;
  name: string;
  description: string;
  emoji: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'extreme' | 'nightmare';
  policePresence: number;   // 0-100, chance of police encounter
  robChance: number;        // 0-100, chance AI dealer tries to rob you
  priceMultiplier: number;  // Affects base prices (higher = more expensive but better margins on sales)
  priceChaos: number;       // How wild the price swings are in this zone (0-1)
  availableProducts: string[];  // Product IDs available in this zone
  unlockReputation: number; // Min reputation to access
  color: string;            // CSS color for UI
}

export interface InventoryItem {
  productId: string;
  quantity: number;
  avgPurchasePrice: number; // Track for profit/loss display
}

export interface Henchman {
  id: string;
  name: string;
  strength: number;
  defense: number;
  speed: number;
  loyalty: number;
  stealth: number;
  carry: number;            // Extra inventory slots
  health: number;
  maxHealth: number;
  upkeepCost: number;       // Daily cost in $BLACK
  weapon?: string;
  armor?: string;
  isHidden: boolean;
  status: 'active' | 'injured' | 'jailed' | 'dead';
  returnAtDay?: number;  // When injured: return to active on this day
  imageUrl?: string;
}

export interface DealListing {
  id: string;
  dealerName: string;
  dealerType: 'normal' | 'shady' | 'trustworthy' | 'undercover_cop';
  dealKind: 'product' | 'weapon' | 'armor';
  productId?: string;   // set when dealKind === 'product'
  weaponId?: string;    // set when dealKind === 'weapon'
  armorId?: string;    // set when dealKind === 'armor'
  quantity: number;
  pricePerUnit: number;
  totalPrice: number;
  side: 'buying' | 'selling'; // Is the dealer buying or selling?
  zone: string;
  isPolice: boolean;
  suspicionLevel: number;   // 0-100, clues that something's off
}

export type MeetChoice = 'deal' | 'rob' | 'run';

export interface MeetOutcome {
  playerChoice: MeetChoice;
  dealerChoice: MeetChoice;
  result: 'trade_complete' | 'player_robbed' | 'player_robs' | 'fight' | 'player_escapes' | 'dealer_escapes' | 'both_flee' | 'arrested' | 'fight_cops';
  cashChange: number;
  productChange: { productId: string; quantity: number }[];
  weaponChange?: { weaponId: string; add: boolean }[];
  armorChange?: { armorId: string; add: boolean }[];
  heatChange: number;
  reputationChange: number;
  message: string;
  triggerCombat: boolean;
}

// ============================================
// Combat Types
// ============================================

export interface CombatParticipant {
  id: string;
  name: string;
  isPlayer: boolean;
  health: number;
  maxHealth: number;
  attack: number;
  defense: number;
  speed: number;
  isDefending: boolean;
  status: 'active' | 'injured' | 'dead' | 'fled';
  loyalty?: number;  // For henchmen: chance to follow orders
  imageUrl?: string;
}

export type CombatAction = 'attack' | 'defend' | 'run';

export interface CombatState {
  turn: number;
  maxTurns: number;
  turnTimeLimit: number;
  turnStartTime: number;
  playerTeam: CombatParticipant[];
  enemyTeam: CombatParticipant[];
  combatLog: CombatLogEntry[];
  phase: 'player_turn' | 'enemy_turn' | 'resolving' | 'finished';
  result: 'pending' | 'player_win' | 'enemy_win' | 'player_fled' | 'draw';
  context: 'rob_them' | 'robbed_by' | 'mutual' | 'cops';
  pendingMeetOutcome: MeetOutcome | null;
  pendingDeal: DealListing | null;
  activeActorId: string | null;   // Who is acting this turn (player team)
  selectedTargetId: string | null; // Who is being targeted (enemy team)
  playerActedThisRound: string[]; // IDs of player-team who already acted this round
}

export interface CombatLogEntry {
  id: string;
  text: string;
  type: 'damage' | 'defend' | 'flee' | 'info' | 'critical';
  turn: number;
}

export interface RandomEvent {
  id: string;
  title: string;
  description: string;
  emoji: string;
  type: 'price_spike' | 'price_crash' | 'found_product' | 'mugged' | 'police_raid' | 'tip_off' | 'lucky_find' | 'heat_reduction';
  effect: (state: GameState) => Partial<GameState>;
}

export interface PlayerBlackMarketListing {
  id: string;
  itemKind: 'weapon' | 'armor';
  itemId: string;
  askingPrice: number;
  listedAtDay: number;
  status: 'listed' | 'sold' | 'cancelled';
}

export interface BlackMarketOffer {
  id: string;
  listingId: string;
  buyerName: string;
  amount: number;
  offeredAtDay: number;
  status: 'pending' | 'accepted' | 'declined';
}

export interface GameState {
  // Player
  playerName: string;
  playerAvatarUrl?: string;
  hasAvatarNft: boolean;  // Blockchain-ready: set when acquiring in Avatar market; later can reflect chain ownership
  cash: number;
  inventory: InventoryItem[];
  maxInventory: number;     // Total carrying capacity
  heat: number;             // 0-100 police heat
  reputation: number;       // 0-100 street rep
  day: number;              // Current turn/day
  maxDays: number;          // Game length
  playerWeaponId: string | null;
  playerArmorId: string | null;
  ownedWeaponIds: string[];
  ownedArmorIds: string[];
  playerHealth: number;
  playerMaxHealth: number;
  firstAidKits: number;

  // Location
  currentZone: string;

  // Henchmen
  henchmen: Henchman[];
  maxHenchmen: number;
  
  // Game state
  gamePhase: 'start' | 'playing' | 'marketplace' | 'meet' | 'combat' | 'event' | 'game_over' | 'avatar' | 'avatar_market' | 'hospital';
  currentDeals: DealListing[];
  currentEvent: RandomEvent | null;
  currentMeet: DealListing | null;
  meetChoice: MeetChoice | null;
  meetOutcome: MeetOutcome | null;
  
  // Combat
  combatState: CombatState | null;
  
  // Stats tracking
  totalProfit: number;
  totalDeals: number;
  totalFights: number;
  totalRobberies: number;  // Times you robbed someone
  totalArrests: number;

  // Messages / log
  messageLog: GameMessage[];

  // Black market (player as seller)
  blackMarketListings: PlayerBlackMarketListing[];
  blackMarketOffers: BlackMarketOffer[];
}

export interface GameMessage {
  id: string;
  text: string;
  type: 'info' | 'success' | 'danger' | 'warning' | 'police';
  day: number;
  timestamp: number;
}

// Initial game state
export const INITIAL_GAME_STATE: GameState = {
  playerName: '',
  hasAvatarNft: false,
  cash: 5000,
  inventory: [],
  maxInventory: 100,
  heat: 0,
  reputation: 0,
  day: 1,
  maxDays: 30,
  playerWeaponId: null,
  playerArmorId: null,
  ownedWeaponIds: [],
  ownedArmorIds: [],
  playerHealth: 100,
  playerMaxHealth: 100,
  firstAidKits: 0,
  currentZone: 'suburbs',
  henchmen: [],
  maxHenchmen: 1,
  gamePhase: 'start',
  currentDeals: [],
  currentEvent: null,
  currentMeet: null,
  meetChoice: null,
  meetOutcome: null,
  combatState: null,
  totalProfit: 0,
  totalDeals: 0,
  totalFights: 0,
  totalRobberies: 0,
  totalArrests: 0,
  messageLog: [],
  blackMarketListings: [],
  blackMarketOffers: [],
};
