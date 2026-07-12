import React from 'react';
import { NormalizedEvent } from '../types';

interface EventStreamProps {
  events: NormalizedEvent[];
}

export const EventStream: React.FC<EventStreamProps> = ({ events }) => {
  return (
    <div className="w-full bg-[#0F1626] border border-[#24354F] rounded-lg p-4 flex flex-col h-full overflow-hidden">
      <span className="text-xs uppercase tracking-widest text-[#8E9AAB] font-mono mb-3">Event Normalization Stream</span>

      <div className="flex-1 overflow-y-auto space-y-2 max-h-[220px]">
        {events.length === 0 ? (
          <div className="text-center text-[#8E9AAB] font-mono text-xs py-10">No normalized events ingested yet.</div>
        ) : (
          [...events].reverse().map((e) => (
            <div key={e.id} className="bg-[#080C14] border border-[#172237] rounded p-2.5 flex flex-col space-y-1.5 hover:border-[#24354F] transition-all">
              <div className="flex justify-between items-center">
                <span className="text-[10px] text-[#00E676] font-mono font-bold bg-[#00E676]/10 px-1 rounded truncate max-w-[150px]">
                  {e.eventType}
                </span>
                <span className="text-[9px] text-[#8E9AAB] font-mono">T+{e.timestamp}s</span>
              </div>

              <div className="text-[11px] text-[#F0F4F8] font-mono font-medium">
                {e.rawInput}
              </div>

              <div className="grid grid-cols-2 gap-2 text-[9px] font-mono text-[#8E9AAB] border-t border-[#172237] pt-1">
                <div>
                  <span>Source: </span>
                  <span className="text-[#F0F4F8]">{e.source}</span>
                </div>
                <div>
                  <span>Confidence: </span>
                  <span className="text-[#00E676]">{(e.confidence * 100).toFixed(0)}%</span>
                </div>
                <div>
                  <span>Asset: </span>
                  <span className="text-[#F0F4F8]">{e.affectedAssets.join(', ')}</span>
                </div>
                <div>
                  <span>Reval Triggered: </span>
                  <span className={e.revalidationInitiated ? 'text-[#FFD600]' : 'text-[#8E9AAB]'}>
                    {e.revalidationInitiated ? 'YES' : 'NO'}
                  </span>
                </div>
              </div>

              {e.triggeredRules.length > 0 && (
                <div className="text-[9px] font-mono bg-[#172237] p-1 rounded flex items-center space-x-1">
                  <span className="text-[#FFD600] font-bold">Rules:</span>
                  <span className="text-[#F0F4F8] text-[8px] truncate">{e.triggeredRules.join(', ')}</span>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
