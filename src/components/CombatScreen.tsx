'use client';

import { useEffect, useRef, useState } from 'react';
import { useGameStore } from '@/game/store';
import { PRODUCTS } from '@/game/products';
import { WEAPONS, ARMOR } from '@/game/items';
import { CombatParticipant } from '@/game/types';
import { resolveCombatRewards } from '@/game/combat';

// ============================================
// Combat Card (Avatar or Henchman)
// ============================================
function CombatCard({
  participant,
  side,
  isSelected,
  onClick,
  label,
  draggable,
  onDragStart,
  onDragEndCallback,
  onDragOver,
  onDragLeave,
  onDrop,
  isDropTarget,
}: {
  participant: CombatParticipant;
  side: 'player' | 'enemy';
  isSelected: boolean;
  onClick: () => void;
  label: 'Avatar' | 'Henchman';
  draggable?: boolean;
  onDragStart?: (e: React.DragEvent) => void;
  onDragEndCallback?: () => void;
  onDragOver?: (e: React.DragEvent) => void;
  onDragLeave?: () => void;
  onDrop?: (e: React.DragEvent) => void;
  isDropTarget?: boolean;
}) {
  const [isDragging, setIsDragging] = useState(false);
  const percent = Math.max(0, (participant.health / participant.maxHealth) * 100);
  const barColor =
    percent > 60 ? (side === 'player' ? '#22c55e' : '#b91c1c') :
    percent > 30 ? '#ea580c' : '#dc2626';

  const statusLabel =
    participant.status === 'dead' ? 'KO' :
    participant.status === 'fled' ? 'FLED' :
    participant.status === 'injured' ? 'Injured' : null;

  const canClick = participant.status === 'active' && onClick;
  const canDrag = side === 'player' && participant.status === 'active' && draggable;
  const canDrop = side === 'enemy' && participant.status === 'active';

  const cardBg = side === 'player'
    ? 'bg-[#166534]/30 border-[#22c55e]/50' // green
    : 'bg-neutral-700/40 border-neutral-500/50'; // gray

  const handleDragStart = (e: React.DragEvent) => {
    if (!canDrag || !onDragStart) return;
    e.dataTransfer.setData('text/plain', participant.id);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('attackerId', participant.id);
    setIsDragging(true);
    onDragStart(e);
    // Optional: semi-transparent drag image
    if (e.currentTarget instanceof HTMLElement) {
      const rect = e.currentTarget.getBoundingClientRect();
      e.dataTransfer.setDragImage(e.currentTarget, rect.width / 2, rect.height / 2);
    }
  };

  const handleDragEnd = () => {
    setIsDragging(false);
    onDragEndCallback?.();
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={canClick ? onClick : undefined}
      onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && canClick) onClick(); }}
      draggable={canDrag}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragOver={canDrop ? (e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; onDragOver?.(e); } : undefined}
      onDragLeave={canDrop ? onDragLeave : undefined}
      onDrop={canDrop ? (e) => { e.preventDefault(); onDrop?.(e); } : undefined}
      className={`relative w-full text-left rounded-xl border-2 p-3 transition-all duration-200 select-none
        ${participant.status !== 'active' ? 'opacity-60 cursor-default' : canClick || canDrop ? 'cursor-pointer hover:scale-[1.02]' : ''}
        ${cardBg}
        ${isDragging ? 'opacity-50 scale-95' : ''}
        ${isDropTarget ? 'ring-2 ring-amber-400 ring-offset-2 ring-offset-[#0f172a] bg-amber-500/20' : ''}
        ${isSelected ? (side === 'player' ? 'ring-2 ring-[#39ff14] ring-offset-2 ring-offset-[#0f172a] shadow-lg shadow-[#39ff14]/20' : 'ring-2 ring-red-400 ring-offset-2 ring-offset-[#0f172a] shadow-lg shadow-red-500/20') : ''}`}
    >
      {/* Starburst / selected badge */}
      {isSelected && (
        <div className={`absolute -top-0.5 -right-0.5 w-6 h-6 flex items-center justify-center text-sm
          ${side === 'player' ? 'text-[#f97316]' : 'text-white'}`}>
          <span className="drop-shadow">✦</span>
        </div>
      )}

      {participant.imageUrl ? (
        <div className="w-10 h-10 rounded-lg overflow-hidden bg-black/30 mb-1.5 flex-shrink-0">
          <img src={participant.imageUrl} alt="" className="w-full h-full object-cover" />
        </div>
      ) : (
        <div className="w-10 h-10 rounded-lg bg-neutral-600/50 flex items-center justify-center text-neutral-400 text-xs font-bold mb-1.5">
          {participant.name.slice(0, 2).toUpperCase()}
        </div>
      )}
      <div className="text-[10px] uppercase tracking-wider text-neutral-400 mb-1">{label}</div>
      <div className={`font-bold text-sm truncate ${side === 'player' ? 'text-[#39ff14]' : 'text-red-200'}`}>
        {participant.name}
      </div>
      {statusLabel && (
        <div className="text-[10px] mt-0.5 text-amber-400 font-medium">{statusLabel}</div>
      )}
      {participant.isDefending && participant.status === 'active' && (
        <div className="text-[10px] text-blue-400 mt-0.5">Defending</div>
      )}

      {/* HP bar on card */}
      <div className="mt-2 w-full bg-black/40 rounded-full h-2 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${percent}%`, backgroundColor: barColor }}
        />
      </div>
      <div className="flex justify-between mt-1 text-[10px] text-neutral-500">
        <span>HP {participant.health}/{participant.maxHealth}</span>
      </div>
      <div className="flex gap-2 mt-1.5 text-[10px] text-neutral-500">
        <span>ATK {participant.attack}</span>
        <span>DEF {participant.defense}</span>
        <span>SPD {participant.speed}</span>
      </div>
      {canDrag && (
        <div className="absolute bottom-2 right-2 text-[9px] text-neutral-500">Drag to attack</div>
      )}
    </div>
  );
}

