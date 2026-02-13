'use client';

import { useGameStore } from '@/game/store';

const AVATAR_OPTIONS = [
  '/avatars/avatar_1.png',
  '/avatars/avatar_2.png',
  '/avatars/avatar_3.png',
  '/avatars/avatar_4.png',
  '/avatars/avatar_5.png',
  '/avatars/avatar_6.png',
];

export default function AvatarMarketScreen() {
  const { hasAvatarNft, acquireAvatar } = useGameStore();

  const handleBack = () => {
    useGameStore.setState({ gamePhase: 'playing' });
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#0a0a0a] px-4">
      <div className="w-full max-w-lg animate-fade-in">
        <div className="bg-[#141414] border border-[#2a2a2a] rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[#e5e5e5] font-bold text-xl flex items-center gap-2">
              <span>👤</span>
              Avatar market
            </h2>
            {hasAvatarNft && (
              <button
                onClick={handleBack}
                className="text-neutral-500 hover:text-[#e5e5e5] text-sm border border-[#2a2a2a]
                           hover:border-neutral-600 px-3 py-1.5 rounded-lg transition-all"
              >
                Back
              </button>
            )}
          </div>
          <p className="text-neutral-500 text-sm mb-6">
            {hasAvatarNft
              ? 'Get another avatar. Acquire one below to switch.'
              : 'You need an avatar to play. Acquire one below (mock: free).'}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {AVATAR_OPTIONS.map((url) => (
              <div
                key={url}
                className="flex flex-col items-center gap-2 p-3 rounded-lg bg-[#0a0a0a] border border-[#2a2a2a]"
              >
                <div className="w-20 h-20 rounded-lg overflow-hidden bg-[#1a1a1a] border border-[#2a2a2a]">
                  <img src={url} alt="" className="w-full h-full object-cover" />
                </div>
                <button
                  onClick={() => acquireAvatar(url)}
                  className="w-full text-xs px-3 py-2 rounded bg-[#39ff14]/10 border border-[#39ff14]/30 text-[#39ff14] hover:bg-[#39ff14]/20 transition-all"
                >
                  Acquire
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
