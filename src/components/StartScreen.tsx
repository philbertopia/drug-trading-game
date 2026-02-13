'use client';

import { useState, useCallback } from 'react';
import { useGameStore } from '@/game/store';

export default function StartScreen() {
  const [name, setName] = useState('');

  const handleStart = useCallback(() => {
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/aea8e36a-94f1-4772-9737-c49ef7894f35',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'StartScreen.tsx:handleStart',message:'handleStart called',data:{name},timestamp:Date.now(),hypothesisId:'H1'})}).catch(()=>{});
    // #endregion
    const streetName = name.trim() || 'Street';
    try {
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/aea8e36a-94f1-4772-9737-c49ef7894f35',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'StartScreen.tsx:before startGame',message:'calling startGame',data:{streetName},timestamp:Date.now(),hypothesisId:'H2'})}).catch(()=>{});
      // #endregion
      useGameStore.getState().startGame(streetName);
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/aea8e36a-94f1-4772-9737-c49ef7894f35',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'StartScreen.tsx:after startGame',message:'startGame returned',data:{},timestamp:Date.now(),hypothesisId:'H2'})}).catch(()=>{});
      // #endregion
    } catch (e) {
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/aea8e36a-94f1-4772-9737-c49ef7894f35',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'StartScreen.tsx:startGame catch',message:'startGame threw',data:{error:String(e)},timestamp:Date.now(),hypothesisId:'H2'})}).catch(()=>{});
      // #endregion
    }
  }, [name]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#0a0a0a] px-4">
      {/* Title */}
      <div className="text-center mb-12 animate-fade-in">
        <h1 className="text-6xl md:text-8xl font-bold text-[#39ff14] animate-pulse-green tracking-wider">
          $BLACK
        </h1>
        <div className="mt-3 text-xl md:text-2xl text-neutral-500 tracking-[0.2em] uppercase">
          Black Market Trading Game
        </div>
        <div className="mt-6 text-neutral-600 text-sm max-w-md mx-auto">
          Buy low. Sell high. Trust no one. Build your empire in 30 days.
        </div>
      </div>

      {/* Name Input */}
      <div className="w-full max-w-sm mb-6 animate-slide-up">
        <label className="block text-neutral-500 text-xs uppercase tracking-wider mb-2">
          Enter your street name
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleStart()}
          placeholder="e.g. Shadow, Ice, Blaze..."
          maxLength={20}
          className="w-full bg-[#141414] border border-[#2a2a2a] text-[#e5e5e5] px-4 py-3 rounded-lg
                     focus:border-[#39ff14] focus:outline-none focus:ring-1 focus:ring-[#39ff14]/30
                     placeholder-neutral-600 font-mono text-lg transition-all"
        />
        
        <button
          type="button"
          onClick={handleStart}
          className="w-full mt-4 bg-[#39ff14]/10 border border-[#39ff14]/30 text-[#39ff14] 
                     py-3 rounded-lg font-bold uppercase tracking-wider text-lg
                     hover:bg-[#39ff14]/20 hover:border-[#39ff14]/60 
                     transition-all duration-200 glow-green cursor-pointer"
        >
          Enter the Streets
        </button>
      </div>

      {/* Rules */}
      <div className="mt-12 text-neutral-600 text-xs max-w-md text-center space-y-1 animate-fade-in">
        <p>Travel between zones. Buy product. Sell for profit.</p>
        <p>Watch your heat. Avoid the cops. Or fight them.</p>
        <p>30 days. Make as much $BLACK as you can.</p>
      </div>

      {/* Version */}
      <div className="absolute bottom-4 text-neutral-700 text-xs">
        v0.1.0 — Phase 1: Single Player
      </div>
    </div>
  );
}
