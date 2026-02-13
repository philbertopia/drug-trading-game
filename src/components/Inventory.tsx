'use client';

import { useGameStore } from '@/game/store';
import { PRODUCTS } from '@/game/products';
import { getTotalInventoryUnits } from '@/game/engine';

export default function Inventory() {
  const { inventory, maxInventory } = useGameStore();
  const totalUnits = getTotalInventoryUnits(inventory);

  if (inventory.length === 0) {
    return (
      <div className="bg-[#141414] border border-[#2a2a2a] rounded-lg p-4">
        <h2 className="text-neutral-400 text-xs uppercase tracking-wider mb-3">
          Stash
          <span className="text-neutral-600 ml-2">{totalUnits}/{maxInventory}</span>
        </h2>
        <div className="text-neutral-600 text-sm text-center py-4">
          Your stash is empty. Visit The Store.
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#141414] border border-[#2a2a2a] rounded-lg p-4">
      <h2 className="text-neutral-400 text-xs uppercase tracking-wider mb-3">
        Stash
        <span className="text-neutral-600 ml-2">{totalUnits}/{maxInventory}</span>
      </h2>
      
      <div className="space-y-2">
        {inventory.map((item) => {
          const product = PRODUCTS[item.productId];
          if (!product) return null;
          
          const totalValue = item.avgPurchasePrice * item.quantity;
          
          return (
            <div
              key={item.productId}
              className="flex items-center justify-between bg-[#0a0a0a] rounded-lg p-3"
            >
              <div className="flex items-center gap-2">
                <span className="text-lg">{product.emoji}</span>
                <div>
                  <div className="text-[#e5e5e5] font-bold text-sm">{product.name}</div>
                  <div className="text-neutral-600 text-xs">
                    Avg cost: ${item.avgPurchasePrice.toLocaleString()}/unit
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-[#e5e5e5] font-bold">{item.quantity}</div>
                <div className="text-neutral-600 text-xs">
                  ${totalValue.toLocaleString()}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Capacity bar */}
      <div className="mt-3">
        <div className="w-full bg-[#0a0a0a] rounded-full h-1.5">
          <div
            className="h-1.5 rounded-full transition-all duration-300"
            style={{
              width: `${(totalUnits / maxInventory) * 100}%`,
              backgroundColor: totalUnits > maxInventory * 0.9 ? '#ef4444' : totalUnits > maxInventory * 0.7 ? '#f97316' : '#39ff14',
            }}
          />
        </div>
      </div>
    </div>
  );
}
