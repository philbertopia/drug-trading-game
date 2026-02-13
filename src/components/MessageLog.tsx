'use client';

import { useRef, useEffect } from 'react';
import { useGameStore } from '@/game/store';

export default function MessageLog() {
  const { messageLog } = useGameStore();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messageLog]);

  const typeColors: Record<string, string> = {
    info: '#737373',
    success: '#39ff14',
    danger: '#ef4444',
    warning: '#f97316',
    police: '#3b82f6',
  };

  const typeIcons: Record<string, string> = {
    info: '›',
    success: '✓',
    danger: '✗',
    warning: '⚠',
    police: '🚔',
  };

  return (
    <div className="bg-[#141414] border border-[#2a2a2a] rounded-lg p-4">
      <h2 className="text-neutral-400 text-xs uppercase tracking-wider mb-3">Activity Log</h2>
      
      <div
        ref={scrollRef}
        className="max-h-48 overflow-y-auto space-y-1.5 pr-1"
      >
        {messageLog.length === 0 ? (
          <div className="text-neutral-600 text-xs text-center py-2">No activity yet.</div>
        ) : (
          messageLog.map((msg) => (
            <div key={msg.id} className="flex gap-2 text-xs animate-slide-up">
              <span className="text-neutral-600 shrink-0">D{msg.day}</span>
              <span style={{ color: typeColors[msg.type] }}>
                {typeIcons[msg.type]}
              </span>
              <span style={{ color: typeColors[msg.type] + 'cc' }}>
                {msg.text}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
