'use client';

import { useGameStore } from '@/game/store';
import { getReputationTitle, getTotalInventoryUnits } from '@/game/engine';
import { PRODUCTS } from '@/game/products';

export default function GameOver() {
  const {
    playerName, cash, inventory, reputation, totalProfit,
    totalDeals, totalFights, totalRobberies, totalArrests,
    day, resetGame,
  } = useGameStore();

  const repTitle = getReputationTitle(reputation);

  // Calculate total portfolio value (cash + estimated inventory value)
  const inventoryValue = inventory.reduce((sum, item) => {
    const product = PRODUCTS[item.productId];
    return sum + (product ? product.basePrice * item.quantity : 0);
  }, 0);
  const totalNetWorth = cash + inventoryValue;

  // Grade
  let grade = 'F';
  let gradeColor = '#ef4444';
  if (totalNetWorth >= 500000) { grade = 'S'; gradeColor = '#fbbf24'; }
  else if (totalNetWorth >= 200000) { grade = 'A'; gradeColor = '#39ff14'; }
  else if (totalNetWorth >= 100000) { grade = 'B'; gradeColor = '#22c55e'; }
  else if (totalNetWorth >= 50000) { grade = 'C'; gradeColor = '#3b82f6'; }
  else if (totalNetWorth >= 20000) { grade = 'D'; gradeColor = '#f97316'; }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a] px-4">
      <div className="max-w-md w-full animate-fade-in">
        <div className="bg-[#141414] border border-[#2a2a2a] rounded-lg p-8">
          {/* Header */}
          <div className="text-center mb-6">
            <div className="text-neutral-500 text-xs uppercase tracking-wider mb-2">Game Over</div>
            <h1 className="text-4xl font-bold text-[#39ff14] mb-1">{playerName}</h1>
            <div className="text-[#a855f7]">{repTitle}</div>
          </div>

          {/* Grade */}
          <div className="text-center mb-6">
            <div className="text-8xl font-bold" style={{ color: gradeColor }}>
              {grade}
            </div>
            <div className="text-neutral-500 text-sm mt-1">Final Grade</div>
          </div>

          {/* Net Worth */}
          <div className="text-center mb-6 bg-[#0a0a0a] rounded-lg p-4">
            <div className="text-neutral-500 text-xs uppercase tracking-wider">Net Worth</div>
            <div className="text-3xl font-bold text-[#fbbf24]">${totalNetWorth.toLocaleString()}</div>
            <div className="text-neutral-600 text-xs mt-1">
              Cash: ${cash.toLocaleString()} + Inventory: ${inventoryValue.toLocaleString()}
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <div className="bg-[#0a0a0a] rounded-lg p-3 text-center">
              <div className="text-neutral-500 text-xs">Days Survived</div>
              <div className="text-[#e5e5e5] font-bold text-lg">{Math.min(day, 30)}</div>
            </div>
            <div className="bg-[#0a0a0a] rounded-lg p-3 text-center">
              <div className="text-neutral-500 text-xs">Total Profit</div>
              <div className="text-[#39ff14] font-bold text-lg">${totalProfit.toLocaleString()}</div>
            </div>
            <div className="bg-[#0a0a0a] rounded-lg p-3 text-center">
              <div className="text-neutral-500 text-xs">Deals Made</div>
              <div className="text-[#e5e5e5] font-bold text-lg">{totalDeals}</div>
            </div>
            <div className="bg-[#0a0a0a] rounded-lg p-3 text-center">
              <div className="text-neutral-500 text-xs">Robberies</div>
              <div className="text-[#f97316] font-bold text-lg">{totalRobberies}</div>
            </div>
            <div className="bg-[#0a0a0a] rounded-lg p-3 text-center">
              <div className="text-neutral-500 text-xs">Arrests</div>
              <div className="text-[#3b82f6] font-bold text-lg">{totalArrests}</div>
            </div>
            <div className="bg-[#0a0a0a] rounded-lg p-3 text-center">
              <div className="text-neutral-500 text-xs">Reputation</div>
              <div className="text-[#a855f7] font-bold text-lg">{reputation}</div>
            </div>
          </div>

          {/* Play Again */}
          <button
            onClick={resetGame}
            className="w-full py-3 rounded-lg font-bold uppercase tracking-wider
                       bg-[#39ff14]/10 border border-[#39ff14]/30 text-[#39ff14]
                       hover:bg-[#39ff14]/20 transition-all glow-green"
          >
            Play Again
          </button>
        </div>
      </div>
    </div>
  );
}
