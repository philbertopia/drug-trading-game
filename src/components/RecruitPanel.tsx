'use client';

import { useGameStore } from '@/game/store';
import { getMaxHenchmen } from '@/game/engine';
import { getRecruitPool } from '@/game/henchmenPool';
import { ZONES } from '@/game/zones';

export default function RecruitPanel() {
  const { currentZone, henchmen, reputation, cash, hireHenchman } = useGameStore();
  const zone = ZONES[currentZone];
  const pool = getRecruitPool(currentZone);
  const maxSlots = getMaxHenchmen(reputation);
  const canHire = henchmen.length < maxSlots;

  if (pool.length === 0 || !zone) return null;

  return (
    <div className="bg-[#141414] border border-[#2a2a2a] rounded-lg p-4">
      <h2 className="text-neutral-400 text-xs uppercase tracking-wider mb-1">
        Recruits in {zone.emoji} {zone.name}
      </h2>
      <p className="text-neutral-500 text-[10px] mb-3">Hire crew here while you&apos;re in this zone.</p>
      {!canHire && (
        <p className="text-amber-500 text-sm mb-2">Crew full ({maxSlots} slots). Raise rep for more.</p>
      )}
      <div className="space-y-2">
        {pool.map((template, index) => (
          <div
            key={template.id}
            className="flex items-center justify-between gap-2 py-2 px-3 rounded-lg bg-[#0a0a0a] border border-[#2a2a2a]"
          >
            <div>
              <div className="text-[#e5e5e5] font-medium">Recruit #{index + 1}</div>
              <div className="text-xs text-neutral-500">
                STR {template.strength} DEF {template.defense} SPD {template.speed} · HP {template.health} · +{template.carry} carry
              </div>
              <div className="text-xs text-[#fbbf24]">{`Hire $${template.hireCost.toLocaleString()} · Upkeep $${template.upkeepCost}/day`}</div>
            </div>
            <button
              onClick={() => hireHenchman(currentZone, index)}
              disabled={!canHire || cash < template.hireCost}
              className="px-3 py-1.5 rounded text-sm font-medium bg-[#39ff14]/10 border border-[#39ff14]/30 text-[#39ff14] hover:bg-[#39ff14]/20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Hire
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
