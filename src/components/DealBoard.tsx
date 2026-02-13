'use client';

import { useState } from 'react';
import { useGameStore } from '@/game/store';
import { PRODUCTS } from '@/game/products';
import { WEAPONS, ARMOR, BLACK_MARKET_WEAPON_LIST, BLACK_MARKET_ARMOR_LIST } from '@/game/items';

export default function DealBoard() {
  const {
    currentDeals,
    selectDeal,
    ownedWeaponIds,
    ownedArmorIds,
    equipPlayerWeapon,
    equipPlayerArmor,
    listOnBlackMarket,
    blackMarketListings,
    blackMarketOffers,
    cancelListing,
    acceptOffer,
    declineOffer,
  } = useGameStore();

  const [listingForm, setListingForm] = useState<{ kind: 'weapon' | 'armor'; itemId: string } | null>(null);
  const [askingPriceInput, setAskingPriceInput] = useState('');

  const uniqueOwnedWeaponIds = [...new Set(ownedWeaponIds)].filter(id =>
    BLACK_MARKET_WEAPON_LIST.some(w => w.id === id)
  );
  const uniqueOwnedArmorIds = [...new Set(ownedArmorIds)].filter(id =>
    BLACK_MARKET_ARMOR_LIST.some(a => a.id === id)
  );
  const weaponCount = (id: string) => ownedWeaponIds.filter(x => x === id).length;
  const armorCount = (id: string) => ownedArmorIds.filter(x => x === id).length;

  const activeListings = blackMarketListings.filter((l) => l.status === 'listed');
  const submitListing = () => {
    if (!listingForm) return;
    const price = askingPriceInput.trim() ? parseInt(askingPriceInput, 10) : 0;
    listOnBlackMarket(listingForm.kind, listingForm.itemId, isNaN(price) ? 0 : price);
    setListingForm(null);
    setAskingPriceInput('');
  };

  return (
    <div className="bg-[#141414] border border-[#2a2a2a] rounded-lg p-4">
      <h2 className="text-neutral-400 text-xs uppercase tracking-wider mb-1">Black market</h2>
      <p className="text-neutral-600 text-xs mb-3">
        Product and gear — same place. Click a deal to meet the dealer (risk of robbery or combat).
      </p>

      {/* Deals (product + gear in one list) */}
      <div className="mb-4">
        <h3 className="text-neutral-500 text-[10px] uppercase tracking-wider mb-2">Deals</h3>
        {currentDeals.length === 0 ? (
          <div className="text-neutral-600 text-sm text-center py-3 rounded bg-[#0a0a0a] border border-[#2a2a2a]">
            No deals on the street. Travel for new opportunities.
          </div>
        ) : (
          <div className="space-y-2">
            {currentDeals.map((deal) => {
              const isSelling = deal.side === 'selling';
              const kind = deal.dealKind ?? 'product';
              const product = kind === 'product' && deal.productId ? PRODUCTS[deal.productId] : null;
              const weapon = kind === 'weapon' && deal.weaponId ? WEAPONS[deal.weaponId] : null;
              const armor = kind === 'armor' && deal.armorId ? ARMOR[deal.armorId] : null;
              const emoji = product?.emoji ?? weapon?.emoji ?? armor?.emoji ?? '❓';
              const name = product?.name ?? weapon?.name ?? armor?.name ?? 'Unknown';
              const detail = kind === 'product'
                ? `${deal.quantity}x ${name} @ $${deal.pricePerUnit.toLocaleString()}/unit`
                : `1x ${name}${weapon ? ` (+${weapon.attackBonus} atk)` : armor ? ` (+${armor.defenseBonus} def)` : ''}`;
              return (
                <button
                  key={deal.id}
                  onClick={() => selectDeal(deal)}
                  className="w-full text-left bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg p-3
                             hover:border-neutral-600 hover:bg-[#1a1a1a] transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{emoji}</span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[#e5e5e5] font-bold text-sm">{deal.dealerName}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded uppercase" style={{
                            backgroundColor: isSelling ? '#39ff14' + '15' : '#fbbf24' + '15',
                            color: isSelling ? '#39ff14' : '#fbbf24',
                          }}>
                            {isSelling ? 'Selling' : 'Buying'}
                          </span>
                        </div>
                        <div className="text-neutral-500 text-xs">
                          {detail}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[#fbbf24] font-bold">${deal.totalPrice.toLocaleString()}</div>
                      {deal.suspicionLevel > 30 && (
                        <div className="text-[#f97316] text-[10px]">⚠️ Sketchy</div>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Listing form (optional asking price) */}
      {listingForm && (
        <div className="mb-4 p-3 rounded-lg bg-[#0a0a0a] border border-amber-500/30">
          <div className="text-neutral-400 text-xs mb-2">
            {listingForm.kind === 'weapon'
              ? WEAPONS[listingForm.itemId]?.name
              : ARMOR[listingForm.itemId]?.name}{' '}
            — optional asking price (0 = best offer)
          </div>
          <div className="flex gap-2 items-center flex-wrap">
            <input
              type="number"
              min={0}
              placeholder="Asking price"
              value={askingPriceInput}
              onChange={(e) => setAskingPriceInput(e.target.value)}
              className="w-28 px-2 py-1 rounded bg-[#141414] border border-[#2a2a2a] text-sm text-[#e5e5e5]"
            />
            <button
              onClick={submitListing}
              className="text-xs px-3 py-1 rounded bg-amber-500/20 border border-amber-500/50 text-amber-400 hover:bg-amber-500/30"
            >
              List
            </button>
            <button
              onClick={() => { setListingForm(null); setAskingPriceInput(''); }}
              className="text-xs px-3 py-1 rounded bg-neutral-600/20 border border-neutral-500/50 text-neutral-400 hover:bg-neutral-500/30"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Your gear (owned black market — Equip / List on black market) */}
      {(uniqueOwnedWeaponIds.length > 0 || uniqueOwnedArmorIds.length > 0) && (
        <div>
          <h3 className="text-neutral-500 text-[10px] uppercase tracking-wider mb-2">Your gear</h3>
          <div className="space-y-2 max-h-44 overflow-y-auto">
            {uniqueOwnedWeaponIds.map((id) => {
              const w = WEAPONS[id];
              if (!w) return null;
              const count = weaponCount(id);
              return (
                <div
                  key={id}
                  className="flex items-center justify-between gap-2 py-1.5 px-2 rounded bg-[#0a0a0a] border border-[#2a2a2a]"
                >
                  <span className="text-[#e5e5e5] text-sm">
                    {w.emoji} {w.name}
                    {count > 1 && <span className="text-neutral-500 text-xs ml-1">x{count}</span>}
                    <span className="text-[#39ff14] text-xs ml-1">+{w.attackBonus} atk</span>
                  </span>
                  <span className="flex gap-1">
                    <button
                      onClick={() => equipPlayerWeapon(id)}
                      className="text-xs px-2 py-1 rounded bg-[#39ff14]/10 border border-[#39ff14]/30 text-[#39ff14] hover:bg-[#39ff14]/20"
                    >
                      Equip
                    </button>
                    <button
                      onClick={() => setListingForm({ kind: 'weapon', itemId: id })}
                      className="text-xs px-2 py-1 rounded bg-amber-500/10 border border-amber-500/30 text-amber-400 hover:bg-amber-500/20"
                    >
                      List on black market
                    </button>
                  </span>
                </div>
              );
            })}
            {uniqueOwnedArmorIds.map((id) => {
              const a = ARMOR[id];
              if (!a) return null;
              const count = armorCount(id);
              return (
                <div
                  key={id}
                  className="flex items-center justify-between gap-2 py-1.5 px-2 rounded bg-[#0a0a0a] border border-[#2a2a2a]"
                >
                  <span className="text-[#e5e5e5] text-sm">
                    {a.emoji} {a.name}
                    {count > 1 && <span className="text-neutral-500 text-xs ml-1">x{count}</span>}
                    <span className="text-[#a855f7] text-xs ml-1">+{a.defenseBonus} def</span>
                    {a.healthBonus > 0 && (
                      <span className="text-[#22c55e] text-xs ml-1">+{a.healthBonus} HP</span>
                    )}
                  </span>
                  <span className="flex gap-1">
                    <button
                      onClick={() => equipPlayerArmor(id)}
                      className="text-xs px-2 py-1 rounded bg-[#a855f7]/10 border border-[#a855f7]/30 text-[#a855f7] hover:bg-[#a855f7]/20"
                    >
                      Equip
                    </button>
                    <button
                      onClick={() => setListingForm({ kind: 'armor', itemId: id })}
                      className="text-xs px-2 py-1 rounded bg-amber-500/10 border border-amber-500/30 text-amber-400 hover:bg-amber-500/20"
                    >
                      List on black market
                    </button>
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Your black market listings + offers */}
      {activeListings.length > 0 && (
        <div className="mt-4">
          <h3 className="text-neutral-500 text-[10px] uppercase tracking-wider mb-2">Your listings</h3>
          <div className="space-y-3 max-h-56 overflow-y-auto">
            {activeListings.map((listing) => {
              const item = listing.itemKind === 'weapon' ? WEAPONS[listing.itemId] : ARMOR[listing.itemId];
              const pendingOffers = blackMarketOffers.filter(
                (o) => o.listingId === listing.id && o.status === 'pending'
              );
              return (
                <div
                  key={listing.id}
                  className="p-3 rounded-lg bg-[#0a0a0a] border border-[#2a2a2a]"
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-[#e5e5e5] text-sm">
                      {item?.emoji} {item?.name ?? listing.itemId}
                      {listing.askingPrice > 0 ? (
                        <span className="text-neutral-500 text-xs ml-1">
                          — ${listing.askingPrice.toLocaleString()}
                        </span>
                      ) : (
                        <span className="text-neutral-500 text-xs ml-1">— Best offer</span>
                      )}
                    </span>
                    <button
                      onClick={() => cancelListing(listing.id)}
                      className="text-xs px-2 py-1 rounded bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20"
                    >
                      Cancel listing
                    </button>
                  </div>
                  {pendingOffers.length > 0 && (
                    <div className="mt-2 pl-2 border-l border-[#2a2a2a] space-y-1.5">
                      <div className="text-[10px] text-neutral-500 uppercase tracking-wider">Offers</div>
                      {pendingOffers.map((offer) => (
                        <div
                          key={offer.id}
                          className="flex items-center justify-between gap-2 py-1"
                        >
                          <span className="text-neutral-400 text-xs">
                            {offer.buyerName}: ${offer.amount.toLocaleString()}
                          </span>
                          <span className="flex gap-1">
                            <button
                              onClick={() => acceptOffer(offer.id)}
                              className="text-[10px] px-2 py-0.5 rounded bg-[#39ff14]/10 border border-[#39ff14]/30 text-[#39ff14] hover:bg-[#39ff14]/20"
                            >
                              Accept
                            </button>
                            <button
                              onClick={() => declineOffer(offer.id)}
                              className="text-[10px] px-2 py-0.5 rounded bg-neutral-600/20 border border-neutral-500/50 text-neutral-400 hover:bg-neutral-500/30"
                            >
                              Decline
                            </button>
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
