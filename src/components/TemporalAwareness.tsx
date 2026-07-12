import React from 'react';
import { EvidenceItem } from '../types';

interface TemporalAwarenessProps {
  evidence: Record<string, EvidenceItem>;
  virtualTime: number;
}

export const TemporalAwareness: React.FC<TemporalAwarenessProps> = ({ evidence, virtualTime }) => {
  return (
    <div className="w-full bg-[#0F1626] border border-[#24354F] rounded-lg p-4 flex flex-col h-full">
      <span className="text-xs uppercase tracking-widest text-[#8E9AAB] font-mono mb-3">Temporal Awareness Layer</span>

      <div className="space-y-3 flex-1 flex flex-col justify-between">
        {/* Dynamic assumptions check */}
        <div className="bg-[#080C14] border border-[#172237] rounded p-2.5 space-y-2">
          <span className="text-[10px] text-[#8E9AAB] uppercase font-mono font-bold">Assumption Integrity</span>
          <div className="space-y-1.5 text-xs font-mono">
            {Object.values(evidence).map((ev) => {
              const maxAge = ev.expirationThresholdSeconds;
              const isStale = ev.age >= maxAge;

              return (
                <div key={ev.id} className="flex justify-between items-center bg-[#172237]/50 p-1.5 rounded">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-[#F0F4F8] truncate max-w-[120px]">{ev.source}</span>
                    <span className="text-[8px] text-[#8E9AAB]">Threshold: {maxAge}s</span>
                  </div>
                  <div className="text-right flex items-center space-x-2">
                    <span className="text-[9px] text-[#8E9AAB]">Age: {ev.age}s</span>
                    <span className={`text-[9px] font-bold px-1 rounded uppercase ${isStale ? 'bg-[#FF1744]/20 text-[#FF1744]' : 'bg-[#00E676]/20 text-[#00E676]'}`}>
                      {isStale ? 'Stale' : 'Fresh'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Confidence Decay Telemetry */}
        <div className="border-t border-[#172237] pt-2">
          <div className="flex justify-between items-center text-[10px] font-mono text-[#8E9AAB] mb-1">
            <span>SLOW DRIFT / DECAY RATE</span>
            <span className="text-[#FFD600]">-1.2% / sec</span>
          </div>
          <p className="text-[9px] text-[#8E9AAB] font-mono leading-snug">
            As raw sensor feeds age without revalidation sweeps, confidence values decay, shifting preferred plans to <span className="text-[#FFD600]">DEFERRED</span> safety holds.
          </p>
        </div>
      </div>
    </div>
  );
};
