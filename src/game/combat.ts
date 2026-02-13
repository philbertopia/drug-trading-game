import {
  CombatState,
  CombatParticipant,
  CombatAction,
  CombatLogEntry,
  MeetOutcome,
  DealListing,
  GameState,
  Henchman,
} from './types';
import { ZONES } from './zones';
import { WEAPONS, ARMOR } from './items';

// ============================================
// Combat Engine — $BLACK Drug Warz
// ============================================

// Utility helpers
function rand(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randFloat(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

function chance(percent: number): boolean {
  return Math.random() * 100 < percent;
}

let combatIdCounter = 0;
function uid(): string {
  return `combat-${Date.now()}-${++combatIdCounter}`;
}

function logEntry(text: string, type: CombatLogEntry['type'], turn: number): CombatLogEntry {
  return { id: uid(), text, type, turn };
}

// ============================================
// Combat Initialization
// ============================================

/**
 * Determine combat context from meet outcome
 */
function getCombatContext(outcome: MeetOutcome): CombatState['context'] {
  if (outcome.result === 'fight_cops') return 'cops';
  if (outcome.result === 'player_robs') return 'rob_them';
  if (outcome.result === 'player_robbed') return 'robbed_by';
  return 'mutual'; // rob/rob → fight
}

/**
 * Create player combatant based on game state.
 * Stats scale with reputation and equipped weapon/armor.
 */
function createPlayerCombatant(state: Pick<GameState, 'playerName' | 'reputation' | 'playerWeaponId' | 'playerArmorId' | 'playerAvatarUrl' | 'playerHealth' | 'playerMaxHealth'>): CombatParticipant {
  const repBonus = Math.floor(state.reputation / 10);
  const weapon = state.playerWeaponId ? WEAPONS[state.playerWeaponId] : null;
  const armor = state.playerArmorId ? ARMOR[state.playerArmorId] : null;
  const attackBonus = weapon?.attackBonus ?? 0;
  const defenseBonus = armor?.defenseBonus ?? 0;
  const healthBonus = armor?.healthBonus ?? 0;

  const baseHealth = 100 + repBonus * 5;
  const maxHealth = baseHealth + healthBonus;
  const currentHealth = Math.min(
    state.playerHealth ?? state.playerMaxHealth ?? maxHealth,
    maxHealth
  );
  return {
    id: 'player',
    name: state.playerName,
    isPlayer: true,
    health: currentHealth,
    maxHealth,
    attack: 15 + repBonus * 1 + attackBonus,
    defense: 10 + repBonus * 1 + defenseBonus,
    speed: 12 + repBonus * 1,
    isDefending: false,
    status: 'active',
    imageUrl: state.playerAvatarUrl ?? undefined,
  };
}

/**
 * Create combatant from a henchman (stats + optional weapon/armor).
 */
function createHenchmanCombatant(henchman: Henchman): CombatParticipant {
  const weapon = henchman.weapon ? WEAPONS[henchman.weapon] : null;
  const armor = henchman.armor ? ARMOR[henchman.armor] : null;
  const attackBonus = weapon?.attackBonus ?? 0;
  const defenseBonus = armor?.defenseBonus ?? 0;
  const healthBonus = armor?.healthBonus ?? 0;
  const maxHealth = henchman.maxHealth + healthBonus;
  return {
    id: henchman.id,
    name: henchman.name,
    isPlayer: false,
    health: Math.min(henchman.health + healthBonus, maxHealth),
    maxHealth,
    attack: henchman.strength + attackBonus,
    defense: henchman.defense + defenseBonus,
    speed: henchman.speed,
    isDefending: false,
    status: henchman.status === 'active' ? 'active' : 'injured',
    loyalty: henchman.loyalty,
    imageUrl: henchman.imageUrl ?? undefined,
  };
}

/**
 * Create enemy combatant based on dealer type and zone.
 */
function createEnemyCombatant(deal: DealListing): CombatParticipant {
  const zone = ZONES[deal.zone];
  const difficultyMultiplier =
    zone?.difficulty === 'easy' ? 0.7 :
    zone?.difficulty === 'medium' ? 0.9 :
    zone?.difficulty === 'hard' ? 1.1 :
    zone?.difficulty === 'extreme' ? 1.3 :
    1.5; // nightmare

  if (deal.isPolice) {
    return {
      id: uid(),
      name: `Officer ${deal.dealerName}`,
      isPlayer: false,
      health: Math.round(120 * difficultyMultiplier),
      maxHealth: Math.round(120 * difficultyMultiplier),
      attack: Math.round(18 * difficultyMultiplier),
      defense: Math.round(15 * difficultyMultiplier),
      speed: 14,
      isDefending: false,
      status: 'active',
      imageUrl: '/avatars/cop.png',
    };
  }

  switch (deal.dealerType) {
    case 'shady':
      return {
        id: uid(),
        name: deal.dealerName,
        isPlayer: false,
        health: Math.round(100 * difficultyMultiplier),
        maxHealth: Math.round(100 * difficultyMultiplier),
        attack: Math.round(15 * difficultyMultiplier),
        defense: Math.round(12 * difficultyMultiplier),
        speed: 11,
        isDefending: false,
        status: 'active',
        imageUrl: '/avatars/dealer.png',
      };
    case 'trustworthy':
      return {
        id: uid(),
        name: deal.dealerName,
        isPlayer: false,
        health: Math.round(70 * difficultyMultiplier),
        maxHealth: Math.round(70 * difficultyMultiplier),
        attack: Math.round(10 * difficultyMultiplier),
        defense: Math.round(6 * difficultyMultiplier),
        speed: 9,
        isDefending: false,
        status: 'active',
        imageUrl: '/avatars/dealer.png',
      };
    default:
      return {
        id: uid(),
        name: deal.dealerName,
        isPlayer: false,
        health: Math.round(80 * difficultyMultiplier),
        maxHealth: Math.round(80 * difficultyMultiplier),
        attack: Math.round(12 * difficultyMultiplier),
        defense: Math.round(8 * difficultyMultiplier),
        speed: 10,
        isDefending: false,
        status: 'active',
        imageUrl: '/avatars/dealer.png',
      };
  }
}

const ENEMY_HENCHMAN_NAMES = ['Enforcer', 'Backup', 'Soldier', 'Partner', 'Goon', 'Muscle'];

/**
 * Create enemy soldier/henchman (weaker than boss). Stats at ~0.65-0.75 of boss scale.
 */
function createEnemyHenchman(deal: DealListing, bossName: string, role: 'cop' | 'dealer'): CombatParticipant {
  const zone = ZONES[deal.zone];
  const difficultyMultiplier =
    zone?.difficulty === 'easy' ? 0.7 :
    zone?.difficulty === 'medium' ? 0.9 :
    zone?.difficulty === 'hard' ? 1.1 :
    zone?.difficulty === 'extreme' ? 1.3 :
    1.5;
  const scale = randFloat(0.65, 0.75);
  const name = role === 'cop'
    ? `${bossName}'s Partner`
    : `${ENEMY_HENCHMAN_NAMES[rand(0, ENEMY_HENCHMAN_NAMES.length - 1)]}`;
  const baseHealth = role === 'cop' ? 80 : 55;
  const baseAttack = role === 'cop' ? 12 : 10;
  const baseDefense = role === 'cop' ? 10 : 7;
  const baseSpeed = role === 'cop' ? 12 : 9;
  return {
    id: uid(),
    name,
    isPlayer: false,
    health: Math.round(baseHealth * difficultyMultiplier * scale),
    maxHealth: Math.round(baseHealth * difficultyMultiplier * scale),
    attack: Math.round(baseAttack * difficultyMultiplier * scale),
    defense: Math.round(baseDefense * difficultyMultiplier * scale),
    speed: baseSpeed,
    isDefending: false,
    status: 'active',
    imageUrl: '/henchmen/soldier1.png',
  };
}

/**
 * Initialize combat state from a meet outcome.
 * Builds playerTeam from player + active henchmen.
 */
export function initCombat(
  outcome: MeetOutcome,
  deal: DealListing,
  playerState: Pick<GameState, 'playerName' | 'reputation' | 'playerWeaponId' | 'playerArmorId' | 'henchmen' | 'playerAvatarUrl' | 'playerHealth' | 'playerMaxHealth'>
): CombatState {
  const context = getCombatContext(outcome);
  const player = createPlayerCombatant(playerState);
  const henchmenCombatants = (playerState.henchmen ?? [])
    .filter((h: Henchman) => h.status === 'active')
    .map(createHenchmanCombatant);
  const playerTeam: CombatParticipant[] = [player, ...henchmenCombatants];
  const boss = createEnemyCombatant(deal);
  const zone = ZONES[deal.zone];
  const isCop = deal.isPolice;
  let soldierCount: number;
  if (isCop) {
    soldierCount = rand(0, 2);
  } else {
    switch (deal.dealerType) {
      case 'shady': soldierCount = rand(1, 2); break;
      case 'trustworthy': soldierCount = rand(0, 1); break;
      default: soldierCount = rand(0, 1); break;
    }
  }
  const harderZone = zone?.difficulty === 'hard' || zone?.difficulty === 'extreme' || zone?.difficulty === 'nightmare';
  if (harderZone && soldierCount < 3) soldierCount = Math.min(3, soldierCount + rand(0, 1));
  const soldiers: CombatParticipant[] = [];
  const role = isCop ? 'cop' : 'dealer';
  for (let i = 0; i < soldierCount; i++) {
    soldiers.push(createEnemyHenchman(deal, boss.name, role));
  }
  const enemyTeam: CombatParticipant[] = [boss, ...soldiers];

  const initialLog: CombatLogEntry[] = [];
  let turn = 1;

  // Combat advantage: first strike (use first player and boss only)
  const firstPlayer = playerTeam[0];
  if (context === 'rob_them') {
    const dmg = calculateDamage(firstPlayer, boss);
    boss.health = Math.max(0, boss.health - dmg);
    initialLog.push(logEntry(`You caught ${boss.name} off guard! Sucker punch for ${dmg} damage!`, 'critical', 0));
    if (boss.health <= 0) boss.status = 'dead';
  } else if (context === 'robbed_by') {
    const dmg = calculateDamage(boss, firstPlayer);
    firstPlayer.health = Math.max(0, firstPlayer.health - dmg);
    initialLog.push(logEntry(`${boss.name} hit you before you could react! ${dmg} damage!`, 'critical', 0));
    if (firstPlayer.health <= 0) firstPlayer.status = 'dead';
  } else if (context === 'cops') {
    initialLog.push(logEntry(`POLICE! "${boss.name}" draws their weapon — "FREEZE!"`, 'info', 0));
  } else {
    initialLog.push(logEntry(`Both sides draw weapons! It's on!`, 'info', 0));
  }

  const anyPlayerAlive = playerTeam.some(p => p.status === 'active');
  const enemyDead = enemyTeam.every(e => e.status === 'dead');

  const combatState: CombatState = {
    turn,
    maxTurns: 10,
    turnTimeLimit: 30,
    turnStartTime: Date.now(),
    playerTeam,
    enemyTeam,
    combatLog: initialLog,
    phase: !anyPlayerAlive ? 'finished' : enemyDead ? 'finished' : 'player_turn',
    result: !anyPlayerAlive ? 'enemy_win' : enemyDead ? 'player_win' : 'pending',
    context,
    pendingMeetOutcome: outcome,
    pendingDeal: deal,
    activeActorId: null,
    selectedTargetId: null,
    playerActedThisRound: [],
  };

  return combatState;
}

// ============================================
// Damage Calculation
// ============================================

/**
 * Calculate damage: attacker.attack - (defender.defense * 0.5)
 * Defending halves incoming damage. 20% RNG variance. Min 1.
 */
export function calculateDamage(attacker: CombatParticipant, defender: CombatParticipant): number {
  const baseDamage = attacker.attack - (defender.defense * 0.5);
  const variance = randFloat(0.8, 1.2); // 20% variance
  let damage = Math.round(baseDamage * variance);

  // If defender is defending, halve incoming damage
  if (defender.isDefending) {
    damage = Math.round(damage * 0.5);
  }

  // Minimum 1 damage
  return Math.max(1, damage);
}

// ============================================
// Flee Attempt
// ============================================

/**
 * Attempt to flee combat.
 * Chance = (runner.speed / avg opponent speed) * 40 + 10
 * Cops get a bonus to prevent fleeing.
 */
export function attemptFlee(
  runner: CombatParticipant,
  opponents: CombatParticipant[],
  isCops: boolean
): boolean {
  const activeOpponents = opponents.filter(o => o.status === 'active');
  if (activeOpponents.length === 0) return true;

  const avgEnemySpeed = activeOpponents.reduce((s, o) => s + o.speed, 0) / activeOpponents.length;
  let fleeChance = (runner.speed / avgEnemySpeed) * 40 + 10;

  // Cops are harder to escape
  if (isCops) {
    fleeChance -= 20;
  }

  // Low health makes you desperate (slight bonus)
  if (runner.health < runner.maxHealth * 0.3) {
    fleeChance += 10;
  }

  return chance(Math.min(85, Math.max(10, fleeChance)));
}

// ============================================
// AI Enemy Actions
// ============================================

/**
 * AI decides what to do based on combat state.
 */
export function getEnemyAction(combatState: CombatState): CombatAction {
  const enemy = combatState.enemyTeam.find(e => e.status === 'active');
  if (!enemy) return 'attack';

  const healthPercent = enemy.health / enemy.maxHealth;
  const isCops = combatState.context === 'cops';

  // Cops never run
  if (isCops) {
    // Defend if hurt, otherwise attack
    if (healthPercent < 0.3 && chance(40)) return 'defend';
    return 'attack';
  }

  // Low health: might try to run
  if (healthPercent < 0.25 && chance(50)) return 'run';
  if (healthPercent < 0.15 && chance(70)) return 'run';

  // Medium health: might defend
  if (healthPercent < 0.5 && chance(30)) return 'defend';

  // Default: attack
  return 'attack';
}

// ============================================
// Turn Resolution
// ============================================

/**
 * Resolve one player-team member's action. If more player-side haven't acted this round,
 * stay in player_turn; else run full enemy phase (each enemy acts once), then next round.
 */
export function resolvePlayerAction(
  state: CombatState,
  playerAction: CombatAction,
  attackerId?: string,
  targetId?: string
): CombatState {
  const newState: CombatState = {
    ...state,
    playerTeam: state.playerTeam.map(p => ({ ...p })),
    enemyTeam: state.enemyTeam.map(e => ({ ...e })),
    combatLog: [...state.combatLog],
    activeActorId: attackerId ?? null,
    selectedTargetId: targetId ?? null,
    playerActedThisRound: [...(state.playerActedThisRound ?? [])],
  };

  const attacker = attackerId
    ? newState.playerTeam.find(p => p.id === attackerId && p.status === 'active')
    : newState.playerTeam.find(p => p.status === 'active');
  const targetEnemy = targetId
    ? newState.enemyTeam.find(e => e.id === targetId && e.status === 'active')
    : newState.enemyTeam.find(e => e.status === 'active');

  if (!attacker) {
    return checkCombatEnd(newState);
  }
  if (playerAction === 'attack' && !targetEnemy) {
    return checkCombatEnd(newState);
  }

  // Reset defending for all
  newState.playerTeam.forEach(p => { p.isDefending = false; });
  newState.enemyTeam.forEach(e => { e.isDefending = false; });

  const turn = newState.turn;
  const actorName = attacker.isPlayer ? 'You' : attacker.name;

  // --- Player-team action ---
  switch (playerAction) {
    case 'attack': {
      if (!targetEnemy) break;
      const isHenchman = attacker.id !== 'player' && attacker.loyalty != null;
      const hesitated = isHenchman && !chance(attacker.loyalty!);
      if (hesitated) {
        newState.combatLog.push(logEntry(`${attacker.name} hesitated!`, 'info', turn));
        break;
      }
      const dmg = calculateDamage(attacker, targetEnemy);
      targetEnemy.health = Math.max(0, targetEnemy.health - dmg);
      const isCrit = dmg > attacker.attack * 1.1;
      newState.combatLog.push(
        logEntry(
          `${actorName} ${isCrit ? 'landed a CRITICAL hit on' : 'hit'} ${targetEnemy.name} for ${dmg} damage!${targetEnemy.health <= 0 ? ' KNOCKOUT!' : ''}`,
          isCrit ? 'critical' : 'damage',
          turn
        )
      );
      if (targetEnemy.health <= 0) targetEnemy.status = 'dead';
      break;
    }
    case 'defend': {
      attacker.isDefending = true;
      newState.combatLog.push(
        logEntry(attacker.isPlayer ? `You brace for impact. Defense up!` : `${attacker.name} takes a defensive stance!`, 'defend', turn)
      );
      break;
    }
    case 'run': {
      const escaped = attemptFlee(attacker, newState.enemyTeam, newState.context === 'cops');
      if (escaped) {
        newState.playerTeam.forEach(p => { p.status = 'fled'; });
        newState.combatLog.push(logEntry(`Your crew escaped!`, 'flee', turn));
        newState.phase = 'finished';
        newState.result = 'player_fled';
        return newState;
      }
      newState.combatLog.push(
        logEntry(
          newState.context === 'cops'
            ? `The cops blocked your escape! "You're not going anywhere!"`
            : `${targetEnemy?.name ?? newState.enemyTeam[0]?.name ?? 'They'} cut off your escape route! Can't run!`,
          'info',
          turn
        )
      );
      break;
    }
  }

  // Mark this actor as having acted this round
  const actedSet = new Set(newState.playerActedThisRound);
  actedSet.add(attacker.id);
  newState.playerActedThisRound = [...actedSet];

  // If all enemies are down (or fled), end combat immediately — don't wait for rest of round
  const enemyAlive = newState.enemyTeam.some(e => e.status === 'active');
  const enemyFled = newState.enemyTeam.some(e => e.status === 'fled');
  const playerAlive = newState.playerTeam.some(p => p.status === 'active');
  if (!enemyAlive || enemyFled) {
    if (playerAlive) {
      newState.phase = 'finished';
      newState.result = 'player_win';
      const enemy = newState.enemyTeam[0];
      newState.combatLog.push(
        logEntry(enemy?.status === 'fled' ? `${enemy?.name || 'Enemy'} ran away! You win!` : `${newState.enemyTeam[0]?.name || 'Enemy'} is down! You win!`, 'info', turn)
      );
      return newState;
    }
    return checkCombatEnd(newState);
  }
  if (!playerAlive && !newState.playerTeam.some(p => p.status === 'fled')) {
    newState.phase = 'finished';
    newState.result = 'enemy_win';
    newState.combatLog.push(logEntry(`You've been defeated...`, 'info', turn));
    return newState;
  }

  const activePlayerIds = newState.playerTeam.filter(p => p.status === 'active').map(p => p.id);
  const allPlayerActed = activePlayerIds.every(id => newState.playerActedThisRound.includes(id));

  if (!allPlayerActed) {
    newState.phase = 'player_turn';
    return newState;
  }

  // --- Enemy phase: each active enemy acts once ---
  newState.combatLog.push(logEntry('— Enemy Turn —', 'info', turn));
  const activeEnemies = newState.enemyTeam.filter(e => e.status === 'active');
  const activePlayers = newState.playerTeam.filter(p => p.status === 'active');

  for (const enemyActor of activeEnemies) {
    if (activePlayers.every(p => p.status !== 'active')) break;
    const livePlayers = newState.playerTeam.filter(p => p.status === 'active');
    const playerTarget = livePlayers[Math.floor(Math.random() * livePlayers.length)];
    if (!playerTarget) break;
    const enemyAction = getEnemyAction(newState);
    switch (enemyAction) {
      case 'attack': {
        const dmg = calculateDamage(enemyActor, playerTarget);
        playerTarget.health = Math.max(0, playerTarget.health - dmg);
        const isCrit = dmg > enemyActor.attack * 1.1;
        newState.combatLog.push(
          logEntry(
            `${enemyActor.name} ${isCrit ? 'landed a CRITICAL hit' : 'attacks'} ${playerTarget.name} for ${dmg} damage!${playerTarget.health <= 0 ? ' Down!' : ''}`,
            isCrit ? 'critical' : 'damage',
            turn
          )
        );
        if (playerTarget.health <= 0) {
          playerTarget.status = playerTarget.id === 'player' ? 'dead' : 'injured';
        }
        break;
      }
      case 'defend': {
        enemyActor.isDefending = true;
        newState.combatLog.push(logEntry(`${enemyActor.name} takes a defensive stance.`, 'defend', turn));
        break;
      }
      case 'run': {
        const escaped = attemptFlee(enemyActor, newState.playerTeam, false);
        if (escaped) {
          enemyActor.status = 'fled';
          newState.combatLog.push(logEntry(`${enemyActor.name} fled the fight!`, 'flee', turn));
        } else {
          newState.combatLog.push(logEntry(`${enemyActor.name} tried to run but you blocked them!`, 'info', turn));
        }
        break;
      }
    }
  }

  newState.turn += 1;
  newState.turnStartTime = Date.now();
  newState.playerActedThisRound = [];
  newState.phase = 'player_turn';
  return checkCombatEnd(newState);
}

// ============================================
// End Condition Check
// ============================================

/**
 * Check if combat should end and set result.
 */
export function checkCombatEnd(state: CombatState): CombatState {
  const newState = { ...state };
  const playerAlive = newState.playerTeam.some(p => p.status === 'active');
  const enemyAlive = newState.enemyTeam.some(e => e.status === 'active');
  const playerFled = newState.playerTeam.some(p => p.status === 'fled');
  const enemyFled = newState.enemyTeam.some(e => e.status === 'fled');

  if (!playerAlive && !playerFled) {
    newState.phase = 'finished';
    newState.result = 'enemy_win';
    newState.combatLog.push(logEntry(`You've been defeated...`, 'info', newState.turn));
  } else if ((!enemyAlive || enemyFled) && playerAlive) {
    // Enemy is out of the fight (dead or fled) and player is still in → player wins
    newState.phase = 'finished';
    newState.result = 'player_win';
    const enemy = newState.enemyTeam[0];
    if (enemy?.status === 'fled') {
      newState.combatLog.push(logEntry(`${enemy.name} ran away! You win by default.`, 'info', newState.turn));
    } else {
      newState.combatLog.push(logEntry(`${newState.enemyTeam[0]?.name || 'Enemy'} is down! You win!`, 'info', newState.turn));
    }
  } else if (playerFled) {
    newState.phase = 'finished';
    newState.result = 'player_fled';
  } else if (newState.turn > newState.maxTurns) {
    newState.phase = 'finished';
    newState.result = 'draw';
    newState.combatLog.push(logEntry(`Both sides back off. It's a draw.`, 'info', newState.turn));
  } else {
    newState.phase = 'player_turn';
  }

  return newState;
}

// ============================================
// Combat Rewards / Penalties
// ============================================

export interface CombatRewards {
  cashChange: number;
  productChange: { productId: string; quantity: number }[];
  weaponChange?: { weaponId: string; add: boolean }[];
  armorChange?: { armorId: string; add: boolean }[];
  heatChange: number;
  reputationChange: number;
  message: string;
}

/**
 * Determine what the player gains/loses based on combat result.
 */
export function resolveCombatRewards(
  combatState: CombatState,
): CombatRewards {
  const outcome = combatState.pendingMeetOutcome;
  const deal = combatState.pendingDeal;
  if (!outcome) {
    return { cashChange: 0, productChange: [], heatChange: 0, reputationChange: 0, message: '' };
  }

  // Gear deal: on player_win grant weapon/armor from outcome; otherwise no gear
  const gearOnWin = (deal?.dealKind === 'weapon' || deal?.dealKind === 'armor')
    ? {
        weaponChange: outcome.weaponChange,
        armorChange: outcome.armorChange,
      }
    : {};

  switch (combatState.result) {
    case 'player_win': {
      return {
        cashChange: Math.abs(outcome.cashChange),
        productChange: (outcome.productChange ?? []).map(pc => ({
          productId: pc.productId,
          quantity: Math.abs(pc.quantity),
        })),
        ...gearOnWin,
        heatChange: outcome.heatChange + 5,
        reputationChange: Math.abs(outcome.reputationChange) + 5,
        message: combatState.context === 'cops'
          ? 'You fought off the cops and escaped with everything!'
          : `You beat ${combatState.enemyTeam[0]?.name || 'them'} down and took what's yours!`,
      };
    }

    case 'enemy_win': {
      const cashLoss = Math.abs(outcome.cashChange) > 0
        ? -Math.abs(outcome.cashChange)
        : -rand(500, 2000);
      return {
        cashChange: cashLoss,
        productChange: (outcome.productChange ?? []).map(pc => ({
          productId: pc.productId,
          quantity: -Math.abs(pc.quantity),
        })),
        heatChange: outcome.heatChange,
        reputationChange: -5,
        message: combatState.context === 'cops'
          ? 'The cops took you down. Lost your stash and had to pay bail.'
          : `${combatState.enemyTeam[0]?.name || 'They'} knocked you out cold. Woke up with empty pockets.`,
      };
    }

    case 'player_fled': {
      const cashLoss = -Math.round(Math.abs(outcome.cashChange) * 0.3);
      return {
        cashChange: cashLoss,
        productChange: (outcome.productChange ?? []).map(pc => ({
          productId: pc.productId,
          quantity: -Math.round(Math.abs(pc.quantity) * 0.2),
        })).filter(pc => pc.quantity !== 0),
        heatChange: Math.round(outcome.heatChange * 0.5),
        reputationChange: -2,
        message: combatState.context === 'cops'
          ? 'You barely escaped the cops. Dropped some stuff on the way out.'
          : `You ran from ${combatState.enemyTeam[0]?.name || 'the fight'}. Lost a little in the scramble.`,
      };
    }

    case 'draw': {
      return {
        cashChange: -rand(100, 500),
        productChange: [],
        heatChange: Math.round(outcome.heatChange * 0.7),
        reputationChange: 0,
        message: 'Both sides backed off. Nobody won, but at least you\'re alive.',
      };
    }

    default:
      return { cashChange: 0, productChange: [], heatChange: 0, reputationChange: 0, message: '' };
  }
}
