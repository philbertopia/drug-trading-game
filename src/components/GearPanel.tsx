'use client';

import { useGameStore } from '@/game/store';
import { WEAPONS, ARMOR, isLegalWeapon, isLegalArmor } from '@/game/items';

export default function GearPanel() {
  const {
    playerWeaponId,
    playerArmorId,
    ownedWeaponIds,
    ownedArmorIds,
    sellWeapon,
    sellArmor,
    listOnBlackMarket,
    equipPlayerWeapon,
    equipPlayerArmor,
  } = useGameStore();

  const currentWeapon = playerWeaponId ? WEAPONS[playerWeaponId] : null;
  const currentArmor = playerArmorId ? ARMOR[playerArmorId] : null;
  const uniqueWeaponIds = [...new Set(ownedWeaponIds)];
  const uniqueArmorIds = [...new Set(ownedArmorIds)];
  const weaponCount = (id: string) => ownedWeaponIds.filter(x => x === id).length;
  const armorCount = (id: string) => ownedArmorIds.filter(x => x === id).length;

  return (
    <div className="bg-[#141414] border border-[#2a2a2a] rounded-lg p-4">
      <h2 className="text-neutral-400 text-xs uppercase tracking-wider mb-3">Loadout</h2>

      {/* Equipped */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-[#0a0a0a] rounded-lg p-3">
          <div className="text-neutral-500 text-xs uppercase tracking-wider">Weapon</div>
          <div className="text-[#e5e5e5] font-bold mt-1 flex items-center gap-2">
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
            <button
              onClick={() => equipPlayerWeapon(null)}
              className="mt-2 text-xs text-neutral-500 hover:text-red-400 transition-colors"
            >
              Unequip
            </button>
          )}
        </div>
        <div className="bg-[#0a0a0a] rounded-lg p-3">
          <div className="text-neutral-500 text-xs uppercase tracking-wider">Armor</div>
          <div className="text-[#e5e5e5] font-bold mt-1 flex items-center gap-2">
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
            <button
              onClick={() => equipPlayerArmor(null)}
              className="mt-2 text-xs text-neutral-500 hover:text-red-400 transition-colors"
            >
              Unequip
            </button>
          )}
        </div>
      </div>

      {/* Owned — equip or sell */}
      {(uniqueWeaponIds.length > 0 || uniqueArmorIds.length > 0) && (
        <div className="mb-4">
          <div className="text-neutral-500 text-xs uppercase tracking-wider mb-2">Owned (Equip or Sell for 50%)</div>
          <div className="flex flex-wrap gap-2">
            {uniqueWeaponIds
              .map((id) => ({ id, w: WEAPONS[id], count: weaponCount(id) }))
              .filter((x) => x.w)
              .map(({ id, w, count }) => (
                <span key={id} className="inline-flex items-center gap-1">
                  <button
                    onClick={() => equipPlayerWeapon(id)}
                    disabled={playerWeaponId === id}
                    className="px-2 py-1 rounded text-sm bg-[#0a0a0a] border border-[#2a2a2a] text-[#e5e5e5] hover:border-[#39ff14]/50 disabled:opacity-50 disabled:cursor-default"
                  >
                    {w!.emoji} {w!.name}
                    {count > 1 && <span className="text-neutral-500 text-xs ml-0.5">x{count}</span>}
                  </button>
                  {isLegalWeapon(id) ? (
                    <button
                      onClick={() => sellWeapon(id)}
                      title="Sell one for 50%"
                      className="px-1.5 py-1 rounded text-xs bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20"
                    >
                      Sell
                    </button>
                  ) : (
                    <button
                      onClick={() => listOnBlackMarket('weapon', id)}
                      title="List on black market (Deal Board)"
                      className="px-1.5 py-1 rounded text-xs bg-amber-500/10 border border-amber-500/30 text-amber-400 hover:bg-amber-500/20"
                    >
                      List on black market
                    </button>
                  )}
                </span>
              ))}
            {uniqueArmorIds
              .map((id) => ({ id, a: ARMOR[id], count: armorCount(id) }))
              .filter((x) => x.a)
              .map(({ id, a, count }) => (
                <span key={id} className="inline-flex items-center gap-1">
                  <button
                    onClick={() => equipPlayerArmor(id)}
                    disabled={playerArmorId === id}
                    className="px-2 py-1 rounded text-sm bg-[#0a0a0a] border border-[#2a2a2a] text-[#e5e5e5] hover:border-[#a855f7]/50 disabled:opacity-50 disabled:cursor-default"
                  >
                    {a!.emoji} {a!.name}
                    {count > 1 && <span className="text-neutral-500 text-xs ml-0.5">x{count}</span>}
                  </button>
                  {isLegalArmor(id) ? (
                    <button
                      onClick={() => sellArmor(id)}
                      title="Sell one for 50%"
                      className="px-1.5 py-1 rounded text-xs bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20"
                    >
                      Sell
                    </button>
                  ) : (
                    <button
                      onClick={() => listOnBlackMarket('armor', id)}
                      title="List on black market (Deal Board)"
                      className="px-1.5 py-1 rounded text-xs bg-amber-500/10 border border-amber-500/30 text-amber-400 hover:bg-amber-500/20"
                    >
                      List on black market
                    </button>
                  )}
                </span>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
