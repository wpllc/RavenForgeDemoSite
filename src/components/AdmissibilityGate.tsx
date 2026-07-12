import React from 'react';
import { AdmissibilityResult, CandidateFuture } from '../types';

interface AdmissibilityGateProps {
  admissibility: AdmissibilityResult;
  candidates: CandidateFuture[];
}

export const AdmissibilityGate: React.FC<AdmissibilityGateProps> = ({ admissibility, candidates }) => {
  const preferred = candidates.find((c) => c.id === admissibility.preferredCandidateId);
  const decision = admissibility.decision;

  // Gate Theme mapping
  let bgTheme = 'bg-[#172237]';
  let borderTheme = 'border-[#24354F]';
  let textTheme = 'text-[#8E9AAB]';
  if (decision === 'APPROVED') {
    bgTheme = 'bg-[#00E676]/10';
    borderTheme = 'border-[#00E676]';
    textTheme = 'text-[#00E676]';
  } else if (decision === 'BLOCKED') {
    bgTheme = 'bg-[#FF1744]/10';
    borderTheme = 'border-[#FF1744]';
    textTheme = 'text-[#FF1744]';
  } else if (decision === 'ESCALATED') {
    bgTheme = 'bg-[#FFD600]/10';
    borderTheme = 'border-[#FFD600]';
    textTheme = 'text-[#FFD600]';
  }

  return (
    <div className="w-full bg-[#0F1626] border border-[#24354F] rounded-lg p-4 flex flex-col h-full justify-between">
      <div>
        <span className="text-xs uppercase tracking-widest text-[#8E9AAB] font-mono mb-3 block">Admissibility Gate</span>

        {/* Central Gate Status Display */}
        <div className={`border rounded p-3 text-center mb-3 transition-all ${bgTheme} ${borderTheme}`}>
          <span className="text-[10px] uppercase font-mono text-[#8E9AAB] block">Gate Decision</span>
          <span className={`text-xl font-bold font-mono uppercase ${textTheme}`}>{decision}</span>
          {preferred && (
            <span className="text-[10px] text-[#F0F4F8] font-mono block mt-1">
              Target: {preferred.name}
            </span>
          )}
        </div>

        {/* Evaluation Checklist */}
        <div className="space-y-1.5 mb-3">
          {admissibility.checks.map((c) => (
            <div key={c.id} className="flex justify-between items-center text-[10px] font-mono bg-[#080C14] p-1.5 rounded border border-[#172237]">
              <span className="text-[#8E9AAB] truncate max-w-[200px]">{c.name}</span>
              <span className={`font-bold px-1 rounded uppercase shrink-0 ${
                c.status === 'PASS' ? 'bg-[#00E676]/20 text-[#00E676]' : c.status === 'FAIL' ? 'bg-[#FF1744]/20 text-[#FF1744]' : 'bg-[#FFD600]/20 text-[#FFD600]'
              }`}>
                {c.status}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Decision Boundaries (Preserving Four Distinct States) */}
      <div className="border-t border-[#24354F] pt-3 text-[10px] font-mono space-y-1.5 bg-[#080C14] p-2 rounded">
        <div className="flex justify-between">
          <span className="text-[#8E9AAB]">1. Preferred:</span>
          <span className="text-[#F0F4F8] font-bold">{preferred ? preferred.name.split(' (')[0] : 'None'}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#8E9AAB]">2. Admissible:</span>
          <span className="text-[#00E676] font-bold">{admissibility.admissibleCandidateIds.length} Routes</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#8E9AAB]">3. Authorized:</span>
          <span className="text-[#FFD600] font-bold">{decision === 'APPROVED' ? 'Yes' : decision === 'ESCALATED' ? 'Awaiting Human' : 'Blocked'}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#8E9AAB]">4. Executed:</span>
          <span className="text-[#F0F4F8] font-bold">{decision === 'APPROVED' ? 'Bounded Action Active' : 'None'}</span>
        </div>
      </div>
    </div>
  );
};
