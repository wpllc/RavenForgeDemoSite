import React from 'react';
import { EvidenceItem } from '../types';

interface EvidenceInspectorProps {
  evidence: Record<string, EvidenceItem>;
  selectedEvidenceId: string | null;
  onClose: () => void;
}

export const EvidenceInspector: React.FC<EvidenceInspectorProps> = ({
  evidence,
  selectedEvidenceId,
  onClose
}) => {
  const activeEv = selectedEvidenceId ? evidence[selectedEvidenceId] : null;

  return (
    <div className="w-full bg-[#0F1626] border border-[#24354F] rounded-lg p-4 flex flex-col h-full">
      <div className="flex justify-between items-center mb-3">
        <span className="text-xs uppercase tracking-widest text-[#8E9AAB] font-mono">Evidence Governance Inspector</span>
        {activeEv && (
          <button onClick={onClose} className="text-xs text-[#8E9AAB] hover:text-[#F0F4F8] font-mono">
            [Clear]
          </button>
        )}
      </div>

      <div className="flex-1 flex flex-col overflow-y-auto max-h-[220px]">
        {activeEv ? (
          <div className="bg-[#080C14] border border-[#24354F] rounded p-3 space-y-2 text-xs font-mono">
            <div className="flex justify-between items-center border-b border-[#172237] pb-1.5">
              <span className="text-[#00E676] font-bold">{activeEv.id}</span>
              <span className={`px-1 py-0.5 rounded text-[8px] uppercase ${activeEv.isStale ? 'bg-[#FF1744]/20 text-[#FF1744]' : 'bg-[#00E676]/20 text-[#00E676]'}`}>
                {activeEv.isStale ? 'Stale / Expired' : 'Active / Valid'}
              </span>
            </div>

            <div className="space-y-1 text-[#8E9AAB]">
              <div className="flex justify-between">
                <span>Source:</span>
                <span className="text-[#F0F4F8]">{activeEv.source} ({activeEv.sourceType})</span>
              </div>
              <div className="flex justify-between">
                <span>Value:</span>
                <span className="text-[#F0F4F8]">{JSON.stringify(activeEv.value)}</span>
              </div>
              <div className="flex justify-between">
                <span>Observed Time:</span>
                <span className="text-[#F0F4F8]">T+{activeEv.observationTime}s</span>
              </div>
              <div className="flex justify-between">
                <span>Ingestion Time:</span>
                <span className="text-[#F0F4F8]">T+{activeEv.ingestionTime}s</span>
              </div>
              <div className="flex justify-between">
                <span>Age:</span>
                <span className="text-[#F0F4F8]">{activeEv.age}s</span>
              </div>
              <div className="flex justify-between">
                <span>Reliability:</span>
                <span className="text-[#F0F4F8]">{(activeEv.reliability * 100).toFixed(0)}%</span>
              </div>
              <div className="flex justify-between">
                <span>Confidence:</span>
                <span className="text-[#00E676]">{(activeEv.confidence * 100).toFixed(0)}%</span>
              </div>
              <div className="flex justify-between">
                <span>Affected Assets:</span>
                <span className="text-[#F0F4F8]">{activeEv.affectedAssets.join(', ')}</span>
              </div>
            </div>

            <div className="bg-[#172237] p-2 rounded text-[10px] space-y-1">
              <div className="font-bold text-[#FFD600]">Expiration Condition:</div>
              <div className="text-[#8E9AAB]">Max allowed age: {activeEv.expirationThresholdSeconds}s</div>
              <div className="text-[#8E9AAB]">Revalidation rule: TRIG-STALE-DATA</div>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <span className="text-[10px] text-[#8E9AAB] font-mono block">Select any node/candidate/audit item or view active evidence ledger:</span>
            <div className="space-y-1.5">
              {Object.values(evidence).map((ev) => (
                <div key={ev.id} className="bg-[#080C14] hover:bg-[#172237] transition-all p-2 rounded border border-[#172237] flex justify-between items-center cursor-pointer">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-mono text-[#F0F4F8] font-bold">{ev.id}</span>
                    <span className="text-[8px] font-mono text-[#8E9AAB]">Src: {ev.source}</span>
                  </div>
                  <div className="text-right">
                    <span className={`text-[9px] font-mono font-bold block ${ev.isStale ? 'text-[#FF1744]' : 'text-[#00E676]'}`}>
                      {(ev.confidence * 100).toFixed(0)}% Conf
                    </span>
                    <span className="text-[8px] font-mono text-[#8E9AAB]">Age: {ev.age}s</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
