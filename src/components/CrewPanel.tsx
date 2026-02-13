'use client';

import { useGameStore } from '@/game/store';
import { getMaxHenchmen } from '@/game/engine';
import { WEAPONS, ARMOR } from '@/game/items';

export default function CrewPanel() {
  const {
    henchmen,
    reputation,
    playerWeaponId,
    playerArmorId,
    ownedWeaponIds,
    ownedArmorIds,
    fireHenchman,
    equipHenchmanWeapon,
    equipHenchmanArmor,
  } = useGameStore();

  const maxSlots = getMaxHenchmen(reputation);
  const uniqueWeaponIds = [...new Set(ownedWeaponIds)];
  const uniqueArmorIds = [...new Set(ownedArmorIds)];
  const weaponCount = (id: string) => ownedWeaponIds.filter((x) => x === id).length;
  const armorCount = (id: string) => ownedArmorIds.filter((x) => x === id).length;
  const equippedWeaponCount = (weaponId: string) =>
    (playerWeaponId === weaponId ? 1 : 0) + henchmen.filter((hm) => hm.weapon === weaponId).length;
  const equippedArmorCount = (armorId: string) =>
    (playerArmorId === armorId ? 1 : 0) + henchmen.filter((hm) => hm.armor === armorId).length;

  /** Show weapon in dropdown only if this henchman has it or there is at least one spare copy. */
  const weaponAvailableFor = (henchman: (typeof henchmen)[0], weaponId: string) =>
    henchman.weapon === weaponId || weaponCount(weaponId) > equippedWeaponCount(weaponId);
  /** Show armor in dropdown only if this henchman has it or there is at least one spare copy. */
  const armorAvailableFor = (henchman: (typeof henchmen)[0], armorId: string) =>
    henchman.armor === armorId || armorCount(armorId) > equippedArmorCount(armorId);

  return (
    <div className="bg-[#141414] border border-[#2a2a2a] rounded-lg p-4">
      <h2 className="text-neutral-400 text-xs uppercase tracking-wider mb-3">
        Crew <span className="text-[#e5e5e5] font-normal">{henchmen.length}/{maxSlots}</span>
      </h2>

      {henchmen.length === 0 ? (
        <p className="text-neutral-500 text-sm">No crew. Recruit in your current zone.</p>
      ) : (
        <div className="space-y-3">
          {henchmen.map((h) => (
            <div
              key={h.id}
              className="bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg p-3"
            >
              <div className="flex items-center justify-between gap-2">
                {h.imageUrl ? (
                  <div className="w-10 h-10 rounded-lg overflow-hidden bg-black/30 flex-shrink-0">
                    <img src={h.imageUrl} alt="" className="w-full h-full object-cover" />
                  </div>
                ) : (
                  <div className="w-10 h-10 rounded-lg bg-neutral-600/50 flex items-center justify-center text-neutral-400 text-xs font-bold flex-shrink-0">
                    {h.name.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-[#e5e5e5]">{h.name}</div>
                  <div className="text-xs text-neutral-500 mt-0.5">
                    STR {h.strength} DEF {h.defense} SPD {h.speed} · +{h.carry} carry
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-[#22c55e]">HP {h.health}/{h.maxHealth}</span>
                    <div className="flex-1 min-w-0 max-w-24 h-1 bg-[#141414] rounded-full overflow-hidden">
                      <div
                        className="h-1 rounded-full bg-[#22c55e] transition-all"
                        style={{ width: `${h.maxHealth > 0 ? (h.health / h.maxHealth) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                  <div className="text-xs text-[#fbbf24] mt-0.5">${h.upkeepCost}/day</div>
                </div>
                <span className={`text-[10px] uppercase px-1.5 py-0.5 rounded flex-shrink-0 ${
                  h.status === 'active' ? 'bg-[#22c55e]/20 text-[#22c55e]' :
                  h.status === 'injured' ? 'bg-amber-500/20 text-amber-500' : 'bg-neutral-700 text-neutral-400'
                }`}>
                  {h.status}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="text-xs text-neutral-500">Weapon:</span>
                <select
                  value={h.weapon ?? ''}
                  onChange={(e) => equipHenchmanWeapon(h.id, e.target.value || null)}
                  className="text-xs bg-[#141414] border border-[#2a2a2a] rounded px-2 py-1 text-[#e5e5e5]"
                >
                  <option value="">None</option>
                  {uniqueWeaponIds
                    .filter((wid) => weaponAvailableFor(h, wid))
                    .map((wid) => {
                      const w = WEAPONS[wid];
                      const count = weaponCount(wid);
                      return w ? (
                        <option key={w.id} value={w.id}>
                          {w.emoji} {w.name}{count > 1 ? ` (${count})` : ''}
                        </option>
                      ) : null;
                    })}
                </select>
                <span className="text-xs text-neutral-500">Armor:</span>
                <select
                  value={h.armor ?? ''}
                  onChange={(e) => equipHenchmanArmor(h.id, e.target.value || null)}
                  className="text-xs bg-[#141414] border border-[#2a2a2a] rounded px-2 py-1 text-[#e5e5e5]"
                >
                  <option value="">None</option>
                  {uniqueArmorIds
                    .filter((aid) => armorAvailableFor(h, aid))
                    .map((aid) => {
                      const a = ARMOR[aid];
                      const count = armorCount(aid);
                      return a ? (
                        <option key={a.id} value={a.id}>
                          {a.emoji} {a.name}{count > 1 ? ` (${count})` : ''}
                        </option>
                      ) : null;
                    })}
                </select>
                <button
                  onClick={() => fireHenchman(h.id)}
                  className="text-xs px-2 py-1 rounded bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 ml-auto"
                >
                  Fire
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
