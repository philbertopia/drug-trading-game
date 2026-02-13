'use client';

import { useGameStore } from '@/game/store';
import { ZONES } from '@/game/zones';
import PlayerStats from './PlayerStats';
import GearPanel from './GearPanel';
import CrewPanel from './CrewPanel';
import ZoneMap from './ZoneMap';
import RecruitPanel from './RecruitPanel';
import Inventory from './Inventory';
import Marketplace from './Marketplace';
import DealBoard from './DealBoard';
import MeetScreen from './MeetScreen';
import CombatScreen from './CombatScreen';
import EventModal from './EventModal';
import MessageLog from './MessageLog';
import HospitalScreen from './HospitalScreen';
import AvatarScreen from './AvatarScreen';

export default function GameScreen() {
  const { gamePhase, currentZone, currentEvent, advanceDay, enterMarketplace, openAvatarScreen, enterHospital } = useGameStore();
  const zone = ZONES[currentZone];

  return (
    <div className="min-h-screen bg-[#0a0a0a] pb-8">
      {/* Top Bar */}
      <div className="border-b border-[#2a2a2a] bg-[#0a0a0a]/90 backdrop-blur sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-[#39ff14] font-bold text-xl tracking-wider">
            $BLACK
            <span className="text-neutral-500 font-normal text-sm tracking-wider ml-2">Black Market Trading Game</span>
          </h1>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-lg">{zone.emoji}</span>
            <span className="text-[#e5e5e5] font-bold">{zone.name}</span>
            <span className="text-neutral-600">|</span>
            <span className="text-xs uppercase tracking-wider" style={{ color: zone.color }}>
              {zone.difficulty}
            </span>
          </div>
        </div>
      </div>

      {/* Event Modal */}
      {currentEvent && gamePhase === 'event' && <EventModal />}

      <div className="max-w-6xl mx-auto px-4 mt-6">
        {/* Meet Screen - Full width overlay */}
        {gamePhase === 'meet' && (
          <div className="mb-6">
            <MeetScreen />
          </div>
        )}

        {/* Combat Screen - Full width */}
        {gamePhase === 'combat' && (
          <div className="mb-6">
            <CombatScreen />
          </div>
        )}

        {/* Marketplace - Full width */}
        {gamePhase === 'marketplace' && (
          <div className="mb-6">
            <Marketplace />
          </div>
        )}

        {/* Hospital - Full width */}
        {gamePhase === 'hospital' && (
          <div className="mb-6">
            <HospitalScreen />
          </div>
        )}

        {/* Avatar / Character - Full width */}
        {gamePhase === 'avatar' && (
          <div className="mb-6">
            <AvatarScreen />
          </div>
        )}

        {/* Main Game Layout */}
        {(gamePhase === 'playing' || gamePhase === 'event') && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column: Stats + Gear + Crew + Inventory */}
            <div className="space-y-4">
              <PlayerStats />
              <GearPanel />
              <CrewPanel />
              <Inventory />
            </div>

            {/* Center Column: Actions + Deals */}
            <div className="space-y-4">
              {/* Action Buttons */}
              <div className="bg-[#141414] border border-[#2a2a2a] rounded-lg p-4">
                <h2 className="text-neutral-400 text-xs uppercase tracking-wider mb-3">Actions</h2>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={openAvatarScreen}
                    className="py-3 rounded-lg font-bold text-sm uppercase tracking-wider
                               bg-[#a855f7]/10 border border-[#a855f7]/30 text-[#a855f7]
                               hover:bg-[#a855f7]/20 transition-all"
                  >
                    👤 Character
                  </button>
                  <button
                    onClick={enterMarketplace}
                    className="py-3 rounded-lg font-bold text-sm uppercase tracking-wider
                               bg-[#39ff14]/10 border border-[#39ff14]/30 text-[#39ff14]
                               hover:bg-[#39ff14]/20 transition-all"
                  >
                    🏪 The Store
                  </button>
                  <button
                    onClick={enterHospital}
                    className="py-3 rounded-lg font-bold text-sm uppercase tracking-wider
                               bg-[#22c55e]/10 border border-[#22c55e]/30 text-[#22c55e]
                               hover:bg-[#22c55e]/20 transition-all"
                  >
                    🏥 Hospital
                  </button>
                  <button
                    onClick={advanceDay}
                    className="py-3 rounded-lg font-bold text-sm uppercase tracking-wider
                               bg-neutral-800/50 border border-[#2a2a2a] text-neutral-400
                               hover:bg-neutral-700/50 hover:text-[#e5e5e5] transition-all"
                  >
                    ⏭️ Wait a Day
                  </button>
                </div>
              </div>

              {/* Street Deals */}
              <DealBoard />
            </div>

            {/* Right Column: Zone Map + Recruits + Log */}
            <div className="space-y-4">
              <ZoneMap />
              <RecruitPanel />
              <MessageLog />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
