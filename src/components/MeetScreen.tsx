'use client';

import { useGameStore } from '@/game/store';
import { PRODUCTS } from '@/game/products';
import { WEAPONS, ARMOR } from '@/game/items';
import { MeetChoice } from '@/game/types';

export default function MeetScreen() {
  const { currentMeet, meetChoice, meetOutcome, makeMeetChoice, closeMeetResult, startCombat } = useGameStore();

  if (!currentMeet) return null;

  const dealKind = currentMeet.dealKind ?? 'product';
  const product = dealKind === 'product' && currentMeet.productId ? PRODUCTS[currentMeet.productId] : null;
  const weapon = dealKind === 'weapon' && currentMeet.weaponId ? WEAPONS[currentMeet.weaponId] : null;
  const armor = dealKind === 'armor' && currentMeet.armorId ? ARMOR[currentMeet.armorId] : null;
  const itemEmoji = product?.emoji ?? weapon?.emoji ?? armor?.emoji ?? '❓';
  const itemName = product?.name ?? weapon?.name ?? armor?.name ?? 'Unknown';

  // Show outcome (including when combat will follow — then user clicks "Continue to fight")
  if (meetOutcome) {
    const isCombatOutcome = meetOutcome.triggerCombat;
    const outcomeColors: Record<string, string> = {
      trade_complete: '#39ff14',
      player_robs: '#fbbf24',
      player_robbed: '#ef4444',
      fight: '#ef4444',
      player_escapes: '#3b82f6',
      dealer_escapes: '#f97316',
      both_flee: '#737373',
      arrested: '#dc2626',
      fight_cops: '#dc2626',
    };

    const color = outcomeColors[meetOutcome.result] || '#e5e5e5';

    return (
      <div className="animate-fade-in">
        <div className="bg-[#141414] border border-[#2a2a2a] rounded-lg p-6 max-w-lg mx-auto">
          {/* Result */}
          <div className="text-center mb-6">
            <div className="text-4xl mb-3">
              {meetOutcome.result === 'trade_complete' ? '🤝' :
               meetOutcome.result === 'arrested' ? '🚔' :
               meetOutcome.result === 'player_robs' ? '💰' :
               meetOutcome.result === 'player_robbed' ? '😵' :
               meetOutcome.result === 'fight' ? '💥' :
               meetOutcome.result === 'fight_cops' ? '🔫' :
               '🏃'}
            </div>
            <h2 className="text-xl font-bold mb-2" style={{ color }}>
              {meetOutcome.result === 'trade_complete' ? 'Deal Complete' :
               meetOutcome.result === 'arrested' ? 'BUSTED!' :
               meetOutcome.result === 'player_robs' ? 'You Robbed Them!' :
               meetOutcome.result === 'player_robbed' ? 'You Got Robbed!' :
               meetOutcome.result === 'fight' ? 'FIGHT!' :
               meetOutcome.result === 'fight_cops' ? 'FIGHTING THE POLICE!' :
               meetOutcome.result === 'player_escapes' ? 'You Got Away' :
               meetOutcome.result === 'dealer_escapes' ? 'They Got Away' :
               'Nothing Happened'}
            </h2>
            <p className="text-neutral-400 text-sm">{meetOutcome.message}</p>
          </div>

          {/* Your choice vs their choice — the "rock paper scissors" result */}
          <div className="flex justify-center gap-4 mb-4 text-sm">
            <span className="text-neutral-500">You chose</span>
            <span className="text-[#e5e5e5] font-bold uppercase">{meetOutcome.playerChoice}</span>
            <span className="text-neutral-500">—</span>
            <span className="text-neutral-500">They chose</span>
            <span className="text-[#e5e5e5] font-bold uppercase">{meetOutcome.dealerChoice}</span>
          </div>

          {/* Outcome details (loot) — only for non-combat; combat loot shown after fight */}
          {!isCombatOutcome && (
            <div className="space-y-2 mb-6">
              {meetOutcome.cashChange !== 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-neutral-500">Cash</span>
                  <span className={meetOutcome.cashChange > 0 ? 'text-[#39ff14] font-bold' : 'text-red-400 font-bold'}>
                    {meetOutcome.cashChange > 0 ? '+' : ''}{meetOutcome.cashChange.toLocaleString()}
                  </span>
                </div>
              )}
              {(meetOutcome.productChange ?? []).map((pc, i) => (
                <div key={`p-${i}`} className="flex justify-between text-sm">
                  <span className="text-neutral-500">{PRODUCTS[pc.productId]?.name || pc.productId}</span>
                  <span className={pc.quantity > 0 ? 'text-[#39ff14] font-bold' : 'text-red-400 font-bold'}>
                    {pc.quantity > 0 ? '+' : ''}{pc.quantity} units
                  </span>
                </div>
              ))}
              {(meetOutcome.weaponChange ?? []).filter(w => w.add).map((w, i) => (
                <div key={`w-${i}`} className="flex justify-between text-sm">
                  <span className="text-neutral-500">{WEAPONS[w.weaponId]?.name || w.weaponId}</span>
                  <span className="text-[#39ff14] font-bold">+1</span>
                </div>
              ))}
              {(meetOutcome.armorChange ?? []).filter(a => a.add).map((a, i) => (
                <div key={`a-${i}`} className="flex justify-between text-sm">
                  <span className="text-neutral-500">{ARMOR[a.armorId]?.name || a.armorId}</span>
                  <span className="text-[#39ff14] font-bold">+1</span>
                </div>
              ))}
              {meetOutcome.heatChange !== 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-neutral-500">Heat</span>
                  <span className={meetOutcome.heatChange > 0 ? 'text-[#f97316] font-bold' : 'text-blue-400 font-bold'}>
                    {meetOutcome.heatChange > 0 ? '+' : ''}{meetOutcome.heatChange}
                  </span>
                </div>
              )}
              {meetOutcome.reputationChange !== 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-neutral-500">Reputation</span>
                  <span className={meetOutcome.reputationChange > 0 ? 'text-[#a855f7] font-bold' : 'text-red-400 font-bold'}>
                    {meetOutcome.reputationChange > 0 ? '+' : ''}{meetOutcome.reputationChange}
                  </span>
                </div>
              )}
            </div>
          )}

          {isCombatOutcome && (
            <p className="text-center text-neutral-500 text-sm mb-6">
              Winner takes all. Fight to settle it.
            </p>
          )}

          {isCombatOutcome ? (
            <button
              onClick={startCombat}
              className="w-full py-3 rounded-lg font-bold uppercase tracking-wider
                         bg-red-500/10 border border-red-500/30 text-red-400
                         hover:bg-red-500/20 transition-all"
            >
              Continue to fight
            </button>
          ) : (
            <button
              onClick={closeMeetResult}
              className="w-full py-3 rounded-lg font-bold uppercase tracking-wider
                         bg-[#39ff14]/10 border border-[#39ff14]/30 text-[#39ff14]
                         hover:bg-[#39ff14]/20 transition-all"
            >
              Continue
            </button>
          )}
        </div>
      </div>
    );
  }

  // Show meet choices
  return (
    <div className="animate-fade-in">
      <div className="bg-[#141414] border border-[#2a2a2a] rounded-lg p-6 max-w-lg mx-auto">
        {/* Meet header */}
        <div className="text-center mb-6">
          <h2 className="text-neutral-400 text-xs uppercase tracking-wider mb-2">The Meet</h2>
          <div className="text-3xl mb-2">🤝</div>
          <p className="text-[#e5e5e5] font-bold text-lg">
            Meeting with <span className="text-[#fbbf24]">{currentMeet.dealerName}</span>
          </p>
        </div>

        {/* Deal info */}
        <div className="bg-[#0a0a0a] rounded-lg p-4 mb-6 border border-[#2a2a2a]">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="text-xl">{itemEmoji}</span>
              <span className="text-[#e5e5e5] font-bold">{itemName}</span>
            </div>
            <span className="text-xs px-2 py-1 rounded" style={{
              backgroundColor: currentMeet.side === 'selling' ? '#39ff14' + '20' : '#fbbf24' + '20',
              color: currentMeet.side === 'selling' ? '#39ff14' : '#fbbf24',
            }}>
              {currentMeet.side === 'selling' ? 'They\'re Selling' : 'They\'re Buying'}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div>
              <div className="text-neutral-500 text-xs">Quantity</div>
              <div className="text-[#e5e5e5] font-bold">{currentMeet.quantity}</div>
            </div>
            <div>
              <div className="text-neutral-500 text-xs">Price/Unit</div>
              <div className="text-[#e5e5e5] font-bold">${currentMeet.pricePerUnit.toLocaleString()}</div>
            </div>
            <div>
              <div className="text-neutral-500 text-xs">Total</div>
              <div className="text-[#fbbf24] font-bold">${currentMeet.totalPrice.toLocaleString()}</div>
            </div>
          </div>

          {/* Suspicion indicator */}
          {currentMeet.suspicionLevel > 30 && (
            <div className="mt-3 text-xs text-[#f97316] flex items-center gap-1">
              <span>⚠️</span>
              {currentMeet.suspicionLevel > 60
                ? 'Something feels really off about this deal...'
                : 'Your gut tells you to be careful.'}
            </div>
          )}
        </div>

        {/* Choice buttons */}
        <div className="space-y-3">
          <button
            onClick={() => makeMeetChoice('deal')}
            className="w-full py-4 rounded-lg font-bold text-lg uppercase tracking-wider
                       bg-[#39ff14]/10 border border-[#39ff14]/30 text-[#39ff14]
                       hover:bg-[#39ff14]/20 hover:border-[#39ff14]/60 
                       transition-all duration-200 glow-green"
          >
            🤝 DEAL — Complete the Trade
          </button>
          
          <button
            onClick={() => makeMeetChoice('rob')}
            className="w-full py-4 rounded-lg font-bold text-lg uppercase tracking-wider
                       bg-red-500/10 border border-red-500/30 text-red-400
                       hover:bg-red-500/20 hover:border-red-500/60 
                       transition-all duration-200 glow-red"
          >
            🔫 ROB — Attack Them Now
          </button>
          
          <button
            onClick={() => makeMeetChoice('run')}
            className="w-full py-4 rounded-lg font-bold text-lg uppercase tracking-wider
                       bg-blue-500/10 border border-blue-500/30 text-blue-400
                       hover:bg-blue-500/20 hover:border-blue-500/60 
                       transition-all duration-200"
          >
            🏃 RUN — Flee the Meet
          </button>
        </div>

        {/* Back out */}
        <button
          onClick={closeMeetResult}
          className="w-full mt-3 py-2 text-neutral-600 hover:text-neutral-400 text-sm transition-colors"
        >
          Cancel — Don&apos;t go to the meet
        </button>
      </div>
    </div>
  );
}
