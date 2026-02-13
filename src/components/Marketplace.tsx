'use client';

import { useGameStore } from '@/game/store';
import { ZONES } from '@/game/zones';
import { LEGAL_WEAPON_LIST, LEGAL_ARMOR_LIST } from '@/game/items';

export default function Marketplace() {
  const currentZone = useGameStore(s => s.currentZone);
  const cash = useGameStore(s => s.cash);
  const ownedWeaponIds = useGameStore(s => s.ownedWeaponIds);
  const ownedArmorIds = useGameStore(s => s.ownedArmorIds);
  const playerWeaponId = useGameStore(s => s.playerWeaponId);
  const playerArmorId = useGameStore(s => s.playerArmorId);
  const buyWeapon = useGameStore(s => s.buyWeapon);
  const buyArmor = useGameStore(s => s.buyArmor);
  const equipPlayerWeapon = useGameStore(s => s.equipPlayerWeapon);
  const equipPlayerArmor = useGameStore(s => s.equipPlayerArmor);
  const sellWeapon = useGameStore(s => s.sellWeapon);
  const sellArmor = useGameStore(s => s.sellArmor);

  const zone = ZONES[currentZone];

  const handleBack = () => {
    useGameStore.setState({ gamePhase: 'playing' });
  };

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-[#e5e5e5] font-bold text-xl flex items-center gap-2">
            <span>🏪</span>
            The Store
          </h2>
          <p className="text-neutral-600 text-sm mt-1">
            Buy and sell legal gear only. Legal items are open-market NFTs.
          </p>
        </div>
        <button
          onClick={handleBack}
          className="text-neutral-500 hover:text-[#e5e5e5] text-sm border border-[#2a2a2a] 
                     hover:border-neutral-600 px-3 py-1.5 rounded-lg transition-all"
        >
          Back
        </button>
      </div>

      {/* Legal weapons */}
      <div className="mb-6">
        <h3 className="text-neutral-400 text-xs uppercase tracking-wider mb-3">Weapons</h3>
        <div className="space-y-2">
          {LEGAL_WEAPON_LIST.map((w) => {
            const ownedCount = ownedWeaponIds.filter((id) => id === w.id).length;
            const canBuy = cash >= w.price;
            return (
              <div
                key={w.id}
                className="flex items-center justify-between gap-2 py-2 px-3 rounded-lg bg-[#141414] border border-[#2a2a2a]"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{w.emoji}</span>
                  <div>
                    <div className="text-[#e5e5e5] font-bold flex items-center gap-2">
                      {w.name}
                      {ownedCount > 0 && (
                        <span className="text-neutral-500 text-xs font-normal">Owned: {ownedCount}</span>
                      )}
                    </div>
                    <div className="text-neutral-600 text-xs">{w.description}</div>
                    <span className="text-[#39ff14] text-xs">+{w.attackBonus} atk</span>
                  </div>
                </div>
                <span className="text-[#fbbf24] font-bold">${w.price.toLocaleString()}</span>
                <div className="flex gap-2">
                  {ownedCount > 0 && (
                    <>
                      <button
                        onClick={() => equipPlayerWeapon(w.id)}
                        disabled={playerWeaponId === w.id}
                        className="text-xs px-3 py-1.5 rounded bg-[#39ff14]/10 border border-[#39ff14]/30 text-[#39ff14] hover:bg-[#39ff14]/20 disabled:opacity-50"
                      >
                        Equip
                      </button>
                      <button
                        onClick={() => sellWeapon(w.id)}
                        className="text-xs px-3 py-1.5 rounded bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20"
                      >
                        Sell
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => buyWeapon(w.id)}
                    disabled={!canBuy}
                    className="text-xs px-3 py-1.5 rounded bg-[#39ff14]/10 border border-[#39ff14]/30 text-[#39ff14] hover:bg-[#39ff14]/20 disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    Buy
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legal armor */}
      <div>
        <h3 className="text-neutral-400 text-xs uppercase tracking-wider mb-3">Armor & gear</h3>
        <div className="space-y-2">
          {LEGAL_ARMOR_LIST.map((a) => {
            const ownedCount = ownedArmorIds.filter((id) => id === a.id).length;
            const canBuy = cash >= a.price;
            return (
              <div
                key={a.id}
                className="flex items-center justify-between gap-2 py-2 px-3 rounded-lg bg-[#141414] border border-[#2a2a2a]"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{a.emoji}</span>
                  <div>
                    <div className="text-[#e5e5e5] font-bold flex items-center gap-2">
                      {a.name}
                      {ownedCount > 0 && (
                        <span className="text-neutral-500 text-xs font-normal">Owned: {ownedCount}</span>
                      )}
                    </div>
                    <div className="text-neutral-600 text-xs">{a.description}</div>
                    <span className="text-[#a855f7] text-xs">+{a.defenseBonus} def</span>
                    {a.healthBonus > 0 && (
                      <span className="text-[#22c55e] text-xs ml-1">+{a.healthBonus} HP</span>
                    )}
                  </div>
                </div>
                <span className="text-[#fbbf24] font-bold">${a.price.toLocaleString()}</span>
                <div className="flex gap-2">
                  {ownedCount > 0 && (
                    <>
                      <button
                        onClick={() => equipPlayerArmor(a.id)}
                        disabled={playerArmorId === a.id}
                        className="text-xs px-3 py-1.5 rounded bg-[#a855f7]/10 border border-[#a855f7]/30 text-[#a855f7] hover:bg-[#a855f7]/20 disabled:opacity-50"
                      >
                        Equip
                      </button>
                      <button
                        onClick={() => sellArmor(a.id)}
                        className="text-xs px-3 py-1.5 rounded bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20"
                      >
                        Sell
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => buyArmor(a.id)}
                    disabled={!canBuy}
                    className="text-xs px-3 py-1.5 rounded bg-[#a855f7]/10 border border-[#a855f7]/30 text-[#a855f7] hover:bg-[#a855f7]/20 disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    Buy
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