// ============================================
// Turn Timer Component
// ============================================
function TurnTimer({ startTime, limit, onExpire }: { startTime: number; limit: number; onExpire: () => void }) {
  const [remaining, setRemaining] = useState(limit);

  useEffect(() => {
    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      const left = Math.max(0, limit - elapsed);
      setRemaining(left);
      if (left <= 0) {
        onExpire();
      }
    }, 200);
    return () => clearInterval(interval);
  }, [startTime, limit, onExpire]);

  const percent = (remaining / limit) * 100;
  const color = remaining > 15 ? '#39ff14' : remaining > 7 ? '#f97316' : '#ef4444';

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-neutral-500">TIMER</span>
      <div className="flex-1 bg-[#1a1a1a] rounded-full h-1.5 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-200"
          style={{ width: `${percent}%`, backgroundColor: color }}
        />
      </div>
      <span className="text-sm font-bold font-mono" style={{ color }}>
        {remaining}s
      </span>
    </div>
  );
}

// ============================================
// Main Combat Screen
// ============================================
export default function CombatScreen() {
  const { combatState, playerCombatAction, finishCombat } = useGameStore();
  const logRef = useRef<HTMLDivElement>(null);
  const [actionLock, setActionLock] = useState(false);
  const [selectedAttackerId, setSelectedAttackerId] = useState<string | null>(null);
  const [selectedTargetId, setSelectedTargetId] = useState<string | null>(null);
  const [showHitFlash, setShowHitFlash] = useState(false);
  const [dragOverEnemyId, setDragOverEnemyId] = useState<string | null>(null);

  const activePlayerTeam = combatState?.playerTeam.filter(p => p.status === 'active') ?? [];
  const activeEnemyTeam = combatState?.enemyTeam.filter(e => e.status === 'active') ?? [];
  const actedThisRound = combatState?.playerActedThisRound ?? [];
  const currentActor = activePlayerTeam.find(p => !actedThisRound.includes(p.id)) ?? activePlayerTeam[0];
  const currentActorId = currentActor?.id ?? null;
  const singlePlayer = activePlayerTeam.length <= 1;
  const singleEnemy = activeEnemyTeam.length <= 1;

  // Auto-select current actor and keep target valid
  useEffect(() => {
    if (!combatState || combatState.phase === 'finished') return;
    if (currentActorId && selectedAttackerId !== currentActorId) {
      setSelectedAttackerId(currentActorId);
    }
    if (activeEnemyTeam.length === 1 && selectedTargetId !== activeEnemyTeam[0].id) {
      setSelectedTargetId(activeEnemyTeam[0].id);
    } else if (activeEnemyTeam.length > 1 && !activeEnemyTeam.some(e => e.id === selectedTargetId)) {
      setSelectedTargetId(activeEnemyTeam[0]?.id ?? null);
    }
  }, [combatState?.turn, combatState?.playerActedThisRound, currentActorId, activeEnemyTeam, selectedAttackerId, selectedTargetId]);

  // Auto-scroll combat log
  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [combatState?.combatLog]);

  // Show HIT! flash when latest log entry is damage/critical
  useEffect(() => {
    if (!combatState?.combatLog.length) return;
    const last = combatState.combatLog[combatState.combatLog.length - 1];
    if (last.type === 'damage' || last.type === 'critical') {
      setShowHitFlash(true);
      const t = setTimeout(() => setShowHitFlash(false), 1500);
      return () => clearTimeout(t);
    }
  }, [combatState?.combatLog]);

  // Reset action lock when it's still player turn (next actor in same round or new turn)
  useEffect(() => {
    if (combatState?.phase === 'player_turn') setActionLock(false);
  }, [combatState?.phase, combatState?.playerActedThisRound, combatState?.turn]);

  if (!combatState) return null;

  const isFinished = combatState.phase === 'finished';
  const player = combatState.playerTeam[0];
  const boss = combatState.enemyTeam[0];

  const handleAction = (action: 'attack' | 'defend' | 'run') => {
    if (actionLock || isFinished) return;
    const attackerId = currentActorId ?? selectedAttackerId ?? activePlayerTeam[0]?.id;
    if (attackerId !== currentActorId) return;
    const targetId = action === 'attack' ? (selectedTargetId ?? activeEnemyTeam[0]?.id) : undefined;
    if (action === 'attack' && !targetId) return;
    if (!attackerId) return;
    setActionLock(true);
    playerCombatAction(action, attackerId, targetId);
  };

  const handleDropAttack = (attackerId: string, targetId: string) => {
    if (actionLock || isFinished) return;
    if (attackerId !== currentActorId) return;
    setDragOverEnemyId(null);
    setActionLock(true);
    playerCombatAction('attack', attackerId, targetId);
  };

  const handleTimerExpire = () => {
    if (!actionLock && !isFinished) {
      handleAction('attack'); // Auto-attack when timer runs out
    }
  };

  // ===============================
  // COMBAT RESULT SCREEN
  // ===============================
  if (isFinished) {
    const rewards = resolveCombatRewards(combatState);
    const resultConfig = {
      player_win: { emoji: '🏆', title: 'VICTORY!', color: '#39ff14', subtitle: 'The fight is over. You won.', buttonText: 'Claim victory & continue' },
      enemy_win: { emoji: '💀', title: 'DEFEATED', color: '#ef4444', subtitle: 'You lost the fight.', buttonText: 'Continue' },
      player_fled: { emoji: '🏃', title: 'ESCAPED', color: '#3b82f6', subtitle: 'You fled the battle.', buttonText: 'Continue' },
      draw: { emoji: '🤝', title: 'DRAW', color: '#f97316', subtitle: 'Both sides backed off.', buttonText: 'Continue' },
      pending: { emoji: '?', title: '???', color: '#737373', subtitle: '', buttonText: 'Continue' },
    };

    const config = resultConfig[combatState.result];

    return (
      <div className="animate-fade-in max-w-lg mx-auto">
        <div className="bg-[#141414] border border-[#2a2a2a] rounded-lg p-6">
          {/* Result Banner */}
          <div className="text-center mb-6">
            <div className="text-5xl mb-3">{config.emoji}</div>
            <h2 className="text-3xl font-bold mb-1" style={{ color: config.color }}>
              {config.title}
            </h2>
            <p className="text-neutral-500 text-sm">{config.subtitle}</p>
            {combatState.context === 'cops' && (
              <p className="text-blue-400 text-xs mt-1">vs Police</p>
            )}
          </div>

          {/* Combat Summary */}
          <div className="bg-[#0a0a0a] rounded-lg p-4 mb-4 border border-[#2a2a2a]">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-neutral-500">Your HP</span>
              <span className={player.health > 0 ? 'text-[#39ff14]' : 'text-red-400'}>
                {player.health}/{player.maxHealth}
              </span>
            </div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-neutral-500">{combatState.enemyTeam.length > 1 ? 'Boss' : 'Enemy'}: {boss.name}</span>
              <span className={boss.health > 0 ? 'text-red-400' : 'text-[#39ff14]'}>
                {boss.health}/{boss.maxHealth}
              </span>
            </div>
            {combatState.enemyTeam.length > 1 && (
              <div className="flex justify-between text-sm mb-2 text-neutral-500">
                <span>Enemy crew</span>
                <span>{combatState.enemyTeam.filter(e => e.status !== 'active').length}/{combatState.enemyTeam.length} down</span>
              </div>
            )}
            <div className="flex justify-between text-sm">
              <span className="text-neutral-500">Turns</span>
              <span className="text-neutral-300">{combatState.turn - 1}</span>
            </div>
          </div>

          {/* Rewards/Penalties */}
          <div className="space-y-2 mb-6">
            <h3 className="text-neutral-400 text-xs uppercase tracking-wider">Results</h3>
            <p className="text-neutral-300 text-sm">{rewards.message}</p>
            
            {rewards.cashChange !== 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-neutral-500">Cash</span>
                <span className={rewards.cashChange > 0 ? 'text-[#39ff14] font-bold' : 'text-red-400 font-bold'}>
                  {rewards.cashChange > 0 ? '+' : ''}${Math.abs(rewards.cashChange).toLocaleString()}
                </span>
              </div>
            )}
            {rewards.productChange.map((pc, i) => (
              <div key={`p-${i}`} className="flex justify-between text-sm">
                <span className="text-neutral-500">{PRODUCTS[pc.productId]?.name || pc.productId}</span>
                <span className={pc.quantity > 0 ? 'text-[#39ff14] font-bold' : 'text-red-400 font-bold'}>
                  {pc.quantity > 0 ? '+' : ''}{pc.quantity} units
                </span>
              </div>
            ))}
            {(rewards.weaponChange ?? []).filter(w => w.add).map((w, i) => (
              <div key={`w-${i}`} className="flex justify-between text-sm">
                <span className="text-neutral-500">{WEAPONS[w.weaponId]?.name || w.weaponId}</span>
                <span className="text-[#39ff14] font-bold">+1</span>
              </div>
            ))}
            {(rewards.armorChange ?? []).filter(a => a.add).map((a, i) => (
              <div key={`a-${i}`} className="flex justify-between text-sm">
                <span className="text-neutral-500">{ARMOR[a.armorId]?.name || a.armorId}</span>
                <span className="text-[#39ff14] font-bold">+1</span>
              </div>
            ))}
            {rewards.heatChange !== 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-neutral-500">Heat</span>
                <span className="text-[#f97316] font-bold">+{rewards.heatChange}</span>
              </div>
            )}
            {rewards.reputationChange !== 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-neutral-500">Reputation</span>
                <span className={rewards.reputationChange > 0 ? 'text-[#a855f7] font-bold' : 'text-red-400 font-bold'}>
                  {rewards.reputationChange > 0 ? '+' : ''}{rewards.reputationChange}
                </span>
              </div>
            )}
          </div>

          <button
            onClick={finishCombat}
            className="w-full py-3 rounded-lg font-bold uppercase tracking-wider
                       bg-[#39ff14]/10 border border-[#39ff14]/30 text-[#39ff14]
                       hover:bg-[#39ff14]/20 transition-all glow-green"
          >
            {config.buttonText}
          </button>
        </div>
      </div>
    );
  }

  // ===============================
  // ACTIVE COMBAT — Card-based (two sides, attack each other's cards)
  // ===============================
  const logTypeColors: Record<string, string> = {
    damage: '#ef4444',
    defend: '#3b82f6',
    flee: '#f97316',
    info: '#94a3b8',
    critical: '#fbbf24',
  };

  return (
    <div className="animate-fade-in max-w-4xl mx-auto">
      <div className="bg-[#0f172a] border border-[#334155] rounded-xl p-4 md:p-6">
        {/* Title row */}
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[#e2e8f0] font-bold text-lg uppercase tracking-wider">
            {combatState.context === 'cops' ? '🚔 Combat' : '💥 Combat'}
          </h2>
          <div className="flex items-center gap-3">
            <span className="text-neutral-400 text-sm">Turn <span className="font-bold text-[#e2e8f0]">{combatState.turn}</span></span>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-neutral-500">⏱</span>
              <TurnTimer
                startTime={combatState.turnStartTime}
                limit={combatState.turnTimeLimit}
                onExpire={handleTimerExpire}
              />
            </div>
          </div>
        </div>

        {/* Two columns: Your cards (left) | Center HIT! | Enemy cards (right) */}
        <div className="flex items-stretch gap-2 md:gap-4 min-h-[220px]">
          {/* YOUR CARDS — left */}
          <div className="flex-1 min-w-0 flex flex-col gap-2">
            <div className="text-[10px] uppercase tracking-wider text-[#39ff14]/80 mb-0.5 flex items-center justify-between">
              <span>Your side</span>
              {currentActor && (
                <span className="text-amber-400/90 font-normal normal-case">{currentActor.isPlayer ? 'Your move' : `${currentActor.name}'s action`}</span>
              )}
            </div>
            <div className="flex flex-col gap-2 flex-1">
              {combatState.playerTeam.map((p, i) => (
                <CombatCard
                  key={p.id}
                  participant={p}
                  side="player"
                  label={i === 0 ? 'Avatar' : 'Henchman'}
                  isSelected={selectedAttackerId === p.id}
                  onClick={() => p.status === 'active' && setSelectedAttackerId(p.id)}
                  draggable={p.id === currentActorId}
                  onDragEndCallback={() => setDragOverEnemyId(null)}
                />
              ))}
            </div>
          </div>

          {/* CENTER — HIT! or VS */}
          <div className="flex flex-col items-center justify-center min-w-[80px] md:min-w-[100px] relative">
            {showHitFlash ? (
              <div className="animate-pulse text-center">
                <div className="text-2xl md:text-4xl font-black text-red-500 drop-shadow-lg" style={{ textShadow: '0 0 20px rgba(239,68,68,0.8)' }}>
                  HIT!
                </div>
                <span className="text-red-400 text-xs mt-0.5">★</span>
              </div>
            ) : (
              <span className="text-neutral-500 font-bold text-sm tracking-wider">VS</span>
            )}
          </div>

          {/* ENEMY CARDS — right */}
          <div className="flex-1 min-w-0 flex flex-col gap-2">
            <div className="text-[10px] uppercase tracking-wider text-red-400/80 mb-0.5">Enemy</div>
            <div className="flex flex-col gap-2 flex-1">
              {combatState.enemyTeam.map((p, i) => (
                <CombatCard
                  key={p.id}
                  participant={p}
                  side="enemy"
                  label={i === 0 ? 'Avatar' : 'Henchman'}
                  isSelected={selectedTargetId === p.id}
                  onClick={() => p.status === 'active' && setSelectedTargetId(p.id)}
                  onDragOver={() => setDragOverEnemyId(p.id)}
                  onDragLeave={() => setDragOverEnemyId((id) => (id === p.id ? null : id))}
                  onDrop={(e) => {
                    const attackerId = e.dataTransfer.getData('attackerId');
                    if (attackerId) handleDropAttack(attackerId, p.id);
                  }}
                  isDropTarget={dragOverEnemyId === p.id}
                />
              ))}
            </div>
          </div>
        </div>

        <p className="text-[10px] text-neutral-500 mt-2 text-center">
          Drag your card onto an enemy card to attack it — or click to select attacker and target, then press Attack / Defend / Run.
        </p>

        {/* Bottom: Turn bar, Output log, Actions */}
        <div className="mt-4 flex flex-col md:flex-row gap-4">
          {/* Turn + Timer bar */}
          <div className="flex-shrink-0 space-y-1">
            <div className="text-[10px] text-neutral-500 uppercase">Turn {combatState.turn}</div>
            <div className="w-32 md:w-40 h-2 bg-[#1e293b] rounded-full overflow-hidden">
              <div
                className="h-full bg-red-500/80 rounded-full transition-all"
                style={{ width: `${Math.min(100, (combatState.turn / combatState.maxTurns) * 100)}%` }}
              />
            </div>
            <div className="text-[10px] text-neutral-500 flex items-center gap-1">
              <span>🕐</span>
              <span>{combatState.turnTimeLimit} Seconds</span>
            </div>
          </div>

          {/* Output (combat log) */}
          <div className="flex-1 min-w-0 bg-[#0a0a0a] rounded-lg border border-[#2a2a2a]">
            <div className="text-[10px] uppercase tracking-wider text-neutral-500 px-3 pt-2">Output</div>
            <div ref={logRef} className="max-h-24 overflow-y-auto p-3 space-y-0.5 text-xs">
              {combatState.combatLog.map((entry) => (
                <div key={entry.id} style={{ color: logTypeColors[entry.type] ?? '#94a3b8' }}>
                  {entry.text}
                </div>
              ))}
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-2 flex-shrink-0">
            <button
              onClick={() => handleAction('attack')}
              disabled={actionLock || !currentActorId || (activeEnemyTeam.length > 0 && !selectedTargetId)}
              className="px-4 py-2.5 rounded-lg font-bold text-sm uppercase tracking-wider bg-red-500/20 border border-red-500/50 text-red-400 hover:bg-red-500/30 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              ⚔️ Attack
            </button>
            <button
              onClick={() => handleAction('defend')}
              disabled={actionLock || !currentActorId}
              className="px-4 py-2.5 rounded-lg font-bold text-sm uppercase tracking-wider bg-blue-500/20 border border-blue-500/50 text-blue-400 hover:bg-blue-500/30 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              🛡️ Defend
            </button>
            <button
              onClick={() => handleAction('run')}
              disabled={actionLock}
              className="px-4 py-2.5 rounded-lg font-bold text-sm uppercase tracking-wider bg-red-600/30 border-2 border-red-500 text-red-300 hover:bg-red-600/50 transition-all"
            >
              RUN
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
