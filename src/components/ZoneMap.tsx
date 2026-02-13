'use client';

import { useGameStore } from '@/game/store';
import { ZONE_LIST } from '@/game/zones';

export default function ZoneMap() {
  const { currentZone, reputation, travelTo } = useGameStore();

  return (
    <div className="bg-[#141414] border border-[#2a2a2a] rounded-lg p-4">
      <h2 className="text-neutral-400 text-xs uppercase tracking-wider mb-3">Zones</h2>
      
      <div className="space-y-2">
        {ZONE_LIST.map((zone) => {
          const isCurrentZone = zone.id === currentZone;
          const isLocked = reputation < zone.unlockReputation;
          
          return (
            <button
              key={zone.id}
              onClick={() => !isCurrentZone && !isLocked && travelTo(zone.id)}
              disabled={isCurrentZone || isLocked}
              className={`w-full text-left p-3 rounded-lg border transition-all duration-200
                ${isCurrentZone
                  ? 'border-[#39ff14]/40 bg-[#39ff14]/5'
                  : isLocked
                    ? 'border-[#2a2a2a] bg-[#0a0a0a] opacity-40 cursor-not-allowed'
                    : 'border-[#2a2a2a] bg-[#0a0a0a] hover:border-neutral-600 hover:bg-[#1a1a1a] cursor-pointer'
                }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{zone.emoji}</span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`font-bold text-sm ${isCurrentZone ? 'text-[#39ff14]' : 'text-[#e5e5e5]'}`}>
                        {zone.name}
                      </span>
                      {isCurrentZone && (
                        <span className="text-[10px] text-[#39ff14] bg-[#39ff14]/10 px-1.5 py-0.5 rounded uppercase">
                          Here
                        </span>
                      )}
                      {isLocked && (
                        <span className="text-[10px] text-neutral-500 bg-neutral-800 px-1.5 py-0.5 rounded">
                          🔒 Rep {zone.unlockReputation}+
                        </span>
                      )}
                    </div>
                    <div className="text-neutral-600 text-xs mt-0.5">{zone.description}</div>
                  </div>
                </div>
              </div>

              {/* Zone stats */}
              {!isLocked && (
                <div className="flex gap-3 mt-2 text-[10px] uppercase tracking-wider">
                  <span style={{ color: zone.color }}>
                    {zone.difficulty}
                  </span>
                  <span className="text-neutral-600">
                    Police: {zone.policePresence}%
                  </span>
                  <span className="text-neutral-600">
                    Rob Risk: {zone.robChance}%
                  </span>
                  <span className="text-neutral-600">
                    Prices: {zone.priceMultiplier}x
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
