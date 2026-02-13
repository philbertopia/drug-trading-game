'use client';

import { useEffect } from 'react';
import { useGameStore } from '@/game/store';
import StartScreen from '@/components/StartScreen';
import GameScreen from '@/components/GameScreen';
import GameOver from '@/components/GameOver';
import AvatarMarketScreen from '@/components/AvatarMarketScreen';

export default function Home() {
  const gamePhase = useGameStore(s => s.gamePhase);
  const hasAvatarNft = useGameStore(s => s.hasAvatarNft);

  // Safety gate: cannot play without an avatar
  useEffect(() => {
    if (gamePhase === 'playing' && !hasAvatarNft) {
      useGameStore.setState({ gamePhase: 'avatar_market' });
    }
  }, [gamePhase, hasAvatarNft]);

  // #region agent log
  if (typeof window !== 'undefined') {
    fetch('http://127.0.0.1:7242/ingest/aea8e36a-94f1-4772-9737-c49ef7894f35',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'page.tsx:render',message:'Home render gamePhase',data:{gamePhase},timestamp:Date.now(),hypothesisId:'H4'})}).catch(()=>{});
  }
  // #endregion
  if (gamePhase === 'start') {
    return <StartScreen key="start" />;
  }

  if (gamePhase === 'avatar_market') {
    return <AvatarMarketScreen key="avatar_market" />;
  }

  if (gamePhase === 'game_over') {
    return <GameOver key="game_over" />;
  }

  return <GameScreen key="playing" />;
}
