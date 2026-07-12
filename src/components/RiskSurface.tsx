import React, { useState } from 'react';
import { CandidateFuture } from '../types';

interface RiskSurfaceProps {
  candidates: CandidateFuture[];
  selectedCandidateId: string;
  onSelectCandidate: (id: string) => void;
}

export const RiskSurface: React.FC<RiskSurfaceProps> = ({
  candidates,
  selectedCandidateId,
  onSelectCandidate
}) => {
  const activeCand = candidates.find((c) => c.id === selectedCandidateId) || candidates[0];

  return (
    <div className="w-full bg-[#0F1626] border border-[#24354F] rounded-lg p-4 flex flex-col h-full">
      <span className="text-xs uppercase tracking-widest text-[#8E9AAB] font-mono mb-3">Active Risk Surface</span>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
        {/* SVG Coordinate Plot */}
        <div className="bg-[#080C14] border border-[#172237] rounded p-2 flex flex-col items-center justify-center min-h-[160px] relative">
          <span className="absolute top-2 left-2 text-[8px] text-[#8E9AAB] uppercase font-mono">Risk Coordinate Grid</span>

          <svg className="w-full h-full max-h-[140px]" viewBox="0 0 200 120" fill="none">
            {/* Axis */}
            <line x1="20" y1="100" x2="190" y2="100" stroke="#24354F" strokeWidth="1" />
            <line x1="20" y1="10" x2="20" y2="100" stroke="#24354F" strokeWidth="1" />

            {/* Labels */}
            <text x="105" y="112" fill="#8E9AAB" fontSize="6" textAnchor="middle" fontFamily="monospace">CONSEQUENCE (IMPACT)</text>
            <text x="8" y="55" fill="#8E9AAB" fontSize="6" textAnchor="middle" transform="rotate(-90 8 55)" fontFamily="monospace">PROBABILITY</text>

            {/* Plot Candidates */}
            {candidates.map((c) => {
              const x = 20 + c.riskScore * 150;
              const y = 100 - (c.riskDecomposition[0]?.score || 0.1) * 80;
              const isSelected = c.id === selectedCandidateId;
              const haloRadius = Math.max(4, (1 - c.confidence) * 15);

              // Color based on status
              const color =
                c.state === 'FORBIDDEN' || c.state === 'IMPOSSIBLE'
                  ? '#FF1744'
                  : c.state === 'PREFERRED'
                  ? '#00E676'
                  : c.state === 'ESCALATED'
                  ? '#FFD600'
                  : '#8E9AAB';

              return (
                <g key={c.id} className="cursor-pointer" onClick={() => onSelectCandidate(c.id)}>
                  {/* Uncertainty Halo */}
                  <circle cx={x} cy={y} r={haloRadius} fill={color} fillOpacity="0.1" stroke={color} strokeWidth="0.5" strokeDasharray="2,2" />
                  {/* Coordinate Point */}
                  <circle cx={x} cy={y} r="4" fill={color} stroke={isSelected ? '#F0F4F8' : 'none'} strokeWidth="1" />
                  {/* Short Name Tag */}
                  <text x={x} y={y - 8} fill={isSelected ? '#F0F4F8' : '#8E9AAB'} fontSize="5" fontWeight={isSelected ? 'bold' : 'normal'} textAnchor="middle" fontFamily="monospace">
                    {c.id.split('-').pop()}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Selected Candidate Risk Details */}
        {activeCand && (
          <div className="flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-bold text-[#F0F4F8] font-mono truncate">{activeCand.name}</span>
                <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-[#172237] text-[#FFD600]">
                  Risk: {activeCand.riskScore.toFixed(2)}
                </span>
              </div>

              {/* Decomposition Bars */}
              <div className="space-y-1.5">
                {activeCand.riskDecomposition.map((d, idx) => (
                  <div key={idx} className="flex flex-col">
                    <div className="flex justify-between text-[9px] font-mono text-[#8E9AAB]">
                      <span>{d.dimension}</span>
                      <span>{(d.score * 100).toFixed(0)}%</span>
                    </div>
                    <div className="w-full bg-[#172237] h-1 rounded overflow-hidden">
                      <div
                        className="bg-[#00E676] h-full"
                        style={{
                          width: `${d.score * 100}%`,
                          backgroundColor: d.score > 0.75 ? '#FF1744' : d.score > 0.4 ? '#FFD600' : '#00E676'
                        }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Reversibility & Tail-Risk Indicators */}
            <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-[#172237]">
              <div className="flex flex-col bg-[#172237] p-1.5 rounded">
                <span className="text-[8px] text-[#8E9AAB] uppercase font-mono">Reversibility</span>
                <span className={`text-[10px] font-mono font-bold uppercase mt-0.5 ${
                  activeCand.reversibility === 'HIGH' ? 'text-[#00E676]' : activeCand.reversibility === 'MEDIUM' ? 'text-[#FFD600]' : 'text-[#FF1744]'
                }`}>
                  {activeCand.reversibility}
                </span>
              </div>

              <div className="flex flex-col bg-[#172237] p-1.5 rounded">
                <span className="text-[8px] text-[#8E9AAB] uppercase font-mono">Tail Risk</span>
                <span className={`text-[10px] font-mono font-bold mt-0.5 ${
                  activeCand.riskScore > 0.7 ? 'text-[#FF1744]' : 'text-[#8E9AAB]'
                }`}>
                  {activeCand.riskScore > 0.7 ? 'CATASTROPHIC' : 'CONTAINED'}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
