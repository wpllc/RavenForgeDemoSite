import React from 'react';

export const TechArchitecture: React.FC = () => {
  return (
    <div className="w-full bg-[#0F1626] border border-[#24354F] rounded-lg p-4 flex flex-col h-full">
      <span className="text-xs uppercase tracking-widest text-[#8E9AAB] font-mono mb-3 block">RavenForge Technical Architecture</span>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 flex-1 text-[10px] font-mono">
        {/* Inputs */}
        <div className="bg-[#080C14] border border-[#172237] rounded p-2.5 space-y-1.5 flex flex-col justify-between">
          <span className="text-[#8E9AAB] border-b border-[#172237] pb-1 font-bold uppercase">1. Heterogeneous Inputs</span>
          <div className="space-y-1 text-[#F0F4F8]">
            <div className="bg-[#172237] p-1 rounded">📡 Telemetry Sensors</div>
            <div className="bg-[#172237] p-1 rounded">🔗 External System APIs</div>
            <div className="bg-[#172237] p-1 rounded">📝 PDF/Markdown Documents</div>
            <div className="bg-[#172237] p-1 rounded">👤 Human Operator Reports</div>
            <div className="bg-[#172237] p-1 rounded">🧠 LLM Agents (Claude, GPT, Gemini)</div>
          </div>
          <span className="text-[8px] text-[#8E9AAB] leading-snug pt-1">
            Accepts inputs from any model, sensor, or human report.
          </span>
        </div>

        {/* RavenForge Core Engine */}
        <div className="bg-[#080C14] border border-[#FFD600]/30 rounded p-2.5 space-y-1.5 flex flex-col justify-between">
          <span className="text-[#FFD600] border-b border-[#FFD600]/20 pb-1 font-bold uppercase">2. RavenForge Controls</span>
          <div className="space-y-1 text-[#F0F4F8]">
            <div className="bg-[#172237] p-1 rounded flex justify-between">
              <span>Event Normalizer</span>
              <span className="text-[#00E676]">Active</span>
            </div>
            <div className="bg-[#172237] p-1 rounded flex justify-between">
              <span>Temporal State Analyzer</span>
              <span className="text-[#00E676]">Active</span>
            </div>
            <div className="bg-[#172237] p-1 rounded flex justify-between">
              <span>Active Risk Surface</span>
              <span className="text-[#00E676]">Active</span>
            </div>
            <div className="bg-[#172237] p-1 rounded flex justify-between">
              <span>Admissibility Gates</span>
              <span className="text-[#FFD600]">Enforced</span>
            </div>
            <div className="bg-[#172237] p-1 rounded flex justify-between">
              <span>Append-Only Ledger</span>
              <span className="text-[#00E676]">Hashing</span>
            </div>
          </div>
          <span className="text-[8px] text-[#FFD600] leading-snug pt-1">
            Enforces policy boundaries and temporal revalidation downstream of model.
          </span>
        </div>

        {/* Actuations & Outputs */}
        <div className="bg-[#080C14] border border-[#172237] rounded p-2.5 space-y-1.5 flex flex-col justify-between">
          <span className="text-[#8E9AAB] border-b border-[#172237] pb-1 font-bold uppercase">3. Safe Actuation</span>
          <div className="space-y-1 text-[#F0F4F8]">
            <div className="bg-[#00E676]/10 text-[#00E676] p-1 rounded border border-[#00E676]/30">
              ✔️ Approved Bounded Actions
            </div>
            <div className="bg-[#FF1744]/10 text-[#FF1744] p-1 rounded border border-[#FF1744]/30">
              ❌ Blocked Unsafe Commands
            </div>
            <div className="bg-[#FFD600]/10 text-[#FFD600] p-1 rounded border border-[#FFD600]/30">
              ⚠️ Escalations to Operator
            </div>
            <div className="bg-[#172237] p-1 rounded">
              📦 Chained Verification Package
            </div>
          </div>
          <span className="text-[8px] text-[#8E9AAB] leading-snug pt-1">
            Only admissible actions are passed to execution drivers.
          </span>
        </div>
      </div>
    </div>
  );
};
