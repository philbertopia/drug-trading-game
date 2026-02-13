'use client';

import { useGameStore } from '@/game/store';

export default function EventModal() {
  const { currentEvent, dismissEvent } = useGameStore();

  if (!currentEvent) return null;

  const typeColors: Record<string, string> = {
    price_spike: '#f97316',
    price_crash: '#22c55e',
    found_product: '#39ff14',
    mugged: '#ef4444',
    police_raid: '#dc2626',
    tip_off: '#3b82f6',
    lucky_find: '#fbbf24',
    heat_reduction: '#22c55e',
  };

  const color = typeColors[currentEvent.type] || '#e5e5e5';

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 animate-fade-in">
      <div className="bg-[#141414] border border-[#2a2a2a] rounded-lg p-6 max-w-sm mx-4 animate-slide-up">
        <div className="text-center">
          <div className="text-5xl mb-3">{currentEvent.emoji}</div>
          <h2 className="text-xl font-bold mb-2" style={{ color }}>
            {currentEvent.title}
          </h2>
          <p className="text-neutral-400 text-sm mb-6">
            {currentEvent.description}
          </p>

          <button
            onClick={dismissEvent}
            className="w-full py-3 rounded-lg font-bold uppercase tracking-wider text-sm
                       bg-[#39ff14]/10 border border-[#39ff14]/30 text-[#39ff14]
                       hover:bg-[#39ff14]/20 transition-all"
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}
