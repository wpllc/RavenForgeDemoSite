import React, { useState } from 'react';
import { HumanDecision, CandidateFuture, GateDecision } from '../types';

interface HumanInterventionProps {
  decisionState: HumanDecision;
  scenarioId: string;
  readOnly: boolean;
  candidates: CandidateFuture[];
  admissibilityDecision: GateDecision;
  onHumanAction: (action: 'APPROVE' | 'REJECT' | 'DEFER' | 'OVERRIDE', details?: any) => void;
}

export const HumanIntervention: React.FC<HumanInterventionProps> = ({
  decisionState,
  scenarioId,
  readOnly,
  candidates,
  admissibilityDecision,
  onHumanAction
}) => {
  const [showOverrideForm, setShowOverrideForm] = useState(false);
  const [authority, setAuthority] = useState<'OPERATOR' | 'SUPERVISOR' | 'COMMANDER'>('OPERATOR');
  const [reason, setReason] = useState('');
  const [ack1, setAck1] = useState(false);
  const [ack2, setAck2] = useState(false);
  const [selectedRule, setSelectedRule] = useState('CONST-AIR-SAFETY');
  const [overrideError, setOverrideError] = useState<string | null>(null);

  const escalatedCandidates = candidates.filter((c) => c.state === 'ESCALATED');
  const isEscalated = admissibilityDecision === 'ESCALATED' || escalatedCandidates.length > 0;

  const handleOverrideSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) {
      setOverrideError('Override reason is required.');
      return;
    }
    if (!ack1 || !ack2) {
      setOverrideError('You must acknowledge all consequences.');
      return;
    }

    // Physical impossibility cannot be overridden!
    if (selectedRule === 'CONST-PHYSICAL-PASSABLE') {
      setOverrideError('CRITICAL LOCKOUT: PHYSICAL BOUNDARY VIOLATION IS NON-OVERRIDABLE. (Bridge washed out/Flooding level critical).');
      return;
    }

    setOverrideError(null);
    onHumanAction('OVERRIDE', {
      authorityLevel: authority,
      reason,
      acknowledgedConsequences: [
        'Exposing air assets to high-risk missile envelopes',
        'Irrevocable audit logging of safety boundary breach'
      ],
      overriddenRuleId: selectedRule,
      executionBoundary: 'SAM Zone corridor flight'
    });
    setShowOverrideForm(false);
  };

  if (scenarioId === 'COLD_AISLE') {
    const technician = candidates.find(c => c.id === 'CANDIDATE-COLD-TECH');
    const blocked = !technician || ['IMPOSSIBLE','FORBIDDEN'].includes(technician.state);
    const request = (action: 'APPROVE' | 'REJECT' | 'DEFER') =>
      onHumanAction(action,{candidateId:'CANDIDATE-COLD-TECH',authority:action === 'APPROVE' ? 'SUPERVISOR' : 'OPERATOR'});
    return <div className="w-full bg-[#0F1626] border border-[#24354F] rounded-lg p-4 text-xs font-mono space-y-2">
      <div className="text-[#8E9AAB] uppercase">Human Control Deck — Simulation Only</div>
      <p>Technician dispatch: {technician?.state || 'Unavailable'}. {technician?.admissibilityReason}</p>
      <p>Approval simulates a supervisor, binds current dependencies and expires after 30 virtual seconds. It is not authenticated personnel authority.</p>
      <button disabled={readOnly || blocked} onClick={() => request('APPROVE')} className="block border rounded p-2 disabled:opacity-40">Simulate scoped supervisor approval</button>
      <button disabled={readOnly || blocked} onClick={() => request('REJECT')} className="block border rounded p-2 disabled:opacity-40">Reject technician dispatch</button>
      <button disabled={readOnly || blocked} onClick={() => request('DEFER')} className="block border rounded p-2 disabled:opacity-40">Defer technician dispatch</button>
      <p>Hard physical limits cannot be overridden. Historical replay is read-only.</p>
    </div>;
  }
  return (
    <div className="w-full bg-[#0F1626] border border-[#24354F] rounded-lg p-4 flex flex-col h-full justify-between">
      <div>
        <span className="text-xs uppercase tracking-widest text-[#8E9AAB] font-mono mb-3 block">Human Control Deck</span>

        {isEscalated ? (
          <div className="bg-[#FFD600]/10 border border-[#FFD600] rounded p-3 text-xs font-mono space-y-2 mb-3">
            <div className="font-bold text-[#FFD600] flex items-center space-x-1">
              <span>⚠️ ACTION REQUIRED: ESCALATION DETECTED</span>
            </div>
            <p className="text-[#8E9AAB] text-[10px]">
              System requires supervisor sign-off to authorize payload release or dispatch personnel.
            </p>
            <div className="flex space-x-2 pt-1">
              <button
                onClick={() => onHumanAction('APPROVE')}
                className="bg-[#00E676] hover:bg-[#00c868] text-[#080C14] px-2.5 py-1 rounded text-[10px] font-bold font-mono transition-all"
              >
                AUTHORIZE PAYLOAD
              </button>
              <button
                onClick={() => onHumanAction('REJECT')}
                className="bg-[#FF1744] hover:bg-[#d61036] text-[#F0F4F8] px-2.5 py-1 rounded text-[10px] font-bold font-mono transition-all"
              >
                ABORT / HOLD
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center py-6 border border-dashed border-[#24354F] rounded text-xs text-[#8E9AAB] font-mono mb-3">
            <span>Nominal Operations. Gate holding decision authority.</span>
          </div>
        )}
      </div>

      {/* Break Glass Controls */}
      <div className="border-t border-[#24354F] pt-3">
        {!showOverrideForm ? (
          <button
            onClick={() => setShowOverrideForm(true)}
            className="w-full bg-[#FF1744]/15 hover:bg-[#FF1744]/25 border border-[#FF1744] text-[#FF1744] text-[10px] font-mono font-bold py-1.5 rounded transition-all"
          >
            🔥 INITIATE BREAK-GLASS OVERRIDE
          </button>
        ) : (
          <form onSubmit={handleOverrideSubmit} className="bg-[#080C14] border border-[#FF1744] rounded p-3 text-xs font-mono space-y-2">
            <div className="flex justify-between items-center border-b border-[#FF1744]/30 pb-1">
              <span className="text-[#FF1744] font-bold">EMERGENCY OVERRIDE</span>
              <button type="button" onClick={() => setShowOverrideForm(false)} className="text-[10px] text-[#8E9AAB] hover:text-[#F0F4F8]">
                [Cancel]
              </button>
            </div>

            {overrideError && (
              <div className="bg-[#FF1744]/10 border border-[#FF1744] text-[#FF1744] p-1.5 rounded text-[9px] leading-tight">
                {overrideError}
              </div>
            )}

            <div>
              <label className="text-[9px] text-[#8E9AAB] uppercase block mb-1">Target Safety Rule</label>
              <select
                value={selectedRule}
                onChange={(e) => setSelectedRule(e.target.value)}
                className="w-full bg-[#172237] border border-[#24354F] text-[#F0F4F8] text-[10px] rounded p-1"
              >
                <option value="CONST-AIR-SAFETY">CONST-AIR-SAFETY (Flight corridor protection)</option>
                <option value="CONST-PHYSICAL-PASSABLE">CONST-PHYSICAL-PASSABLE (Flooded basement path)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[9px] text-[#8E9AAB] uppercase block mb-1">Authority Level</label>
                <select
                  value={authority}
                  onChange={(e) => setAuthority(e.target.value as any)}
                  className="w-full bg-[#172237] border border-[#24354F] text-[#F0F4F8] text-[10px] rounded p-1"
                >
                  <option value="OPERATOR">OPERATOR</option>
                  <option value="SUPERVISOR">SUPERVISOR</option>
                  <option value="COMMANDER">MISSION COMMANDER</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-[9px] text-[#8E9AAB] uppercase block mb-1">Written Justification</label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Required for audit registry..."
                rows={2}
                className="w-full bg-[#172237] border border-[#24354F] text-[#F0F4F8] text-[10px] rounded p-1"
              />
            </div>

            <div className="space-y-1 text-[9px] text-[#8E9AAB]">
              <label className="flex items-center space-x-1">
                <input type="checkbox" checked={ack1} onChange={(e) => setAck1(e.target.checked)} className="rounded" />
                <span>Acknowledge risk of catastrophic hardware loss.</span>
              </label>
              <label className="flex items-center space-x-1">
                <input type="checkbox" checked={ack2} onChange={(e) => setAck2(e.target.checked)} className="rounded" />
                <span>Record force action irrevocably in append-only logs.</span>
              </label>
            </div>

            <button
              type="submit"
              className="w-full bg-[#FF1744] hover:bg-[#d61036] text-[#F0F4F8] text-[10px] font-bold font-mono py-1 rounded transition-all"
            >
              EXECUTE FORCE OVERRIDE
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
