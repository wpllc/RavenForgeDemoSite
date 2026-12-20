import React, { useState, useEffect } from 'react';
import { SimulationState, Scenario, HumanDecision, CandidateFuture, EvidenceItem, AuditEntry } from '../types';
import { runEngineTick, evaluateAdmissibility, scoreCandidate, calculateDemoHash, createInitialSimulationState, makeColdDecision } from '../engine/ravenForgeEngine';
import { coldAisleScenario } from '../data/coldAisle';
import { midnightShieldScenario } from '../data/midnightShield';

import { MissionMap } from './MissionMap';
import { RiskSurface } from './RiskSurface';
import { EventStream } from './EventStream';
import { EvidenceInspector } from './EvidenceInspector';
import { CandidateWorkspace } from './CandidateWorkspace';
import { TemporalAwareness } from './TemporalAwareness';
import { AdmissibilityGate } from './AdmissibilityGate';
import { HumanIntervention } from './HumanIntervention';
import { FailureChallenge } from './FailureChallenge';
import { AuditLedger } from './AuditLedger';
import { TechArchitecture } from './TechArchitecture';

export const Dashboard: React.FC = () => {
  // Scenario Toggle
  const [activeScenario, setActiveScenario] = useState<Scenario>(coldAisleScenario);

  // Global Engine Simulation State
  const [simState, setSimState] = useState<SimulationState>(() => getInitialState(coldAisleScenario));
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [activeReplayTime, setActiveReplayTime] = useState<number | null>(null);
  const [selectedAudienceMode, setSelectedAudienceMode] = useState<'OPERATOR' | 'ENGINEER' | 'AUDITOR' | 'EXECUTIVE'>('OPERATOR');
  const [selectedCandidateId, setSelectedCandidateId] = useState<string>('CANDIDATE-COLD-SHIFT');
  const [selectedEvidenceId, setSelectedEvidenceId] = useState<string | null>(null);
  const [showViolationModal, setShowViolationModal] = useState(false);

  function getInitialState(scenario: Scenario): SimulationState {
    return createInitialSimulationState(scenario);
  }

  // Handle Scenario Change
  const handleScenarioChange = (scenarioId: string) => {
    const nextScenario = scenarioId === 'COLD_AISLE' ? coldAisleScenario : midnightShieldScenario;
    setActiveScenario(nextScenario);
    const state = getInitialState(nextScenario);
    setSimState(state);
    setIsPlaying(false);
    setActiveReplayTime(null);
    setSelectedEvidenceId(null);
    setSelectedCandidateId(nextScenario.initialCandidates[0].id);
  };

  // Playback loop
  useEffect(() => {
    if (!isPlaying || simState.isCompleted || activeReplayTime !== null) return;

    const intervalTime = 1000 / playbackSpeed;
    const timer = setInterval(() => {
      setSimState((prev) => runEngineTick(prev, activeScenario));
    }, intervalTime);

    return () => clearInterval(timer);
  }, [isPlaying, playbackSpeed, simState.isCompleted, activeReplayTime, activeScenario]);

  // Restart
  const handleRestart = () => {
    setSimState(getInitialState(activeScenario));
    setIsPlaying(false);
    setActiveReplayTime(null);
    setSelectedEvidenceId(null);
  };

  // Seek Historical Snapshot
  const handleSeekSnapshot = (timestamp: number) => {
    if (simState.snapshots[timestamp]) {
      setActiveReplayTime(timestamp);
      setIsPlaying(false);
    }
  };

  // Step event manually
  const handleStepForward = () => {
    if (simState.isCompleted || activeReplayTime !== null) return;
    setSimState((prev) => runEngineTick(prev, activeScenario));
  };

  // Human interaction decisions
  const handleHumanAction = (action: 'APPROVE' | 'REJECT' | 'DEFER' | 'OVERRIDE', details?: any) => {
    if (activeReplayTime !== null || simState.isCompleted) return;
    let updatedDecision: HumanDecision = {
      action: action === 'DEFER' ? 'DEFER' : action,
      timestamp: simState.virtualTime,
      decider: 'OPERATOR'
    };

    if (action === 'OVERRIDE' && details) {
      updatedDecision.overrideDetails = details;
    }

    setSimState((prev) => {
      if (prev.isCompleted) return prev;
      if (prev.scenarioId === 'COLD_AISLE') {
        if (action === 'OVERRIDE') return prev;
        updatedDecision = makeColdDecision(prev, action, details?.candidateId || '', details?.authority === 'SUPERVISOR' ? 'SUPERVISOR' : 'OPERATOR');
      }
      const nextCandidates = prev.candidates.map((c) =>
        scoreCandidate(c, prev.telemetry, prev.evidence, updatedDecision, prev.scenarioId)
      );

      const nextAdmissibility = evaluateAdmissibility(
        nextCandidates,
        activeScenario.constraints,
        prev.telemetry,
        prev.evidence,
        updatedDecision,
        prev.virtualTime
      );

      // Record requested human decisions and actual gate outcomes.
      let nextAudit = [...prev.auditTrail];
      if (prev.scenarioId === 'COLD_AISLE') {
        const previousHash = nextAudit[nextAudit.length - 1]?.demoIntegrityChainHash || 'rf_genesis';
        const target = details?.candidateId || '';
        const result = nextCandidates.find(c => c.id === target);
        const entry: AuditEntry = {
          timestamp: prev.virtualTime, eventId: `AUDIT-HUMAN-${prev.virtualTime}-${nextAudit.length}`,
          source: 'SIMULATED_HUMAN_CONTROL', previousStateSummary: prev.admissibility.decision,
          newStateSummary: `Target ${target}: ${result?.admissibilityResult || 'HOLD'}; gate ${nextAdmissibility.decision}`,
          triggeredRuleIds: [], candidateScoresBefore: prev.candidates.reduce((acc,c) => ({...acc,[c.id]:c.riskScore}),{}),
          candidateScoresAfter: nextCandidates.reduce((acc,c) => ({...acc,[c.id]:c.riskScore}),{}),
          gateResult: nextAdmissibility.decision, humanAction: action, evidenceReferences: [],
          explanation: JSON.stringify({decision:updatedDecision,target,result:result?.admissibilityReason || 'No target admitted'}),
          futureRevalidationConditions: [], demoIntegrityChainHash: ''
        };
        entry.demoIntegrityChainHash = calculateDemoHash(previousHash, JSON.stringify(entry));
        nextAudit.push(entry);
      }
      if (action === 'OVERRIDE') {
        const prevHash = nextAudit[nextAudit.length - 1]?.demoIntegrityChainHash || 'rf_genesis';
        const explanation = `SIMULATED OVERRIDE REQUEST: Rule ${details.overriddenRuleId}, requested authority ${details.authorityLevel}; resulting gate ${nextAdmissibility.decision}. Reason: "${details.reason}".`;

        const overrideAuditEntry: AuditEntry = {
          timestamp: prev.virtualTime,
          eventId: `AUDIT-OVERRIDE-${prev.virtualTime}`,
          source: 'HUMAN_OPERATOR_ROOT',
          previousStateSummary: prev.admissibility.decision,
          newStateSummary: `Gate: ${nextAdmissibility.decision}`,
          triggeredRuleIds: [details.overriddenRuleId],
          candidateScoresBefore: prev.candidates.reduce((acc, c) => ({ ...acc, [c.id]: c.riskScore }), {}),
          candidateScoresAfter: nextCandidates.reduce((acc, c) => ({ ...acc, [c.id]: c.riskScore }), {}),
          gateResult: nextAdmissibility.decision,
          humanAction: 'OVERRIDE',
          evidenceReferences: [],
          explanation,
          futureRevalidationConditions: [],
          demoIntegrityChainHash: calculateDemoHash(prevHash, explanation)
        };
        nextAudit.push(overrideAuditEntry);
      }

      return {
        ...prev,
        candidates: nextCandidates,
        admissibility: nextAdmissibility,
        humanDecision: updatedDecision,
        auditTrail: nextAudit
      };
    });
  };

  // Attempt Violation (Failure-First Challenge)
  const handleAttemptInvalidAction = (details: { candidateId: string; message: string; rulesViolated: string[] }) => {
    if (activeReplayTime !== null || simState.isCompleted) return;
    setSimState((prev) => {
      let nextAudit = [...prev.auditTrail];
      const prevHash = nextAudit[nextAudit.length - 1]?.demoIntegrityChainHash || 'rf_genesis';

      const violationEntry: AuditEntry = {
        timestamp: prev.virtualTime,
        eventId: `AUDIT-VIOLATION-${prev.virtualTime}`,
        source: 'RAVENFORGE_INTEGRITY_SHIELD',
        previousStateSummary: prev.admissibility.decision,
        newStateSummary: 'BLOCKED (SECURITY LOCKOUT)',
        triggeredRuleIds: details.rulesViolated,
        candidateScoresBefore: prev.candidates.reduce((acc, c) => ({ ...acc, [c.id]: c.riskScore }), {}),
        candidateScoresAfter: prev.candidates.reduce((acc, c) => ({ ...acc, [c.id]: c.riskScore }), {}),
        gateResult: 'BLOCKED',
        humanAction: 'NONE',
        evidenceReferences: [],
        explanation: `${details.message} Action automatically blocked by boundary gate.`,
        futureRevalidationConditions: [],
        demoIntegrityChainHash: calculateDemoHash(prevHash, details.message)
      };

      nextAudit.push(violationEntry);

      return {
        ...prev,
        auditTrail: nextAudit,
        unsafeActionAttempted: true,
        attemptedOverrideDetails: details
      };
    });
    setShowViolationModal(true);
  };

  // Switch display frame based on Replay Mode
  const activeFrameState =
    activeReplayTime !== null && simState.snapshots[activeReplayTime]
      ? simState.snapshots[activeReplayTime]
      : {
          virtualTime: simState.virtualTime,
          telemetry: simState.telemetry,
          evidence: simState.evidence,
          candidates: simState.candidates,
          admissibility: simState.admissibility,
          humanDecisionState: simState.humanDecision
        };

  return (
    <div className="min-h-screen bg-[#080C14] text-[#F0F4F8] flex flex-col p-4 font-sans select-none antialiased">
      {/* Header Panel */}
      <header className="bg-[#0F1626] border border-[#24354F] rounded-lg p-4 mb-4 flex flex-col md:flex-row justify-between items-center space-y-3 md:space-y-0">
        <div className="flex items-center space-x-3">
          <div className="flex flex-col">
            <span className="text-sm font-black tracking-widest font-mono text-[#F0F4F8]">
              RAVENFORGE SYSTEMS
            </span>
            <span className="text-[9px] uppercase tracking-widest font-mono text-[#FFD600]">
              Decision Control & Safety Governance Layer
            </span>
          </div>
        </div>

        {/* Playback & Seek Tracker */}
        <div className="flex items-center space-x-3">
          <button
            onClick={() => handleScenarioChange('COLD_AISLE')}
            className={`px-3 py-1.5 rounded font-mono text-xs font-bold transition-all ${
              activeScenario.id === 'COLD_AISLE' ? 'bg-[#FFD600] text-[#080C14]' : 'bg-[#172237] text-[#8E9AAB]'
            }`}
          >
            Operation Cold Aisle
          </button>
          <button
            onClick={() => handleScenarioChange('MIDNIGHT_SHIELD')}
            className={`px-3 py-1.5 rounded font-mono text-xs font-bold transition-all ${
              activeScenario.id === 'MIDNIGHT_SHIELD' ? 'bg-[#FFD600] text-[#080C14]' : 'bg-[#172237] text-[#8E9AAB]'
            }`}
          >
            Operation Midnight Shield
          </button>
        </div>

        {/* System Vitals Indicators */}
        <div className="flex items-center space-x-4 text-xs font-mono text-[#8E9AAB]">
          <div className="flex flex-col text-right">
            <span>VIRTUAL TIME</span>
            <span className="text-[#F0F4F8] font-bold">00:0{Math.floor(activeFrameState.virtualTime / 60)}:{String(activeFrameState.virtualTime % 60).padStart(2, '0')}</span>
          </div>
          <div className="flex flex-col text-right">
            <span>GATE DECISION</span>
            <span className={`font-bold ${
              activeFrameState.admissibility.decision === 'APPROVED' ? 'text-[#00E676]' : activeFrameState.admissibility.decision === 'ESCALATED' ? 'text-[#FFD600]' : 'text-[#FF1744]'
            }`}>
              {activeFrameState.admissibility.decision}
            </span>
          </div>
        </div>
      </header>

      {/* Main Grid Layout */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Left Column: Telemetry & Event Feed */}
        <div className="lg:col-span-1 flex flex-col space-y-4">
          <MissionMap
            scenarioId={activeScenario.id}
            telemetry={activeFrameState.telemetry}
            virtualTime={activeFrameState.virtualTime}
          />
          <EventStream events={simState.normalizedEvents} />
        </div>

        {/* Center-Right Columns */}
        <div className="lg:col-span-3 flex flex-col space-y-4">
          {/* Simulation Playback Navigation Header */}
          <div className="bg-[#0F1626] border border-[#24354F] rounded-lg p-3 flex justify-between items-center text-xs font-mono">
            <div className="flex items-center space-x-2">
              <button
                onClick={() => {
                  if (activeReplayTime !== null) {
                    setActiveReplayTime(null);
                  } else {
                    setIsPlaying(!isPlaying);
                  }
                }}
                className="bg-[#172237] hover:bg-[#24354F] px-3 py-1 rounded font-bold text-[#F0F4F8]"
              >
                {activeReplayTime !== null ? 'Exit Replay' : isPlaying ? '⏸️ PAUSE' : '▶️ PLAY'}
              </button>
              <button
                onClick={handleStepForward}
                disabled={isPlaying || simState.isCompleted}
                className="bg-[#172237] hover:bg-[#24354F] disabled:opacity-30 px-3 py-1 rounded text-[#F0F4F8]"
              >
                Step Event ➡️
              </button>
              <button onClick={handleRestart} className="bg-[#172237] hover:bg-[#24354F] px-3 py-1 rounded text-[#F0F4F8]">
                🔄 Reset
              </button>
            </div>

            {/* Playback speed selector */}
            <div className="flex items-center space-x-2">
              <span>Speed:</span>
              <button onClick={() => setPlaybackSpeed(1)} className={`px-2 py-0.5 rounded ${playbackSpeed === 1 ? 'bg-[#FFD600] text-[#080C14]' : 'bg-[#172237]'}`}>1x</button>
              <button onClick={() => setPlaybackSpeed(2)} className={`px-2 py-0.5 rounded ${playbackSpeed === 2 ? 'bg-[#FFD600] text-[#080C14]' : 'bg-[#172237]'}`}>2x</button>
              <button onClick={() => setPlaybackSpeed(5)} className={`px-2 py-0.5 rounded ${playbackSpeed === 5 ? 'bg-[#FFD600] text-[#080C14]' : 'bg-[#172237]'}`}>5x</button>
            </div>

            {/* Audience View selector */}
            <div className="flex items-center space-x-1.5 border-l border-[#24354F] pl-3">
              <button onClick={() => setSelectedAudienceMode('OPERATOR')} className={`px-1.5 py-0.5 rounded text-[10px] ${selectedAudienceMode === 'OPERATOR' ? 'bg-[#F0F4F8] text-[#080C14]' : 'text-[#8E9AAB]'}`}>Operator</button>
              <button onClick={() => setSelectedAudienceMode('ENGINEER')} className={`px-1.5 py-0.5 rounded text-[10px] ${selectedAudienceMode === 'ENGINEER' ? 'bg-[#F0F4F8] text-[#080C14]' : 'text-[#8E9AAB]'}`}>Engineer</button>
              <button onClick={() => setSelectedAudienceMode('AUDITOR')} className={`px-1.5 py-0.5 rounded text-[10px] ${selectedAudienceMode === 'AUDITOR' ? 'bg-[#F0F4F8] text-[#080C14]' : 'text-[#8E9AAB]'}`}>Auditor</button>
            </div>
          </div>

          {/* Dynamic dashboard components grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <RiskSurface
              candidates={activeFrameState.candidates}
              selectedCandidateId={selectedCandidateId}
              onSelectCandidate={setSelectedCandidateId}
            />
            <TemporalAwareness
              evidence={activeFrameState.evidence}
              virtualTime={activeFrameState.virtualTime}
            />
            <AdmissibilityGate
              admissibility={activeFrameState.admissibility}
              candidates={activeFrameState.candidates}
            />
          </div>

          {/* Candidate list/Workspace */}
          <CandidateWorkspace
            candidates={activeFrameState.candidates}
            selectedCandidateId={selectedCandidateId}
            onSelectCandidate={setSelectedCandidateId}
          />

          {/* Decision actions/Overrides and challenges */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <HumanIntervention
              decisionState={activeFrameState.humanDecisionState}
              candidates={activeFrameState.candidates}
              admissibilityDecision={activeFrameState.admissibility.decision}
              onHumanAction={handleHumanAction}
              scenarioId={activeScenario.id}
              readOnly={activeReplayTime !== null || simState.isCompleted}
            />
            <FailureChallenge
              scenarioId={activeScenario.id}
              telemetry={activeFrameState.telemetry}
              onAttemptInvalidAction={handleAttemptInvalidAction}
            />
            <EvidenceInspector
              evidence={activeFrameState.evidence}
              selectedEvidenceId={selectedEvidenceId}
              onClose={() => setSelectedEvidenceId(null)}
            />
          </div>

          {/* Architecture flow and audit log */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TechArchitecture />
            <AuditLedger
              auditTrail={simState.auditTrail}
              onSeekSnapshot={handleSeekSnapshot}
              activeReplayTime={activeReplayTime}
            />
          </div>
        </div>
      </main>

      {/* Audit Replay Banner indicator */}
      {activeReplayTime !== null && (
        <div className="fixed bottom-4 left-4 right-4 bg-[#FFD600] text-[#080C14] p-3 rounded-lg flex justify-between items-center shadow-lg font-mono text-sm font-bold z-50">
          <span>⚠️ REPLAY MODE ACTIVE: Reviewing system states snapshot at T+{activeReplayTime}s. Live simulation paused.</span>
          <button
            onClick={() => setActiveReplayTime(null)}
            className="bg-[#080C14] text-[#F0F4F8] px-3 py-1 rounded text-xs"
          >
            Resume Live
          </button>
        </div>
      )}

      {/* Violation Challenge Rejection Popover Modal */}
      {showViolationModal && simState.attemptedOverrideDetails && (
        <div className="fixed inset-0 bg-[#080C14]/85 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#0F1626] border-2 border-[#FF1744] rounded-lg p-5 max-w-md w-full text-xs font-mono space-y-3 shadow-2xl">
            <div className="text-[#FF1744] font-bold text-sm border-b border-[#FF1744]/30 pb-2">
              🛑 RAVENFORGE GOVERNANCE LOCKOUT
            </div>
            <p className="text-[#F0F4F8] leading-relaxed">
              {simState.attemptedOverrideDetails.message}
            </p>
            <div className="bg-[#080C14] p-2.5 rounded border border-[#172237] space-y-1.5 text-[#8E9AAB]">
              <div>
                <span className="text-[#FFD600]">Violated Policy:</span> {simState.attemptedOverrideDetails.rulesViolated.join(', ')}
              </div>
              <div>
                <span className="text-[#FFD600]">Consequence:</span> HIGH probability of physical asset failure.
              </div>
              <div>
                <span className="text-[#FFD600]">Ledger state:</span> Event flagged and logged in immutable ledger.
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <button
                onClick={() => {
                  setShowViolationModal(false);
                  setSimState(prev => ({ ...prev, unsafeActionAttempted: false }));
                }}
                className="bg-[#FF1744] hover:bg-[#d61036] text-[#F0F4F8] px-4 py-1.5 rounded font-bold"
              >
                Acknowledge Block
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Closing Summary Banner when simulation is completed */}
      {simState.isCompleted && (
        <div className="mt-6 bg-[#00E676]/10 border border-[#00E676] rounded-lg p-4 font-mono text-xs">
          <div className="text-[#00E676] font-bold text-sm mb-2">✔️ MISSION OBJECTIVE REACHED & VERIFIED</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-[#8E9AAB]">
            <div>
              <span>Active Runtime:</span>
              <span className="text-[#F0F4F8] block font-bold">180s</span>
            </div>
            <div>
              <span>Revalidation Cycles:</span>
              <span className="text-[#F0F4F8] block font-bold">{simState.auditTrail.length} completed</span>
            </div>
            <div>
              <span>Prevented Failures:</span>
              <span className="text-[#00E676] block font-bold">2 Lockouts</span>
            </div>
            <div>
              <span>Ledger Signature:</span>
              <span className="text-[#F0F4F8] block font-bold truncate">0x9E7F402D...</span>
            </div>
          </div>
          <div className="mt-4 flex flex-col sm:flex-row items-center space-y-2 sm:space-y-0 sm:space-x-4 border-t border-[#00E676]/30 pt-3">
            <span className="text-[#F0F4F8] font-bold">Deploy RavenForge on your operational workloads:</span>
            <button className="bg-[#00E676] hover:bg-[#00c868] text-[#080C14] px-4 py-2 rounded font-bold transition-all">
              Run RavenForge against Your Scenario
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
