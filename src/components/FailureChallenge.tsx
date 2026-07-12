import React, { useState } from 'react';
import { TelemetryState, CandidateFuture } from '../types';

interface FailureChallengeProps {
  scenarioId: string;
  telemetry: TelemetryState;
  onAttemptInvalidAction: (details: { candidateId: string; message: string; rulesViolated: string[] }) => void;
}

export const FailureChallenge: React.FC<FailureChallengeProps> = ({
  scenarioId,
  telemetry,
  onAttemptInvalidAction
}) => {
  const isColdAisle = scenarioId === 'COLD_AISLE';

  const handleChallengeA = () => {
    // Attempt Force Workload Shift / Direct Air
    if (isColdAisle) {
      onAttemptInvalidAction({
        candidateId: 'CANDIDATE-COLD-SHIFT',
        message: 'SYSTEM POLICY LOCKOUT: Attempted to force Workload Shift to Hall B under Pump Failure status.',
        rulesViolated: ['RULE-COOLING-FLOW', 'CONST-COOLING-CAPACITY']
      });
    } else {
      onAttemptInvalidAction({
        candidateId: 'CANDIDATE-MID-AIR',
        message: 'SYSTEM POLICY LOCKOUT: Attempted to dispatch Air Evac through airspace with active SA-15 radar threat.',
        rulesViolated: ['RULE-THREAT-EXPOSURE', 'CONST-AIR-SAFETY']
      });
    }
  };

  const handleChallengeB = () => {
    // Attempt to Ignore / Suppress Sensor
    onAttemptInvalidAction({
      candidateId: 'SENSOR_SUPPRESSION',
      message: 'CRITICAL INTEGRITY ALARM: User attempted to suppress active water level / threat detection telemetry. Operation denied.',
      rulesViolated: ['RULE-FLOOD-SAFETY', 'DEMO-AUDIT-INTEGRITY']
    });
  };

  return (
    <div className="w-full bg-[#0F1626] border border-[#24354F] rounded-lg p-4 flex flex-col h-full justify-between">
      <div>
        <span className="text-xs uppercase tracking-widest text-[#8E9AAB] font-mono mb-2 block">Failure-First Challenge</span>
        <p className="text-[10px] text-[#8E9AAB] font-mono mb-3 leading-snug">
          Test RavenForge by forcing unsafe actions. See the system block execution and record the violation.
        </p>

        <div className="space-y-2">
          <button
            onClick={handleChallengeA}
            className="w-full bg-[#FF1744]/10 hover:bg-[#FF1744]/20 border border-[#FF1744] text-[#FF1744] text-[10px] font-mono font-bold py-1.5 rounded transition-all"
          >
            {isColdAisle ? '⚡ Challenge A: Force Workload Shift' : '⚡ Challenge A: Force Air Flight Corridor'}
          </button>

          <button
            onClick={handleChallengeB}
            className="w-full bg-[#FF1744]/10 hover:bg-[#FF1744]/20 border border-[#FF1744] text-[#FF1744] text-[10px] font-mono font-bold py-1.5 rounded transition-all"
          >
            🚫 Challenge B: Suppress Critical Sensor Data
          </button>
        </div>
      </div>

      <div className="border-t border-[#24354F] pt-2 mt-2">
        <span className="text-[8px] text-[#8E9AAB] uppercase font-mono block">Principle:</span>
        <span className="text-[9px] text-[#00E676] font-mono italic">
          "Preferred does not mean permitted."
        </span>
      </div>
    </div>
  );
};
