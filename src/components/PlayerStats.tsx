'use client';

import { useGameStore } from '@/game/store';
import { getHeatStatus, getReputationTitle, getTotalInventoryUnits } from '@/game/engine';

export default function PlayerStats() {
  const { playerName, playerAvatarUrl, cash, inventory, maxInventory, heat, reputation, day, maxDays, playerHealth, playerMaxHealth } = useGameStore();
  const heatInfo = getHeatStatus(heat);
  const repTitle = getReputationTitle(reputation);
  const totalUnits = getTotalInventoryUnits(inventory);

  return (
    <div className="bg-[#141414] border border-[#2a2a2a] rounded-lg p-4">
      {/* Avatar + Player Name & Day */}
      <div className="flex items-center gap-3 mb-3">
        <div className="w-14 h-14 rounded-lg overflow-hidden bg-[#0a0a0a] border border-[#2a2a2a] flex-shrink-0">
          {playerAvatarUrl ? (
            <img src={playerAvatarUrl} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-2xl text-neutral-500">?</div>
          )}
        </div>
        <div className="min-w-0 flex-1 flex flex-col justify-center">
          <div className="text-[#39ff14] font-bold text-lg truncate">{playerName}</div>
          <div className="text-neutral-500 text-sm">
            Day <span className="text-[#e5e5e5] font-bold">{day}</span>
            <span className="text-neutral-600">/{maxDays}</span>
          </div>
        </div>
      </div>

      {/* Day Progress Bar */}
      <div className="w-full bg-[#0a0a0a] rounded-full h-1.5 mb-4">
        <div
          className="h-1.5 rounded-full transition-all duration-500"
          style={{
            width: `${(day / maxDays) * 100}%`,
            backgroundColor: day > maxDays * 0.8 ? '#ef4444' : day > maxDays * 0.6 ? '#f97316' : '#39ff14',
          }}
        />
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        {/* HP */}
        <div className="bg-[#0a0a0a] rounded-lg p-3">
          <div className="text-neutral-500 text-xs uppercase tracking-wider">HP</div>
          <div className="flex items-center gap-2 mt-1">
            <span className={`font-bold text-xl ${playerHealth <= 0 ? 'text-red-500' : 'text-[#22c55e]'}`}>
              {playerHealth}/{playerMaxHealth}
            </span>
            {playerHealth <= 0 && (
              <span className="text-xs px-1.5 py-0.5 rounded bg-red-500/20 text-red-400">Injured</span>
            )}
          </div>
          <div className="w-full bg-[#141414] rounded-full h-1 mt-2">
            <div
              className="h-1 rounded-full transition-all duration-500 bg-[#22c55e]"
              style={{ width: `${playerMaxHealth > 0 ? (playerHealth / playerMaxHealth) * 100 : 0}%` }}
            />
          </div>
        </div>

        {/* Cash */}
        <div className="bg-[#0a0a0a] rounded-lg p-3">
          <div className="text-neutral-500 text-xs uppercase tracking-wider">Cash</div>
          <div className="text-[#fbbf24] font-bold text-xl mt-1">
            ${cash.toLocaleString()}
          </div>
        </div>

        {/* Inventory */}
        <div className="bg-[#0a0a0a] rounded-lg p-3">
          <div className="text-neutral-500 text-xs uppercase tracking-wider">Inventory</div>
          <div className="text-[#e5e5e5] font-bold text-xl mt-1">
            {totalUnits}<span className="text-neutral-600 text-sm">/{maxInventory}</span>
          </div>
        </div>

        {/* Heat */}
        <div className="bg-[#0a0a0a] rounded-lg p-3">
          <div className="text-neutral-500 text-xs uppercase tracking-wider">Heat</div>
          <div className="flex items-center gap-2 mt-1">
            <span className="font-bold text-xl" style={{ color: heatInfo.color }}>
              {heat}
            </span>
            <span className="text-xs px-1.5 py-0.5 rounded" style={{ 
              backgroundColor: heatInfo.color + '20',
              color: heatInfo.color 
            }}>
              {heatInfo.label}
            </span>
          </div>
          {/* Heat bar */}
          <div className="w-full bg-[#141414] rounded-full h-1 mt-2">
            <div
              className="h-1 rounded-full transition-all duration-500"
              style={{ width: `${heat}%`, backgroundColor: heatInfo.color }}
            />
          </div>
        </div>

        {/* Reputation */}
        <div className="bg-[#0a0a0a] rounded-lg p-3">
          <div className="text-neutral-500 text-xs uppercase tracking-wider">Rep</div>
          <div className="flex items-center gap-2 mt-1">
            <span className="font-bold text-xl text-[#a855f7]">{reputation}</span>
            <span className="text-xs text-[#a855f7]/70">{repTitle}</span>
          </div>
          {/* Rep bar */}
          <div className="w-full bg-[#141414] rounded-full h-1 mt-2">
            <div
              className="h-1 rounded-full bg-[#a855f7] transition-all duration-500"
              style={{ width: `${reputation}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
