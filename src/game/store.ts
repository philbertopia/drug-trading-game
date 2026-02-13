'use client';

import { create } from 'zustand';
import {
  GameState,
  INITIAL_GAME_STATE,
  InventoryItem,
  MeetChoice,
  DealListing,
  CombatAction,
  PlayerBlackMarketListing,
  BlackMarketOffer,
} from './types';
import {
  generateDeals,
  resolveMeet,
  maybeGetRandomEvent,
  createMessage,
  getTotalInventoryUnits,
  getInventoryQuantity,
  getMaxHenchmen,
} from './engine';
import {
  initCombat,
  resolvePlayerAction,
  resolveCombatRewards,
} from './combat';
import { PRODUCTS } from './products';
import { ZONES } from './zones';
import { WEAPONS, ARMOR, isLegalWeapon, isLegalArmor } from './items';
import { getRecruitPool, pickRecruitName } from './henchmenPool';
import type { Henchman } from './types';

export const FIRST_AID_HP = 25;
export const COST_PER_HP = 12;
export const FIRST_AID_KIT_PRICE = 150;

function getPlayerMaxHealth(reputation: number, armorId: string | null): number {
  const repBonus = Math.floor(reputation / 10);
  const healthBonus = armorId ? (ARMOR[armorId]?.healthBonus ?? 0) : 0;
  return 100 + repBonus * 5 + healthBonus;
}

function ownedCount(ids: string[], id: string): number {
  return ids.filter((x) => x === id).length;
}

function equippedWeaponCount(playerWeaponId: string | null, henchmen: Henchman[], weaponId: string): number {
  return (playerWeaponId === weaponId ? 1 : 0) + henchmen.filter((h) => h.weapon === weaponId).length;
}

function equippedArmorCount(playerArmorId: string | null, henchmen: Henchman[], armorId: string): number {
  return (playerArmorId === armorId ? 1 : 0) + henchmen.filter((h) => h.armor === armorId).length;
}

function removeOneCopy(ids: string[], id: string): string[] {
  const idx = ids.indexOf(id);
  if (idx === -1) return ids;
  return [...ids.slice(0, idx), ...ids.slice(idx + 1)];
}

const BLACK_MARKET_BUYER_NAMES = [
  'Slim', 'Big Mike', 'Ghost', 'Lil D', 'Snake Eyes', 'Razor',
  'Shadow', 'Ice', 'Blaze', 'Viper', 'Bones', 'Trigger',
];
let listingIdCounter = 0;
let offerIdCounter = 0;
function nextListingId(): string {
  return `listing-${Date.now()}-${++listingIdCounter}`;
}
function nextOfferId(): string {
  return `offer-${Date.now()}-${++offerIdCounter}`;
}
function pickBuyerName(existing: Set<string>): string {
  const names = BLACK_MARKET_BUYER_NAMES.filter((n) => !existing.has(n));
  return names.length > 0 ? names[Math.floor(Math.random() * names.length)] : BLACK_MARKET_BUYER_NAMES[0];
}

interface GameActions {
  // Game flow
  startGame: (playerName: string, avatarUrl?: string) => void;
  setPlayerAvatar: (url: string) => void;
  resetGame: () => void;
  
  // Travel
  travelTo: (zoneId: string) => void;
  
  // Marketplace
  enterMarketplace: () => void;
  selectDeal: (deal: DealListing) => void;
  
  // Meet
  makeMeetChoice: (choice: MeetChoice) => void;
  closeMeetResult: () => void;
  startCombat: () => void;  // After seeing "It's a fight!" outcome, go to combat screen
  
  // Direct buy/sell (quick marketplace)
  quickBuy: (productId: string, quantity: number, pricePerUnit: number) => void;
  quickSell: (productId: string, quantity: number, pricePerUnit: number) => void;

  // Gear (weapons / armor)
  buyWeapon: (weaponId: string) => void;
  buyArmor: (armorId: string) => void;
  sellWeapon: (weaponId: string) => void;
  sellArmor: (armorId: string) => void;
  equipPlayerWeapon: (weaponId: string | null) => void;
  equipPlayerArmor: (armorId: string | null) => void;

  // Henchmen
  hireHenchman: (zoneId: string, templateIndex: number) => void;
  fireHenchman: (henchmanId: string) => void;
  equipHenchmanWeapon: (henchmanId: string, weaponId: string | null) => void;
  equipHenchmanArmor: (henchmanId: string, armorId: string | null) => void;

  // Combat
  playerCombatAction: (action: CombatAction, attackerId?: string, targetId?: string) => void;
  finishCombat: () => void;
  
  // Events
  dismissEvent: () => void;

  // Avatar / Hospital
  openAvatarScreen: () => void;
  closeAvatarScreen: () => void;
  enterAvatarMarket: () => void;
  acquireAvatar: (avatarUrl: string) => void;
  enterHospital: () => void;
  leaveHospital: () => void;
  healAtHospital: (amount: number) => void;
  useFirstAidKit: () => void;
  buyFirstAidKit: () => void;

  // Black market (player as seller)
  listOnBlackMarket: (itemKind: 'weapon' | 'armor', itemId: string, askingPrice?: number) => void;
  cancelListing: (listingId: string) => void;
  acceptOffer: (offerId: string) => void;
  declineOffer: (offerId: string) => void;
  generateBlackMarketOffers: () => void;
  
  // Turn
  advanceDay: () => void;
  
  // Utility
  addMessage: (text: string, type: 'info' | 'success' | 'danger' | 'warning' | 'police') => void;
}

type GameStore = GameState & GameActions;

