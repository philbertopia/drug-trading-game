'use client';

import { useState, useMemo, useEffect } from 'react';
import { useGameStore, COST_PER_HP, FIRST_AID_KIT_PRICE } from '@/game/store';

export default function HospitalScreen() {
  const playerHealth = useGameStore(s => s.playerHealth);
  const playerMaxHealth = useGameStore(s => s.playerMaxHealth);
  const cash = useGameStore(s => s.cash);
  const firstAidKits = useGameStore(s => s.firstAidKits);
  const leaveHospital = useGameStore(s => s.leaveHospital);
  const healAtHospital = useGameStore(s => s.healAtHospital);
  const buyFirstAidKit = useGameStore(s => s.buyFirstAidKit);
  const useFirstAidKit = useGameStore(s => s.useFirstAidKit);

  const missing = Math.max(0, playerMaxHealth - playerHealth);
  const [healAmount, setHealAmount] = useState(missing);
  useEffect(() => {
    setHealAmount(a => Math.min(a, missing));
  }, [missing]);
  const effectiveHeal = useMemo(() => Math.max(0, Math.min(healAmount, missing)), [healAmount, missing]);
  const cost = effectiveHeal * COST_PER_HP;
  const canAfford = cash >= cost;

  const handleConfirmHeal = () => {
    healAtHospital(effectiveHeal);
    setHealAmount(0);
  };

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-[#e5e5e5] font-bold text-xl flex items-center gap-2">
            <span>🏥</span>
            Hospital
          </h2>
          <p className="text-neutral-600 text-sm mt-1">
            Pay per HP healed. First aid kits available for the road.
          </p>
        </div>
        <button
          onClick={leaveHospital}
          className="text-neutral-500 hover:text-[#e5e5e5] text-sm border border-[#2a2a2a] 
                     hover:border-neutral-600 px-3 py-1.5 rounded-lg transition-all"
        >
          Leave
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Heal at hospital */}
        <div className="bg-[#141414] border border-[#2a2a2a] rounded-lg p-4">
          <h3 className="text-neutral-400 text-xs uppercase tracking-wider mb-3">Heal (pay per HP)</h3>
          <div className="mb-4">
            <div className="text-[#e5e5e5] font-bold">
              HP {playerHealth}/{playerMaxHealth}
            </div>
            <div className="text-neutral-500 text-sm">Missing: {missing} HP</div>
            {missing > 0 && (
              <>
                <div className="mt-3">
                  <label className="text-neutral-500 text-xs block mb-1">
                    Heal amount: {effectiveHeal} HP — ${cost.toLocaleString()}
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={missing}
                    value={healAmount}
                    onChange={(e) => setHealAmount(Number(e.target.value))}
                    className="w-full h-2 bg-[#0a0a0a] rounded-lg appearance-none cursor-pointer accent-[#22c55e]"
                  />
                </div>
                <button
                  onClick={handleConfirmHeal}
                  disabled={effectiveHeal <= 0 || !canAfford}
                  className="mt-3 w-full py-2 rounded-lg font-bold text-sm bg-[#22c55e]/20 border border-[#22c55e]/50 text-[#22c55e]
                             hover:bg-[#22c55e]/30 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {!canAfford ? `Need $${cost.toLocaleString()}` : `Heal ${effectiveHeal} HP for $${cost.toLocaleString()}`}
                </button>
              </>
            )}
            {missing === 0 && (
              <p className="text-neutral-500 text-sm mt-2">You are at full health.</p>
            )}
          </div>
        </div>

        {/* First aid kits */}
        <div className="bg-[#141414] border border-[#2a2a2a] rounded-lg p-4">
          <h3 className="text-neutral-400 text-xs uppercase tracking-wider mb-3">First aid kits</h3>
          <p className="text-neutral-500 text-sm mb-3">
            Restore 25 HP each. Use in the field when you need a quick patch-up.
          </p>
          <div className="flex items-center justify-between gap-4">
            <div>
              <span className="text-[#e5e5e5] font-bold">Owned: {firstAidKits}</span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={useFirstAidKit}
                disabled={firstAidKits < 1 || playerHealth >= playerMaxHealth}
                className="px-3 py-1.5 rounded text-sm bg-[#22c55e]/10 border border-[#22c55e]/30 text-[#22c55e]
                           hover:bg-[#22c55e]/20 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Use kit
              </button>
              <button
                onClick={buyFirstAidKit}
                disabled={cash < FIRST_AID_KIT_PRICE}
                className="px-3 py-1.5 rounded text-sm bg-[#fbbf24]/10 border border-[#fbbf24]/30 text-[#fbbf24]
                           hover:bg-[#fbbf24]/20 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Buy (${FIRST_AID_KIT_PRICE})
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
