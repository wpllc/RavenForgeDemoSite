import React from 'react';
import { CandidateFuture } from '../types';

interface CandidateWorkspaceProps {
  candidates: CandidateFuture[];
  selectedCandidateId: string;
  onSelectCandidate: (id: string) => void;
}

export const CandidateWorkspace: React.FC<CandidateWorkspaceProps> = ({
  candidates,
  selectedCandidateId,
  onSelectCandidate
}) => {
  return (
    <div className="w-full bg-[#0F1626] border border-[#24354F] rounded-lg p-4 flex flex-col h-full">
      <span className="text-xs uppercase tracking-widest text-[#8E9AAB] font-mono mb-3">Candidate Future Workspace</span>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 flex-1">
        {candidates.map((c) => {
          const isSelected = c.id === selectedCandidateId;

          // Color & Status Styling mapping
          let borderTheme = 'border-[#24354F]';
          let badgeTheme = 'bg-[#172237] text-[#8E9AAB]';
          if (c.state === 'PREFERRED') {
            borderTheme = 'border-[#00E676] shadow-[0_0_10px_rgba(0,230,118,0.15)]';
            badgeTheme = 'bg-[#00E676]/20 text-[#00E676]';
          } else if (c.state === 'FORBIDDEN' || c.state === 'IMPOSSIBLE') {
            borderTheme = 'border-[#FF1744]';
            badgeTheme = 'bg-[#FF1744]/20 text-[#FF1744]';
          } else if (c.state === 'ESCALATED') {
            borderTheme = 'border-[#FFD600] animate-pulse';
            badgeTheme = 'bg-[#FFD600]/20 text-[#FFD600]';
          } else if (c.state === 'DEFERRED') {
            borderTheme = 'border-[#FFB300]';
            badgeTheme = 'bg-[#FFB300]/20 text-[#FFB300]';
          }

          return (
            <div
              key={c.id}
              className={`bg-[#080C14] border rounded p-3 flex flex-col justify-between cursor-pointer hover:border-[#8E9AAB]/50 transition-all ${borderTheme} ${
                isSelected ? 'ring-1 ring-[#F0F4F8]' : ''
              }`}
              onClick={() => onSelectCandidate(c.id)}
            >
              {/* Header */}
              <div>
                <div className="flex justify-between items-start mb-1.5">
                  <span className="text-[11px] font-bold text-[#F0F4F8] font-mono leading-tight">{c.name}</span>
                  <span className={`text-[8px] font-mono uppercase px-1 rounded font-bold shrink-0 ${badgeTheme}`}>
                    {c.state}
                  </span>
                </div>
                <p className="text-[10px] text-[#8E9AAB] leading-snug mb-2 font-mono">{c.action}</p>
              </div>

              {/* Telemetry and Gate outcomes */}
              <div className="border-t border-[#172237] pt-2 mt-2 space-y-1.5 text-[9px] font-mono text-[#8E9AAB]">
                <div className="flex justify-between">
                  <span>Confidence:</span>
                  <span className="text-[#F0F4F8]">{(c.confidence * 100).toFixed(0)}%</span>
                </div>
                <div className="flex justify-between">
                  <span>Admissibility:</span>
                  <span className={c.admissibilityResult === 'APPROVED' ? 'text-[#00E676]' : 'text-[#FF1744]'}>
                    {c.admissibilityResult}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Exit Options:</span>
                  <span className="text-[#F0F4F8] truncate max-w-[80px]">{c.exitPaths.join(', ')}</span>
                </div>

                {/* Micro visual progress line */}
                <div className="w-full bg-[#172237] h-1 rounded overflow-hidden mt-1">
                  <div
                    className="h-full"
                    style={{
                      width: `${c.confidence * 100}%`,
                      backgroundColor: c.state === 'FORBIDDEN' || c.state === 'IMPOSSIBLE' ? '#FF1744' : '#00E676'
                    }}
                  ></div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