export const useGameStore = create<GameStore>((set, get) => ({
  ...INITIAL_GAME_STATE,

  // ==========================================
  // Game Flow
  // ==========================================
  
  startGame: (playerName: string, _avatarUrl?: string) => {
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/aea8e36a-94f1-4772-9737-c49ef7894f35',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'store.ts:startGame entry',message:'startGame entry',data:{playerName},timestamp:Date.now(),hypothesisId:'H2'})}).catch(()=>{});
    // #endregion
    const initialDeals = generateDeals('suburbs', 0);
    const playerMaxHealth = getPlayerMaxHealth(0, null);
    set({
      ...INITIAL_GAME_STATE,
      playerName,
      hasAvatarNft: false,
      playerHealth: playerMaxHealth,
      playerMaxHealth,
      gamePhase: 'avatar_market',
      currentDeals: initialDeals,
      messageLog: [
        createMessage(`Welcome, ${playerName}. You need an avatar to hit the streets.`, 'info', 1),
        createMessage(`Acquire one below, then you're in the game.`, 'info', 1),
      ],
    });
    // #region agent log
    const after = get();
    fetch('http://127.0.0.1:7242/ingest/aea8e36a-94f1-4772-9737-c49ef7894f35',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'store.ts:startGame after set',message:'set done, store gamePhase',data:{gamePhaseAfter:after.gamePhase},timestamp:Date.now(),hypothesisId:'H3'})}).catch(()=>{});
    // #endregion
  },

  setPlayerAvatar: (url: string) => {
    set({ playerAvatarUrl: url });
  },

  enterAvatarMarket: () => {
    set({ gamePhase: 'avatar_market' });
  },

  acquireAvatar: (avatarUrl: string) => {
    const state = get();
    set({
      playerAvatarUrl: avatarUrl,
      hasAvatarNft: true,
      gamePhase: 'playing',
    });
    get().addMessage('Avatar acquired. You\'re ready for the streets.', 'success');
    get().addMessage(`You've got $${state.cash.toLocaleString()} and ${state.maxDays} days to make your fortune.`, 'info');
    get().addMessage('You\'re starting in The Suburbs. Low risk, low reward. Build your rep to unlock harder zones.', 'info');
  },

  resetGame: () => {
    set(INITIAL_GAME_STATE);
  },

  // ==========================================
  // Travel
  // ==========================================
  
  travelTo: (zoneId: string) => {
    const state = get();
    const zone = ZONES[zoneId];
    
    if (!zone) return;
    if (state.reputation < zone.unlockReputation) {
      get().addMessage(`You need ${zone.unlockReputation} reputation to access ${zone.name}. Current: ${state.reputation}.`, 'warning');
      return;
    }
    if (zoneId === state.currentZone) {
      get().addMessage(`You're already in ${zone.name}.`, 'info');
      return;
    }

    // Travel costs a day
    const newDay = state.day + 1;
    
    // Check game over
    if (newDay > state.maxDays) {
      set({
        gamePhase: 'game_over',
        day: newDay,
      });
      return;
    }

    // Natural heat decay
    const newHeat = Math.max(0, state.heat - 3);

    // Maybe trigger random event
    const event = maybeGetRandomEvent(state.heat);
    
    // Generate new deals for this zone
    const newDeals = generateDeals(zoneId, newHeat);

    set({
      currentZone: zoneId,
      day: newDay,
      heat: newHeat,
      currentDeals: newDeals,
      currentEvent: event,
      gamePhase: event ? 'event' : 'playing',
    });

    get().addMessage(`Day ${newDay}: Traveled to ${zone.name}. ${zone.description}`, 'info');
  },

  // ==========================================
  // Marketplace
  // ==========================================
  
  enterMarketplace: () => {
    const state = get();
    // Regenerate deals
    const newDeals = generateDeals(state.currentZone, state.heat);
    set({
      gamePhase: 'marketplace',
      currentDeals: newDeals,
    });
  },

  selectDeal: (deal: DealListing) => {
    set({
      gamePhase: 'meet',
      currentMeet: deal,
      meetChoice: null,
      meetOutcome: null,
    });
  },

  // ==========================================
  // Meet System
  // ==========================================
  
  makeMeetChoice: (choice: MeetChoice) => {
    const state = get();
    if (!state.currentMeet) return;

    const outcome = resolveMeet(choice, state.currentMeet, {
      cash: state.cash,
      inventory: state.inventory,
      heat: state.heat,
    });

    // -----------------------------------------------
    // COMBAT PATH: Show meet outcome first, then user clicks "Continue to fight"
    // -----------------------------------------------
    if (outcome.triggerCombat) {
      let msgType: 'danger' | 'police' = 'danger';
      if (outcome.result === 'fight_cops') msgType = 'police';

      set({
        meetChoice: choice,
        meetOutcome: outcome,
        totalFights: state.totalFights + 1,
      });

      get().addMessage(outcome.message, msgType);
      return;
    }

    // -----------------------------------------------
    // NON-COMBAT PATH: Apply loot immediately
    // -----------------------------------------------
    let newCash = Math.max(0, state.cash + outcome.cashChange);
    let newInventory = [...state.inventory];
    let newHeat = Math.min(100, Math.max(0, state.heat + outcome.heatChange));
    let newRep = Math.min(100, Math.max(0, state.reputation + outcome.reputationChange));
    let newTotalProfit = state.totalProfit;
    let newTotalDeals = state.totalDeals;
    let newTotalRobberies = state.totalRobberies;
    let newTotalArrests = state.totalArrests;

    // Apply product changes
    for (const change of outcome.productChange) {
      if (change.quantity > 0) {
        const existing = newInventory.find(i => i.productId === change.productId);
        if (existing) {
          existing.quantity += change.quantity;
        } else {
          newInventory.push({
            productId: change.productId,
            quantity: change.quantity,
            avgPurchasePrice: state.currentMeet!.pricePerUnit,
          });
        }
      } else if (change.quantity < 0) {
        const existing = newInventory.find(i => i.productId === change.productId);
        if (existing) {
          existing.quantity = Math.max(0, existing.quantity + change.quantity);
          if (existing.quantity <= 0) {
            newInventory = newInventory.filter(i => i.productId !== change.productId);
          }
        }
      }
    }

    // Apply gear changes (weapon/armor from meet outcome)
    let newOwnedWeaponIds = [...state.ownedWeaponIds];
    let newOwnedArmorIds = [...state.ownedArmorIds];
    for (const w of outcome.weaponChange ?? []) {
      if (w.add && !newOwnedWeaponIds.includes(w.weaponId)) {
        newOwnedWeaponIds.push(w.weaponId);
      } else if (!w.add) {
        newOwnedWeaponIds = newOwnedWeaponIds.filter(id => id !== w.weaponId);
      }
    }
    for (const a of outcome.armorChange ?? []) {
      if (a.add && !newOwnedArmorIds.includes(a.armorId)) {
        newOwnedArmorIds.push(a.armorId);
      } else if (!a.add) {
        newOwnedArmorIds = newOwnedArmorIds.filter(id => id !== a.armorId);
      }
    }

    // Track stats
    if (outcome.result === 'trade_complete') {
      newTotalDeals++;
      if (outcome.cashChange > 0) {
        newTotalProfit += outcome.cashChange;
      }
    }
    if (outcome.result === 'player_robs') {
      newTotalRobberies++;
    }
    if (outcome.result === 'arrested') {
      newTotalArrests++;
    }

    // Determine message type
    let msgType: 'success' | 'danger' | 'warning' | 'police' = 'success';
    if (outcome.result === 'arrested' || outcome.result === 'fight_cops') msgType = 'police';
    else if (outcome.result === 'player_robbed' || outcome.result === 'fight') msgType = 'danger';
    else if (outcome.result === 'player_escapes' || outcome.result === 'dealer_escapes' || outcome.result === 'both_flee') msgType = 'warning';

    set({
      cash: newCash,
      inventory: newInventory,
      ownedWeaponIds: newOwnedWeaponIds,
      ownedArmorIds: newOwnedArmorIds,
      heat: newHeat,
      reputation: newRep,
      meetChoice: choice,
      meetOutcome: outcome,
      totalProfit: newTotalProfit,
      totalDeals: newTotalDeals,
      totalRobberies: newTotalRobberies,
      totalArrests: newTotalArrests,
    });

    get().addMessage(outcome.message, msgType);
  },

  closeMeetResult: () => {
    set({
      gamePhase: 'playing',
      currentMeet: null,
      meetChoice: null,
      meetOutcome: null,
    });
  },

  startCombat: () => {
    const state = get();
    if (!state.currentMeet || !state.meetOutcome?.triggerCombat) return;

    const combatState = initCombat(state.meetOutcome, state.currentMeet, {
      playerName: state.playerName,
      reputation: state.reputation,
      playerWeaponId: state.playerWeaponId,
      playerArmorId: state.playerArmorId,
      henchmen: state.henchmen,
      playerAvatarUrl: state.playerAvatarUrl,
      playerHealth: state.playerHealth,
      playerMaxHealth: state.playerMaxHealth,
    });

    set({
      combatState,
      gamePhase: 'combat',
    });
  },

  // ==========================================
  // Combat System
  // ==========================================

  playerCombatAction: (action: CombatAction, attackerId?: string, targetId?: string) => {
    const state = get();
    if (!state.combatState || state.combatState.phase === 'finished') return;

    const newCombatState = resolvePlayerAction(state.combatState, action, attackerId, targetId);
    set({ combatState: newCombatState });
  },

  finishCombat: () => {
    const state = get();
    if (!state.combatState) return;

    const rewards = resolveCombatRewards(state.combatState);

    // Apply rewards/penalties
    let newCash = Math.max(0, state.cash + rewards.cashChange);
    let newInventory = [...state.inventory];
    let newHeat = Math.min(100, Math.max(0, state.heat + rewards.heatChange));
    let newRep = Math.min(100, Math.max(0, state.reputation + rewards.reputationChange));
    let newTotalRobberies = state.totalRobberies;
    let newTotalArrests = state.totalArrests;

    // Sync player health from combat
    const playerParticipant = state.combatState.playerTeam.find(p => p.id === 'player');
    let newPlayerHealth = state.playerHealth;
    let newPlayerMaxHealth = state.playerMaxHealth;
    if (playerParticipant) {
      if (playerParticipant.status === 'active') {
        newPlayerHealth = playerParticipant.health;
        newPlayerMaxHealth = playerParticipant.maxHealth;
      } else if (playerParticipant.status === 'dead') {
        newPlayerHealth = 0;
      }
    }

    // Sync henchmen from combat: active → persist health; injured → returnAtDay; dead → remove
    let newHenchmen = [...state.henchmen];
    const currentDay = state.day;
    for (const participant of state.combatState.playerTeam) {
      if (participant.id === 'player') continue;
      const henchman = newHenchmen.find(h => h.id === participant.id);
      if (!henchman) continue;
      if (participant.status === 'active') {
        newHenchmen = newHenchmen.map(h =>
          h.id === participant.id
            ? { ...h, health: participant.health, maxHealth: participant.maxHealth }
            : h
        );
      } else if (participant.status === 'injured') {
        newHenchmen = newHenchmen.map(h =>
          h.id === participant.id
            ? { ...h, status: 'injured' as const, returnAtDay: currentDay + 2, health: 0 }
            : h
        );
        get().addMessage(`${henchman.name} is injured and will return in 2 days.`, 'warning');
      } else if (participant.status === 'dead') {
        newHenchmen = newHenchmen.filter(h => h.id !== participant.id);
        get().addMessage(`${henchman.name} didn't make it.`, 'danger');
      }
    }
    const maxInventory = 100 + newHenchmen.filter(h => h.status === 'active').reduce((s, h) => s + h.carry, 0);

    // Apply product changes from combat rewards
    for (const change of rewards.productChange) {
      if (change.quantity > 0) {
        const existing = newInventory.find(i => i.productId === change.productId);
        if (existing) {
          existing.quantity += change.quantity;
        } else {
          const deal = state.combatState.pendingDeal;
          newInventory.push({
            productId: change.productId,
            quantity: change.quantity,
            avgPurchasePrice: deal?.pricePerUnit || 0,
          });
        }
      } else if (change.quantity < 0) {
        const existing = newInventory.find(i => i.productId === change.productId);
        if (existing) {
          existing.quantity = Math.max(0, existing.quantity + change.quantity);
          if (existing.quantity <= 0) {
            newInventory = newInventory.filter(i => i.productId !== change.productId);
          }
        }
      }
    }

    // Apply gear changes from combat rewards
    let newOwnedWeaponIds = [...state.ownedWeaponIds];
    let newOwnedArmorIds = [...state.ownedArmorIds];
    for (const w of rewards.weaponChange ?? []) {
      if (w.add && !newOwnedWeaponIds.includes(w.weaponId)) {
        newOwnedWeaponIds.push(w.weaponId);
      } else if (!w.add) {
        newOwnedWeaponIds = newOwnedWeaponIds.filter(id => id !== w.weaponId);
      }
    }
    for (const a of rewards.armorChange ?? []) {
      if (a.add && !newOwnedArmorIds.includes(a.armorId)) {
        newOwnedArmorIds.push(a.armorId);
      } else if (!a.add) {
        newOwnedArmorIds = newOwnedArmorIds.filter(id => id !== a.armorId);
      }
    }

    // Track stats
    if (state.combatState.result === 'player_win' && state.combatState.context === 'rob_them') {
      newTotalRobberies++;
    }
    if (state.combatState.context === 'cops' && state.combatState.result === 'enemy_win') {
      newTotalArrests++;
    }

    // Determine message type
    const resultType = state.combatState.result;
    let msgType: 'success' | 'danger' | 'warning' | 'police' = 'success';
    if (resultType === 'enemy_win') {
      msgType = state.combatState.context === 'cops' ? 'police' : 'danger';
    } else if (resultType === 'player_fled' || resultType === 'draw') {
      msgType = 'warning';
    }

    set({
      cash: newCash,
      inventory: newInventory,
      ownedWeaponIds: newOwnedWeaponIds,
      ownedArmorIds: newOwnedArmorIds,
      heat: newHeat,
      reputation: newRep,
      henchmen: newHenchmen,
      maxInventory,
      playerHealth: newPlayerHealth,
      playerMaxHealth: newPlayerMaxHealth,
      combatState: null,
      gamePhase: 'playing',
      currentMeet: null,
      meetChoice: null,
      meetOutcome: null,
      totalRobberies: newTotalRobberies,
      totalArrests: newTotalArrests,
    });

    get().addMessage(rewards.message, msgType);
  },

  // ==========================================
  // Quick Buy/Sell
  // ==========================================
  
  quickBuy: (productId: string, quantity: number, pricePerUnit: number) => {
    const state = get();
    const totalCost = pricePerUnit * quantity;
    const product = PRODUCTS[productId];
    
    if (totalCost > state.cash) {
      get().addMessage(`Not enough cash! Need $${totalCost.toLocaleString()}, have $${state.cash.toLocaleString()}.`, 'warning');
      return;
    }
    
    const currentTotal = getTotalInventoryUnits(state.inventory);
    if (currentTotal + quantity > state.maxInventory) {
      get().addMessage(`Not enough inventory space! ${state.maxInventory - currentTotal} slots available.`, 'warning');
      return;
    }

    const newInventory = [...state.inventory];
    const existing = newInventory.find(i => i.productId === productId);
    if (existing) {
      // Weighted average purchase price
      const totalOldCost = existing.avgPurchasePrice * existing.quantity;
      existing.quantity += quantity;
      existing.avgPurchasePrice = Math.round((totalOldCost + totalCost) / existing.quantity);
    } else {
      newInventory.push({
        productId,
        quantity,
        avgPurchasePrice: pricePerUnit,
      });
    }

    set({
      cash: state.cash - totalCost,
      inventory: newInventory,
      heat: Math.min(100, state.heat + product.heatGenerated * Math.ceil(quantity / 10)),
    });

    get().addMessage(`Bought ${quantity} ${product.name} for $${totalCost.toLocaleString()} ($${pricePerUnit.toLocaleString()}/unit)`, 'success');
  },

  quickSell: (productId: string, quantity: number, pricePerUnit: number) => {
    const state = get();
    const product = PRODUCTS[productId];
    const held = getInventoryQuantity(state.inventory, productId);
    
    if (held < quantity) {
      get().addMessage(`You only have ${held} ${product.name}!`, 'warning');
      return;
    }

    const totalRevenue = pricePerUnit * quantity;
    const newInventory = [...state.inventory];
    const existing = newInventory.find(i => i.productId === productId);
    
    if (existing) {
      const profit = totalRevenue - (existing.avgPurchasePrice * quantity);
      existing.quantity -= quantity;
      
      const filtered = newInventory.filter(i => i.quantity > 0);

      set({
        cash: state.cash + totalRevenue,
        inventory: filtered,
        heat: Math.min(100, state.heat + product.heatGenerated * Math.ceil(quantity / 10)),
        totalProfit: state.totalProfit + Math.max(0, profit),
        totalDeals: state.totalDeals + 1,
        reputation: Math.min(100, state.reputation + 1),
      });

      const profitStr = profit >= 0 ? `+$${profit.toLocaleString()} profit` : `-$${Math.abs(profit).toLocaleString()} loss`;
      get().addMessage(`Sold ${quantity} ${product.name} for $${totalRevenue.toLocaleString()} (${profitStr})`, profit >= 0 ? 'success' : 'warning');
    }
  },

  // ==========================================
  // Gear (weapons / armor)
  // ==========================================

  buyWeapon: (weaponId: string) => {
    const state = get();
    const weapon = WEAPONS[weaponId];
    if (!weapon || weapon.price === 0) return;
    if (state.cash < weapon.price) {
      get().addMessage(`Not enough cash. ${weapon.name} costs $${weapon.price.toLocaleString()}.`, 'warning');
      return;
    }
    set({
      cash: state.cash - weapon.price,
      ownedWeaponIds: [...state.ownedWeaponIds, weaponId],
    });
    get().addMessage(`Bought ${weapon.emoji} ${weapon.name} for $${weapon.price.toLocaleString()}.`, 'success');
  },

  buyArmor: (armorId: string) => {
    const state = get();
    const armor = ARMOR[armorId];
    if (!armor || armor.price === 0) return;
    if (state.cash < armor.price) {
      get().addMessage(`Not enough cash. ${armor.name} costs $${armor.price.toLocaleString()}.`, 'warning');
      return;
    }
    set({
      cash: state.cash - armor.price,
      ownedArmorIds: [...state.ownedArmorIds, armorId],
    });
    get().addMessage(`Bought ${armor.emoji} ${armor.name} for $${armor.price.toLocaleString()}.`, 'success');
  },

  sellWeapon: (weaponId: string) => {
    const state = get();
    if (!isLegalWeapon(weaponId)) {
      get().addMessage('Illegal items can only be sold on the black market.', 'warning');
      return;
    }
    const weapon = WEAPONS[weaponId];
    if (!weapon || weapon.price === 0) return;
    if (ownedCount(state.ownedWeaponIds, weaponId) < 1) {
      get().addMessage(`You don't own ${weapon.name}.`, 'warning');
      return;
    }
    const newOwnedWeaponIds = removeOneCopy(state.ownedWeaponIds, weaponId);
    const ownedNow = ownedCount(newOwnedWeaponIds, weaponId);
    const equippedNow = equippedWeaponCount(state.playerWeaponId, state.henchmen, weaponId);
    let newPlayerWeaponId = state.playerWeaponId;
    let newHenchmen = state.henchmen.map((h) => ({ ...h }));
    let needToUnequip = equippedNow - ownedNow;
    if (needToUnequip > 0 && newPlayerWeaponId === weaponId) {
      newPlayerWeaponId = null;
      needToUnequip--;
    }
    while (needToUnequip > 0) {
      const idx = newHenchmen.findIndex((h) => h.weapon === weaponId);
      if (idx === -1) break;
      newHenchmen[idx] = { ...newHenchmen[idx], weapon: undefined };
      needToUnequip--;
    }
    const refund = Math.floor(weapon.price * 0.5);
    set({
      cash: state.cash + refund,
      ownedWeaponIds: newOwnedWeaponIds,
      playerWeaponId: newPlayerWeaponId,
      henchmen: newHenchmen,
    });
    get().addMessage(`Sold ${weapon.emoji} ${weapon.name} for $${refund.toLocaleString()}.`, 'success');
  },

  sellArmor: (armorId: string) => {
    const state = get();
    if (!isLegalArmor(armorId)) {
      get().addMessage('Illegal items can only be sold on the black market.', 'warning');
      return;
    }
    const armor = ARMOR[armorId];
    if (!armor || armor.price === 0) return;
    if (ownedCount(state.ownedArmorIds, armorId) < 1) {
      get().addMessage(`You don't own ${armor.name}.`, 'warning');
      return;
    }
    const newOwnedArmorIds = removeOneCopy(state.ownedArmorIds, armorId);
    const ownedNow = ownedCount(newOwnedArmorIds, armorId);
    const equippedNow = equippedArmorCount(state.playerArmorId, state.henchmen, armorId);
    let newPlayerArmorId = state.playerArmorId;
    let newHenchmen = state.henchmen.map((h) => ({ ...h }));
    let needToUnequip = equippedNow - ownedNow;
    if (needToUnequip > 0 && newPlayerArmorId === armorId) {
      newPlayerArmorId = null;
      needToUnequip--;
    }
    while (needToUnequip > 0) {
      const idx = newHenchmen.findIndex((h) => h.armor === armorId);
      if (idx === -1) break;
      newHenchmen[idx] = { ...newHenchmen[idx], armor: undefined };
      needToUnequip--;
    }
    const refund = Math.floor(armor.price * 0.5);
    set({
      cash: state.cash + refund,
      ownedArmorIds: newOwnedArmorIds,
      playerArmorId: newPlayerArmorId,
      henchmen: newHenchmen,
    });
    get().addMessage(`Sold ${armor.emoji} ${armor.name} for $${refund.toLocaleString()}.`, 'success');
  },

  equipPlayerWeapon: (weaponId: string | null) => {
    const state = get();
    if (weaponId !== null) {
      const weapon = WEAPONS[weaponId];
      if (!weapon) return;
      const owned = ownedCount(state.ownedWeaponIds, weaponId);
      const equipped = equippedWeaponCount(state.playerWeaponId, state.henchmen, weaponId);
      const playerAlreadyHas = state.playerWeaponId === weaponId;
      if (owned < 1 || (!playerAlreadyHas && equipped >= owned)) {
        get().addMessage(`No spare ${weapon.name} to equip. Buy or unequip one first.`, 'warning');
        return;
      }
    }
    set({ playerWeaponId: weaponId });
    if (weaponId === null) {
      get().addMessage('Weapon unequipped.', 'info');
    } else {
      get().addMessage(`Equipped ${WEAPONS[weaponId].emoji} ${WEAPONS[weaponId].name}.`, 'success');
    }
  },

  equipPlayerArmor: (armorId: string | null) => {
    const state = get();
    if (armorId !== null) {
      const armor = ARMOR[armorId];
      if (!armor) return;
      const owned = ownedCount(state.ownedArmorIds, armorId);
      const equipped = equippedArmorCount(state.playerArmorId, state.henchmen, armorId);
      const playerAlreadyHas = state.playerArmorId === armorId;
      if (owned < 1 || (!playerAlreadyHas && equipped >= owned)) {
        get().addMessage(`No spare ${armor.name} to equip. Buy or unequip one first.`, 'warning');
        return;
      }
    }
    const newMaxHealth = getPlayerMaxHealth(state.reputation, armorId);
    const newHealth = Math.min(state.playerHealth, newMaxHealth);
    set({
      playerArmorId: armorId,
      playerMaxHealth: newMaxHealth,
      playerHealth: newHealth,
    });
    if (armorId === null) {
      get().addMessage('Armor unequipped.', 'info');
    } else {
      get().addMessage(`Equipped ${ARMOR[armorId].emoji} ${ARMOR[armorId].name}.`, 'success');
    }
  },

  // ==========================================
  // Henchmen
  // ==========================================

  hireHenchman: (zoneId: string, templateIndex: number) => {
    const state = get();
    const maxSlots = getMaxHenchmen(state.reputation);
    if (state.henchmen.length >= maxSlots) {
      get().addMessage(`Max crew size is ${maxSlots} (reputation ${state.reputation}).`, 'warning');
      return;
    }
    const pool = getRecruitPool(zoneId);
    const template = pool[templateIndex];
    if (!template) return;
    if (state.cash < template.hireCost) {
      get().addMessage(`Need $${template.hireCost.toLocaleString()} to hire. You have $${state.cash.toLocaleString()}.`, 'warning');
      return;
    }
    const name = pickRecruitName(template);
    const id = `hench-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    const henchman: Henchman = {
      id,
      name,
      strength: template.strength,
      defense: template.defense,
      speed: template.speed,
      loyalty: template.loyaltyStart,
      stealth: 5,
      carry: template.carry,
      health: template.health,
      maxHealth: template.health,
      upkeepCost: template.upkeepCost,
      weapon: undefined,
      armor: undefined,
      isHidden: false,
      status: 'active',
      imageUrl: template.imageUrl ?? undefined,
    };
    const newHenchmen = [...state.henchmen, henchman];
    const maxInventory = 100 + newHenchmen.filter(h => h.status === 'active').reduce((s, h) => s + h.carry, 0);
    set({
      henchmen: newHenchmen,
      cash: state.cash - template.hireCost,
      maxInventory,
    });
    get().addMessage(`Hired ${name} for $${template.hireCost.toLocaleString()}. Upkeep $${template.upkeepCost}/day.`, 'success');
  },

  fireHenchman: (henchmanId: string) => {
    const state = get();
    const henchman = state.henchmen.find(h => h.id === henchmanId);
    if (!henchman) return;
    const newHenchmen = state.henchmen.filter(h => h.id !== henchmanId);
    const maxInventory = 100 + newHenchmen.filter(h => h.status === 'active').reduce((s, h) => s + h.carry, 0);
    set({ henchmen: newHenchmen, maxInventory });
    get().addMessage(`${henchman.name} is no longer on the crew.`, 'info');
  },

  equipHenchmanWeapon: (henchmanId: string, weaponId: string | null) => {
    const state = get();
    const henchman = state.henchmen.find(h => h.id === henchmanId);
    if (!henchman) return;
    if (weaponId !== null) {
      const owned = ownedCount(state.ownedWeaponIds, weaponId);
      const equipped = equippedWeaponCount(state.playerWeaponId, state.henchmen, weaponId);
      const henchmanAlreadyHas = henchman.weapon === weaponId;
      if (owned < 1 || (!henchmanAlreadyHas && equipped >= owned)) {
        get().addMessage(`No spare weapon to equip. Buy or unequip one first.`, 'warning');
        return;
      }
    }
    const newHenchmen = state.henchmen.map(h =>
      h.id === henchmanId ? { ...h, weapon: weaponId ?? undefined } : h
    );
    set({ henchmen: newHenchmen });
    if (weaponId === null) {
      get().addMessage(`${henchman.name}: weapon unequipped.`, 'info');
    } else {
      get().addMessage(`${henchman.name} equipped ${WEAPONS[weaponId].emoji} ${WEAPONS[weaponId].name}.`, 'success');
    }
  },

  equipHenchmanArmor: (henchmanId: string, armorId: string | null) => {
    const state = get();
    const henchman = state.henchmen.find(h => h.id === henchmanId);
    if (!henchman) return;
    if (armorId !== null) {
      const owned = ownedCount(state.ownedArmorIds, armorId);
      const equipped = equippedArmorCount(state.playerArmorId, state.henchmen, armorId);
      const henchmanAlreadyHas = henchman.armor === armorId;
      if (owned < 1 || (!henchmanAlreadyHas && equipped >= owned)) {
        get().addMessage(`No spare armor to equip. Buy or unequip one first.`, 'warning');
        return;
      }
    }
    const newHenchmen = state.henchmen.map(h =>
      h.id === henchmanId ? { ...h, armor: armorId ?? undefined } : h
    );
    set({ henchmen: newHenchmen });
    if (armorId === null) {
      get().addMessage(`${henchman.name}: armor unequipped.`, 'info');
    } else {
      get().addMessage(`${henchman.name} equipped ${ARMOR[armorId].emoji} ${ARMOR[armorId].name}.`, 'success');
    }
  },

  // ==========================================
  // Events
  // ==========================================
  
  dismissEvent: () => {
    const state = get();
    if (state.currentEvent) {
      const changes = state.currentEvent.effect(state);
      set({
        ...changes,
        currentEvent: null,
        gamePhase: 'playing',
      });
    } else {
      set({ gamePhase: 'playing' });
    }
  },

  openAvatarScreen: () => set({ gamePhase: 'avatar' }),
  closeAvatarScreen: () => set({ gamePhase: 'playing' }),
  enterHospital: () => set({ gamePhase: 'hospital' }),
  leaveHospital: () => set({ gamePhase: 'playing' }),

  healAtHospital: (amount: number) => {
    const state = get();
    const maxHp = getPlayerMaxHealth(state.reputation, state.playerArmorId);
    const missing = maxHp - state.playerHealth;
    const healAmount = Math.max(0, Math.min(amount, missing));
    if (healAmount <= 0) {
      get().addMessage('No damage to heal.', 'info');
      return;
    }
    const cost = healAmount * COST_PER_HP;
    if (state.cash < cost) {
      get().addMessage(`Not enough cash. Need $${cost.toLocaleString()} for ${healAmount} HP.`, 'warning');
      return;
    }
    set({
      cash: state.cash - cost,
      playerHealth: Math.min(state.playerHealth + healAmount, maxHp),
      playerMaxHealth: maxHp,
    });
    get().addMessage(`Healed ${healAmount} HP for $${cost.toLocaleString()}.`, 'success');
  },

  useFirstAidKit: () => {
    const state = get();
    if (state.firstAidKits < 1) {
      get().addMessage('No first aid kits.', 'warning');
      return;
    }
    const maxHp = getPlayerMaxHealth(state.reputation, state.playerArmorId);
    if (state.playerHealth >= maxHp) {
      get().addMessage('Already at full health.', 'info');
      return;
    }
    const newHealth = Math.min(state.playerHealth + FIRST_AID_HP, maxHp);
    set({
      firstAidKits: state.firstAidKits - 1,
      playerHealth: newHealth,
      playerMaxHealth: maxHp,
    });
    get().addMessage(`Used first aid kit. Restored to ${newHealth}/${maxHp} HP.`, 'success');
  },

  buyFirstAidKit: () => {
    const state = get();
    if (state.cash < FIRST_AID_KIT_PRICE) {
      get().addMessage(`Need $${FIRST_AID_KIT_PRICE} to buy a first aid kit.`, 'warning');
      return;
    }
    set({
      cash: state.cash - FIRST_AID_KIT_PRICE,
      firstAidKits: state.firstAidKits + 1,
    });
    get().addMessage(`Bought first aid kit for $${FIRST_AID_KIT_PRICE}.`, 'success');
  },

  listOnBlackMarket: (itemKind: 'weapon' | 'armor', itemId: string, askingPrice: number = 0) => {
    const state = get();
    const isWeapon = itemKind === 'weapon';
    const item = isWeapon ? WEAPONS[itemId] : ARMOR[itemId];
    if (!item) return;
    if (isWeapon && isLegalWeapon(itemId)) {
      get().addMessage('Legal items are sold on the regular market.', 'warning');
      return;
    }
    if (!isWeapon && isLegalArmor(itemId)) {
      get().addMessage('Legal items are sold on the regular market.', 'warning');
      return;
    }
    const ownedIds = isWeapon ? state.ownedWeaponIds : state.ownedArmorIds;
    if (ownedCount(ownedIds, itemId) < 1) {
      get().addMessage(`You don't own ${item.name}.`, 'warning');
      return;
    }
    const newOwnedIds = removeOneCopy(ownedIds, itemId);
    const ownedNow = ownedCount(newOwnedIds, itemId);
    const equippedNow = isWeapon
      ? equippedWeaponCount(state.playerWeaponId, state.henchmen, itemId)
      : equippedArmorCount(state.playerArmorId, state.henchmen, itemId);
    let newPlayerWeaponId = state.playerWeaponId;
    let newPlayerArmorId = state.playerArmorId;
    let newHenchmen = state.henchmen.map((h) => ({ ...h }));
    if (ownedNow < equippedNow) {
      if (isWeapon && state.playerWeaponId === itemId) newPlayerWeaponId = null;
      if (!isWeapon && state.playerArmorId === itemId) newPlayerArmorId = null;
      let needToUnequip = equippedNow - ownedNow;
      while (needToUnequip > 0) {
        const idx = newHenchmen.findIndex((h) => (isWeapon ? h.weapon === itemId : h.armor === itemId));
        if (idx === -1) break;
        newHenchmen[idx] = isWeapon
          ? { ...newHenchmen[idx], weapon: undefined }
          : { ...newHenchmen[idx], armor: undefined };
        needToUnequip--;
      }
    }
    const listing: PlayerBlackMarketListing = {
      id: nextListingId(),
      itemKind,
      itemId,
      askingPrice,
      listedAtDay: state.day,
      status: 'listed',
    };
    set({
      ownedWeaponIds: isWeapon ? newOwnedIds : state.ownedWeaponIds,
      ownedArmorIds: isWeapon ? state.ownedArmorIds : newOwnedIds,
      playerWeaponId: isWeapon ? newPlayerWeaponId : state.playerWeaponId,
      playerArmorId: isWeapon ? state.playerArmorId : newPlayerArmorId,
      henchmen: newHenchmen,
      blackMarketListings: [...state.blackMarketListings, listing],
    });
    get().addMessage(`Listed ${item.emoji} ${item.name} on the black market.`, 'success');
    get().generateBlackMarketOffers();
  },

  cancelListing: (listingId: string) => {
    const state = get();
    const listing = state.blackMarketListings.find((l) => l.id === listingId && l.status === 'listed');
    if (!listing) return;
    if (listing.itemKind === 'weapon') {
      set({
        blackMarketListings: state.blackMarketListings.map((l) =>
          l.id === listingId ? { ...l, status: 'cancelled' as const } : l
        ),
        ownedWeaponIds: [...state.ownedWeaponIds, listing.itemId],
      });
    } else {
      set({
        blackMarketListings: state.blackMarketListings.map((l) =>
          l.id === listingId ? { ...l, status: 'cancelled' as const } : l
        ),
        ownedArmorIds: [...state.ownedArmorIds, listing.itemId],
      });
    }
    const item = listing.itemKind === 'weapon' ? WEAPONS[listing.itemId] : ARMOR[listing.itemId];
    get().addMessage(`Cancelled listing for ${item?.name ?? listing.itemId}.`, 'info');
  },

  acceptOffer: (offerId: string) => {
    const state = get();
    const offer = state.blackMarketOffers.find((o) => o.id === offerId && o.status === 'pending');
    if (!offer) return;
    const listing = state.blackMarketListings.find((l) => l.id === offer.listingId && l.status === 'listed');
    if (!listing) return;
    set({
      cash: state.cash + offer.amount,
      blackMarketListings: state.blackMarketListings.map((l) =>
        l.id === offer.listingId ? { ...l, status: 'sold' as const } : l
      ),
      blackMarketOffers: state.blackMarketOffers.map((o) => {
        if (o.id === offerId) return { ...o, status: 'accepted' as const };
        if (o.listingId === offer.listingId && o.status === 'pending') return { ...o, status: 'declined' as const };
        return o;
      }),
    });
    const item = listing.itemKind === 'weapon' ? WEAPONS[listing.itemId] : ARMOR[listing.itemId];
    get().addMessage(`Sold ${item?.name ?? listing.itemId} to ${offer.buyerName} for $${offer.amount.toLocaleString()}.`, 'success');
  },

  declineOffer: (offerId: string) => {
    set((state) => ({
      blackMarketOffers: state.blackMarketOffers.map((o) =>
        o.id === offerId ? { ...o, status: 'declined' as const } : o
      ),
    }));
  },

  generateBlackMarketOffers: () => {
    const state = get();
    const listed = state.blackMarketListings.filter((l) => l.status === 'listed');
    if (listed.length === 0) return;
    const usedNames = new Set(state.blackMarketOffers.map((o) => o.buyerName));
    const newOffers: BlackMarketOffer[] = [];
    for (const listing of listed) {
      if (Math.random() > 0.5) continue;
      const item = listing.itemKind === 'weapon' ? WEAPONS[listing.itemId] : ARMOR[listing.itemId];
      if (!item || item.price === 0) continue;
      const basePrice = listing.askingPrice > 0 ? listing.askingPrice : Math.floor(item.price * 0.65);
      const variance = 0.5 + Math.random() * 0.4;
      const amount = Math.max(1, Math.floor(basePrice * variance));
      newOffers.push({
        id: nextOfferId(),
        listingId: listing.id,
        buyerName: pickBuyerName(usedNames),
        amount,
        offeredAtDay: state.day,
        status: 'pending',
      });
      usedNames.add(newOffers[newOffers.length - 1].buyerName);
    }
    if (newOffers.length > 0) {
      set({ blackMarketOffers: [...state.blackMarketOffers, ...newOffers] });
    }
  },

  // ==========================================
  // Turn Management
  // ==========================================
  
  advanceDay: () => {
    const state = get();
    const newDay = state.day + 1;

    if (newDay > state.maxDays) {
      set({ gamePhase: 'game_over', day: newDay });
      return;
    }

    // Henchman return from injury (Phase 4: will use returnAtDay; for now no-op)
    let henchmen = [...state.henchmen];
    henchmen = henchmen.map(h => {
      if (h.status === 'injured' && h.returnAtDay != null && newDay >= h.returnAtDay) {
        return { ...h, status: 'active' as const, returnAtDay: undefined, health: h.maxHealth };
      }
      return h;
    });

    // Henchman upkeep: deduct for each active; if can't pay, remove lowest-loyalty first
    let cash = state.cash;
    const active = henchmen.filter(h => h.status === 'active').sort((a, b) => a.loyalty - b.loyalty);
    for (const h of active) {
      if (cash >= h.upkeepCost) {
        cash -= h.upkeepCost;
        continue;
      }
      henchmen = henchmen.filter(x => x.id !== h.id);
      get().addMessage(`${h.name} left because you couldn't pay their $${h.upkeepCost}/day upkeep.`, 'warning');
    }

    const maxInventory = 100 + henchmen.filter(h => h.status === 'active').reduce((s, h) => s + h.carry, 0);

    // Natural heat decay
    const newHeat = Math.max(0, state.heat - 2);

    // Generate new deals
    const newDeals = generateDeals(state.currentZone, newHeat);

    // Maybe event
    const event = maybeGetRandomEvent(newHeat);

    set({
      day: newDay,
      heat: newHeat,
      cash,
      henchmen,
      maxInventory,
      currentDeals: newDeals,
      currentEvent: event,
      gamePhase: event ? 'event' : 'playing',
    });

    get().generateBlackMarketOffers();
    get().addMessage(`Day ${newDay}. New deals available.`, 'info');
  },

  // ==========================================
  // Utility
  // ==========================================
  
  addMessage: (text: string, type: 'info' | 'success' | 'danger' | 'warning' | 'police') => {
    const state = get();
    const msg = createMessage(text, type, state.day);
    set({
      messageLog: [...state.messageLog, msg].slice(-50), // Keep last 50 messages
    });
  },
}));
