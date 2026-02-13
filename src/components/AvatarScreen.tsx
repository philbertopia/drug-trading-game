'use client';

import { useRef, useEffect } from 'react';
import { useGameStore } from '@/game/store';
import { WEAPONS, ARMOR, isLegalWeapon, isLegalArmor } from '@/game/items';
import { getHeatStatus, getReputationTitle } from '@/game/engine';

const typeColors: Record<string, string> = {
  info: '#737373',
  success: '#39ff14',
  danger: '#ef4444',
  warning: '#f97316',
  police: '#3b82f6',
};

const typeIcons: Record<string, string> = {
  info: '›',
  success: '✓',
  danger: '✗',
  warning: '⚠',
  police: '🚔',
};

export default function AvatarScreen() {
  const {
    playerName,
    playerAvatarUrl,
    cash,
    heat,
    reputation,
    day,
    maxDays,
    playerHealth,
    playerMaxHealth,
    playerWeaponId,
    playerArmorId,
    ownedWeaponIds,
    ownedArmorIds,
    messageLog,
    closeAvatarScreen,
    enterAvatarMarket,
    equipPlayerWeapon,
    equipPlayerArmor,
    sellWeapon,
    sellArmor,
    listOnBlackMarket,
  } = useGameStore();

  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messageLog]);

  const heatInfo = getHeatStatus(heat);
  const repTitle = getReputationTitle(reputation);
  const currentWeapon = playerWeaponId ? WEAPONS[playerWeaponId] : null;
  const currentArmor = playerArmorId ? ARMOR[playerArmorId] : null;
  const uniqueWeaponIds = [...new Set(ownedWeaponIds)];
  const uniqueArmorIds = [...new Set(ownedArmorIds)];
  const weaponCount = (id: string) => ownedWeaponIds.filter(x => x === id).length;
  const armorCount = (id: string) => ownedArmorIds.filter(x => x === id).length;

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-[#e5e5e5] font-bold text-xl flex items-center gap-2">
          <span>👤</span>
          Character
        </h2>
        <button
          onClick={closeAvatarScreen}
          className="text-neutral-500 hover:text-[#e5e5e5] text-sm border border-[#2a2a2a] 
                     hover:border-neutral-600 px-3 py-1.5 rounded-lg transition-all"
        >
          Back
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Avatar + name + stats */}
        <div className="space-y-4">
          <div className="bg-[#141414] border border-[#2a2a2a] rounded-lg p-4 flex flex-col items-center">
            {playerAvatarUrl ? (
              <div className="w-32 h-32 rounded-xl overflow-hidden bg-[#0a0a0a] border border-[#2a2a2a] flex-shrink-0">
                <img src={playerAvatarUrl} alt="" className="w-full h-full object-cover" />
              </div>
            ) : (
              <div className="w-32 h-32 rounded-xl bg-neutral-700/50 flex items-center justify-center text-4xl">👤</div>
            )}
            <div className="text-[#39ff14] font-bold text-lg mt-3">{playerName}</div>
            <div className="text-neutral-500 text-xs mt-1">Day {day}/{maxDays}</div>
            <button
              onClick={enterAvatarMarket}
              className="mt-3 text-xs px-3 py-1.5 rounded bg-[#a855f7]/10 border border-[#a855f7]/30 text-[#a855f7] hover:bg-[#a855f7]/20 transition-all"
            >
              Avatar market
            </button>
          </div>

          <div className="bg-[#141414] border border-[#2a2a2a] rounded-lg p-4">
            <h3 className="text-neutral-400 text-xs uppercase tracking-wider mb-3">Stats</h3>
            <div className="space-y-3">
              <div>
                <div className="text-neutral-500 text-xs">Cash</div>
                <div className="text-[#fbbf24] font-bold">${cash.toLocaleString()}</div>
              </div>
              <div>
                <div className="text-neutral-500 text-xs">HP</div>
                <div className="flex items-center gap-2">
                  <span className={`font-bold ${playerHealth <= 0 ? 'text-red-500' : 'text-[#22c55e]'}`}>
                    {playerHealth}/{playerMaxHealth}
                  </span>
                </div>
                <div className="w-full bg-[#0a0a0a] rounded-full h-1.5 mt-1">
                  <div
                    className="h-1.5 rounded-full bg-[#22c55e]"
                    style={{ width: `${playerMaxHealth > 0 ? (playerHealth / playerMaxHealth) * 100 : 0}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="text-neutral-500 text-xs">Heat</div>
                <span className="font-bold text-sm" style={{ color: heatInfo.color }}>{heat}</span>
                <span className="text-xs ml-1 px-1.5 py-0.5 rounded" style={{ backgroundColor: heatInfo.color + '20', color: heatInfo.color }}>
                  {heatInfo.label}
                </span>
              </div>
              <div>
                <div className="text-neutral-500 text-xs">Reputation</div>
                <span className="font-bold text-[#a855f7]">{reputation}</span>
                <span className="text-xs text-[#a855f7]/70 ml-1">{repTitle}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Center: Loadout */}
        <div className="bg-[#141414] border border-[#2a2a2a] rounded-lg p-4">
          <h3 className="text-neutral-400 text-xs uppercase tracking-wider mb-3">Loadout</h3>
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="bg-[#0a0a0a] rounded-lg p-3">
              <div className="text-neutral-500 text-xs uppercase tracking-wider">Weapon</div>
              <div className="text-[#e5e5e5] font-bold mt-1 flex items-center gap-2 flex-wrap">
                {currentWeapon ? (
                  <>
                    <span>{currentWeapon.emoji}</span>
                    <span>{currentWeapon.name}</span>
                    <span className="text-[#39ff14] text-xs">+{currentWeapon.attackBonus} atk</span>
                  </>
                ) : (
                  <span className="text-neutral-500">None</span>
                )}
              </div>
              {currentWeapon && (
                <button onClick={() => equipPlayerWeapon(null)} className="mt-2 text-xs text-neutral-500 hover:text-red-400">Unequip</button>
              )}
            </div>
            <div className="bg-[#0a0a0a] rounded-lg p-3">
              <div className="text-neutral-500 text-xs uppercase tracking-wider">Armor</div>
              <div className="text-[#e5e5e5] font-bold mt-1 flex items-center gap-2 flex-wrap">
                {currentArmor ? (
                  <>
                    <span>{currentArmor.emoji}</span>
                    <span>{currentArmor.name}</span>
                    <span className="text-[#a855f7] text-xs">+{currentArmor.defenseBonus} def</span>
                  </>
                ) : (
                  <span className="text-neutral-500">None</span>
                )}
              </div>
              {currentArmor && (
                <button onClick={() => equipPlayerArmor(null)} className="mt-2 text-xs text-neutral-500 hover:text-red-400">Unequip</button>
              )}
            </div>
          </div>
          <div className="text-neutral-500 text-xs uppercase tracking-wider mb-2">Owned gear</div>
          <div className="flex flex-wrap gap-2">
            {uniqueWeaponIds.map((id) => {
              const w = WEAPONS[id];
              if (!w) return null;
              const count = weaponCount(id);
              return (
                <span key={id} className="inline-flex items-center gap-1">
                  <button
                    onClick={() => equipPlayerWeapon(id)}
                    disabled={playerWeaponId === id}
                    className="px-2 py-1 rounded text-sm bg-[#0a0a0a] border border-[#2a2a2a] text-[#e5e5e5] hover:border-[#39ff14]/50 disabled:opacity-50"
                  >
                    {w.emoji} {w.name}{count > 1 ? ` x${count}` : ''}
                  </button>
                  {isLegalWeapon(id) ? (
                    <button onClick={() => sellWeapon(id)} className="px-1.5 py-1 rounded text-xs bg-red-500/10 border border-red-500/30 text-red-400">Sell</button>
                  ) : (
                    <button onClick={() => listOnBlackMarket('weapon', id)} className="px-1.5 py-1 rounded text-xs bg-amber-500/10 border border-amber-500/30 text-amber-400">List on black market</button>
                  )}
                </span>
              );
            })}
            {uniqueArmorIds.map((id) => {
              const a = ARMOR[id];
              if (!a) return null;
              const count = armorCount(id);
              return (
                <span key={id} className="inline-flex items-center gap-1">
                  <button
                    onClick={() => equipPlayerArmor(id)}
                    disabled={playerArmorId === id}
                    className="px-2 py-1 rounded text-sm bg-[#0a0a0a] border border-[#2a2a2a] text-[#e5e5e5] hover:border-[#a855f7]/50 disabled:opacity-50"
                  >
                    {a.emoji} {a.name}{count > 1 ? ` x${count}` : ''}
                  </button>
                  {isLegalArmor(id) ? (
                    <button onClick={() => sellArmor(id)} className="px-1.5 py-1 rounded text-xs bg-red-500/10 border border-red-500/30 text-red-400">Sell</button>
                  ) : (
                    <button onClick={() => listOnBlackMarket('armor', id)} className="px-1.5 py-1 rounded text-xs bg-amber-500/10 border border-amber-500/30 text-amber-400">List on black market</button>
                  )}
                </span>
              );
            })}
            {uniqueWeaponIds.length === 0 && uniqueArmorIds.length === 0 && (
              <span className="text-neutral-600 text-sm">None</span>
            )}
          </div>
        </div>

        {/* Right: Activity log */}
        <div className="bg-[#141414] border border-[#2a2a2a] rounded-lg p-4">
          <h3 className="text-neutral-400 text-xs uppercase tracking-wider mb-3">Recent history</h3>
          <div ref={scrollRef} className="max-h-80 overflow-y-auto space-y-1.5 pr-1">
            {messageLog.length === 0 ? (
              <div className="text-neutral-600 text-xs text-center py-2">No activity yet.</div>
            ) : (
              messageLog.map((msg) => (
                <div key={msg.id} className="flex gap-2 text-xs">
                  <span className="text-neutral-600 shrink-0">D{msg.day}</span>
                  <span style={{ color: typeColors[msg.type] }}>{typeIcons[msg.type]}</span>
                  <span style={{ color: typeColors[msg.type] + 'cc' }}>{msg.text}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
