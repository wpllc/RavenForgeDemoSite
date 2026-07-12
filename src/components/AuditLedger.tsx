import React, { useState } from 'react';
import { AuditEntry } from '../types';

interface AuditLedgerProps {
  auditTrail: AuditEntry[];
  onSeekSnapshot: (timestamp: number) => void;
  activeReplayTime: number | null;
}

export const AuditLedger: React.FC<AuditLedgerProps> = ({
  auditTrail,
  onSeekSnapshot,
  activeReplayTime
}) => {
  const [selectedEntry, setSelectedEntry] = useState<AuditEntry | null>(null);

  return (
    <div className="w-full bg-[#0F1626] border border-[#24354F] rounded-lg p-4 flex flex-col h-full overflow-hidden">
      <div className="flex justify-between items-center mb-3">
        <span className="text-xs uppercase tracking-widest text-[#8E9AAB] font-mono">Chained Immutable Audit Ledger</span>
        <div className="flex items-center space-x-1">
          <span className="w-1.5 h-1.5 rounded-full bg-[#00E676]"></span>
          <span className="text-[9px] text-[#00E676] font-mono">APPEND-ONLY SECURED</span>
        </div>
      </div>

      <div className="flex-1 overflow-x-auto min-h-[140px] max-h-[220px]">
        <table className="w-full text-[10px] font-mono text-left border-collapse">
          <thead>
            <tr className="border-b border-[#24354F] text-[#8E9AAB] text-[9px] uppercase">
              <th className="pb-1">Time</th>
              <th className="pb-1">Gate State</th>
              <th className="pb-1">Target Event</th>
              <th className="pb-1">Ledger Integrity Hash</th>
              <th className="pb-1 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#172237] text-[#F0F4F8]">
            {auditTrail.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-[#8E9AAB]">No ledger entries compiled.</td>
              </tr>
            ) : (
              auditTrail.map((entry, idx) => {
                const isReplayingThis = activeReplayTime === entry.timestamp;

                return (
                  <tr
                    key={idx}
                    className={`hover:bg-[#172237]/50 transition-colors cursor-pointer ${
                      isReplayingThis ? 'bg-[#00E676]/10 text-[#00E676]' : ''
                    }`}
                    onClick={() => setSelectedEntry(entry)}
                  >
                    <td className="py-2">T+{entry.timestamp}s</td>
                    <td className="py-2">
                      <span className={`px-1 py-0.5 rounded text-[8px] font-bold ${
                        entry.gateResult === 'APPROVED' ? 'bg-[#00E676]/20 text-[#00E676]' : 'bg-[#FF1744]/20 text-[#FF1744]'
                      }`}>
                        {entry.gateResult}
                      </span>
                    </td>
                    <td className="py-2 truncate max-w-[120px]">{entry.explanation.slice(0, 30)}...</td>
                    <td className="py-2 text-[#8E9AAB] text-[8px] font-bold">{entry.demoIntegrityChainHash}</td>
                    <td className="py-2 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSeekSnapshot(entry.timestamp);
                        }}
                        className="text-[9px] text-[#FFD600] hover:underline"
                      >
                        {isReplayingThis ? '[Active Replay]' : '[Seek Time]'}
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Row detail drawer popover */}
      {selectedEntry && (
        <div className="bg-[#080C14] border border-[#24354F] rounded p-2.5 mt-2 text-[10px] font-mono space-y-1 text-[#8E9AAB]">
          <div className="flex justify-between items-center text-[#F0F4F8] border-b border-[#172237] pb-1">
            <span className="font-bold">Ledger Details (T+{selectedEntry.timestamp}s)</span>
            <button onClick={() => setSelectedEntry(null)} className="text-[9px] text-[#FF1744]">[Close]</button>
          </div>
          <div>
            <span className="text-[#FFD600]">Details:</span> {selectedEntry.explanation}
          </div>
          <div>
            <span className="text-[#FFD600]">Triggered Policies:</span> {selectedEntry.triggeredRuleIds.join(', ') || 'None'}
          </div>
          <div className="flex justify-between">
            <span>Auth Path Hash Chain:</span>
            <span className="text-[#F0F4F8] font-bold">{selectedEntry.demoIntegrityChainHash}</span>
          </div>
        </div>
      )}
    </div>
  );
};
