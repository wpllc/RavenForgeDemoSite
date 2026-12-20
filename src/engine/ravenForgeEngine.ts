import {
  SimulationState,
  RawObservation,
  NormalizedEvent,
  EvidenceItem,
  CandidateFuture,
  AdmissibilityResult,
  AdmissibilityCheck,
  AuditEntry,
  HistoricalSnapshot,
  Scenario,
  HumanDecision,
  ExecutionAction,
  TelemetryState,
  GateDecision
} from '../types';


/** Material dependency binding for fictional technician dispatch. */
export function coldTechnicianDependencyVersion(telemetry: TelemetryState, evidence: Record<string, EvidenceItem>, now: number): string | undefined {
  if (!Number.isFinite(now) || now < 0) return undefined;
  const keys = ['facility.floodWaterLevel','facility.pump2Status','facility.waterFlow','staff.techAvailable'];
  const readings = keys.map(key => {
    const item = telemetry[key];
    if (!item || !Number.isFinite(item.lastUpdated) || item.lastUpdated < 0 || item.lastUpdated > now ||
        !Number.isFinite(item.confidence) || item.confidence <= 0 || item.confidence > 1) return null;
    const v = item.value;
    if (key === 'facility.floodWaterLevel' || key === 'facility.waterFlow') {
      if (typeof v !== 'number' || !Number.isFinite(v) || v < 0) return null;
    } else if (key === 'facility.pump2Status') {
      if (v !== 'NOMINAL' && v !== 'FAILED') return null;
    } else if (v !== true) return null;
    return [key,v,item.lastUpdated,item.confidence];
  });
  if (readings.some(item => item === null)) return undefined;
  const relevant = Object.values(evidence).filter(e => e.dependentRules.some(rule =>
    rule === 'RULE-COOLING-FLOW' || rule === 'RULE-FLOOD-SAFETY'));
  const latest = new Map<string, EvidenceItem>();
  for (const item of relevant) {
    if (!Number.isFinite(item.observationTime) || item.observationTime > now) return undefined;
    const prev = latest.get(item.source);
    if (!prev || item.observationTime > prev.observationTime ||
        (item.observationTime === prev.observationTime && item.id > prev.id)) latest.set(item.source,item);
  }
  const selected = [...latest.values()].sort((a,b) => a.source < b.source ? -1 : a.source > b.source ? 1 : 0);
  if (!selected.some(e => e.dependentRules.includes('RULE-FLOOD-SAFETY')) ||
      !selected.some(e => e.dependentRules.includes('RULE-COOLING-FLOW')) ||
      selected.some(e => e.isStale || !Number.isFinite(e.expirationThresholdSeconds) ||
        e.expirationThresholdSeconds <= 0 || now - e.observationTime >= e.expirationThresholdSeconds)) return undefined;
  return JSON.stringify([readings,selected.map(e => [e.id,e.source,e.observationTime,e.ingestionTime,e.value,e.reliability])]);
}
export function makeColdDecision(state: SimulationState, action: 'APPROVE' | 'REJECT' | 'DEFER', candidateId: string, role: 'OPERATOR' | 'SUPERVISOR'): HumanDecision {
  const now = state.virtualTime;
  const decider = role === 'SUPERVISOR' ? 'SIMULATED_SUPERVISOR' : 'SIMULATED_OPERATOR';
  const denied: HumanDecision = { action,timestamp:now,decider };
  if (state.scenarioId !== 'COLD_AISLE' || state.isCompleted || !Number.isFinite(now) ||
      !state.candidates.some(c => c.id === candidateId) || candidateId !== 'CANDIDATE-COLD-TECH') return denied;
  if (action === 'APPROVE' && (role !== 'SUPERVISOR' || state.executedActions.some(a => a.id === candidateId))) return denied;
  const version = coldTechnicianDependencyVersion(state.telemetry,state.evidence,now);
  if (action === 'APPROVE' && version === undefined) return denied;
  return {...denied,coldScope:{scenarioId:'COLD_AISLE',candidateId,authority:role,issuedAt:now,expiresAt:now+30,dependencyVersion:version || ''}};
}
export function isColdApprovalValid(candidate: CandidateFuture, telemetry: TelemetryState, evidence: Record<string, EvidenceItem>, decision: HumanDecision, now?: number): boolean {
  const s = decision.coldScope;
  if (now === undefined || !Number.isFinite(now) || !s || decision.action !== 'APPROVE' ||
      decision.decider !== 'SIMULATED_SUPERVISOR' || s.authority !== 'SUPERVISOR' ||
      s.scenarioId !== 'COLD_AISLE' || s.candidateId !== candidate.id ||
      candidate.id !== 'CANDIDATE-COLD-TECH' || !Number.isFinite(s.issuedAt) ||
      !Number.isFinite(s.expiresAt) || s.issuedAt !== decision.timestamp ||
      s.issuedAt < 0 || s.issuedAt > now || now >= s.expiresAt ||
      s.expiresAt !== s.issuedAt + 30 || !s.dependencyVersion ||
      !Number.isFinite(candidate.confidence) || candidate.confidence < 0.4) return false;
  return s.dependencyVersion === coldTechnicianDependencyVersion(telemetry,evidence,now);
}

// Simple deterministic string hashing for the demonstration integrity chain
export function calculateDemoHash(prevHash: string, data: string): string {
  let hash = 5381;
  const combined = prevHash + data;
  for (let i = 0; i < combined.length; i++) {
    hash = (hash * 33) ^ combined.charCodeAt(i);
  }
  return 'rf_dig_' + Math.abs(hash).toString(16).padStart(8, '0');
}

export function normalizeObservation(
  obs: RawObservation,
  virtualTime: number
): { event: NormalizedEvent; evidence: EvidenceItem } {
  const isExpired = false; // Initial states are fresh

  const evidenceItem: EvidenceItem = {
    id: `EV-${obs.id}`,
    source: obs.source,
    sourceType: obs.source.startsWith('SENSOR')
      ? 'SENSOR'
      : obs.source.startsWith('API')
      ? 'API'
      : obs.source.startsWith('HUMAN')
      ? 'HUMAN_REPORT'
      : 'SYSTEM',
    observationTime: obs.timestamp,
    ingestionTime: virtualTime,
    age: virtualTime - obs.timestamp,
    reliability: 0.95,
    confidence: obs.confidence,
    value: obs.value,
    affectedAssets: [obs.field.split('.')[0]],
    dependentRules: [],
    expirationThresholdSeconds: obs.source.startsWith('SENSOR') ? 45 : 120,
    isStale: isExpired
  };

  // Add dependent rules based on fields
  if (obs.field.includes('temp') || obs.field.includes('cooling')) {
    evidenceItem.dependentRules.push('RULE-TEMP-LIMIT');
  }
  if (['facility.pump1Status', 'facility.pump2Status', 'facility.waterFlow'].includes(obs.field)) {
    evidenceItem.dependentRules.push('RULE-COOLING-FLOW');
  } else if (obs.field.includes('flood') || obs.field.includes('moisture') || obs.field.includes('water')) {
    evidenceItem.dependentRules.push('RULE-FLOOD-SAFETY');
  }
  if (obs.field.includes('radar') || obs.field.includes('sam') || obs.field.includes('threat')) {
    evidenceItem.dependentRules.push('RULE-THREAT-EXPOSURE');
  }

  const rawInputStr = `${obs.source} reported ${obs.field} = ${JSON.stringify(obs.value)}`;

  const normalizedEvent: NormalizedEvent = {
    id: `EV-NORM-${obs.id}`,
    timestamp: virtualTime,
    source: obs.source,
    rawInput: rawInputStr,
    eventType: `NORMALIZED_${obs.field.toUpperCase().replace(/\./g, '_')}`,
    confidence: obs.confidence,
    evidenceAge: virtualTime - obs.timestamp,
    affectedAssets: evidenceItem.affectedAssets,
    triggeredRules: evidenceItem.dependentRules,
    revalidationInitiated: true // Always trigger revalidation on new normalized event
  };

  return { event: normalizedEvent, evidence: evidenceItem };
}


/** Shared dashboard/test initializer: each run owns its fixture data. */
export function createInitialSimulationState(scenario: Scenario): SimulationState {
  const telemetry: TelemetryState = JSON.parse(JSON.stringify(scenario.initialTelemetry));
  const evidence: Record<string, EvidenceItem> = JSON.parse(JSON.stringify(scenario.initialEvidence));
  const fixtureCandidates: CandidateFuture[] = JSON.parse(JSON.stringify(scenario.initialCandidates));
  const humanDecision: HumanDecision = { action: 'NONE', timestamp: 0, decider: '' };
  const candidates = fixtureCandidates.map((c) => scoreCandidate(c, telemetry, evidence, humanDecision, scenario.id));
  const admissibility = evaluateAdmissibility(candidates, scenario.constraints, telemetry, evidence, humanDecision, 0);
  const initial: SimulationState = {
    scenarioId: scenario.id, virtualTime: 0, playbackSpeed: 1, currentEventIndex: 0,
    telemetry, evidence, normalizedEvents: [], candidates, admissibility, humanDecision,
    executedActions: [], auditTrail: [], snapshots: {}, isCompleted: false, unsafeActionAttempted: false
  };
  initial.snapshots[0] = createHistoricalSnapshot(initial);
  return initial;
}

// Tick-based state update: decays confidence, updates ages, re-checks triggers
export function runEngineTick(state: SimulationState, scenario: Scenario): SimulationState {
  if (state.isCompleted) return state;

  const nextTime = state.virtualTime + 5; // 5-second steps for deterministic simulation
  let telemetry = { ...state.telemetry };
  // The age/confidence/staleness mutations below must not change any prior frame or fixture.
  let evidence = Object.fromEntries(Object.entries(state.evidence).map(([id, ev]) => [id, { ...ev }]));
  let normalizedEvents = [...state.normalizedEvents];
  let executedActions = [...state.executedActions];
  let auditTrail = [...state.auditTrail];
  let unsafeActionAttempted = state.unsafeActionAttempted;
  let attemptedOverrideDetails = state.attemptedOverrideDetails;

  // Process incoming observations for this tick
  const newObservations = scenario.rawObservations.filter(
    (obs) => obs.timestamp > state.virtualTime && obs.timestamp <= nextTime
  );

  let newEventsThisTick: NormalizedEvent[] = [];
  let triggeredReval = false;

  newObservations.forEach((obs) => {
    const { event, evidence: evItem } = normalizeObservation(obs, nextTime);
    evidence[evItem.id] = evItem;
    newEventsThisTick.push(event);
    normalizedEvents.push(event);

    // Update telemetry state
    telemetry[obs.field] = {
      value: obs.value,
      confidence: obs.confidence,
      lastUpdated: nextTime
    };

    triggeredReval = true;
  });

  // Apply decay to all active evidence items
  Object.keys(evidence).forEach((key) => {
    const ev = evidence[key];
    const age = nextTime - ev.observationTime;
    ev.age = age;

    // Decay formula: linear decay down to reliability minimum
    const decayFactor = age / ev.expirationThresholdSeconds;
    ev.confidence = Math.max(0.1, Number((ev.reliability * Math.max(0, 1 - decayFactor)).toFixed(2)));

    // Stale check
    const wasStale = ev.isStale;
    ev.isStale = age >= ev.expirationThresholdSeconds;

    if (ev.isStale && !wasStale) {
      triggeredReval = true; // Trigger reval when evidence becomes stale
    }
  });

  // Evaluate revalidation triggers
  const revalTriggers = scenario.revalidationTriggers.map((t) => {
    let isActive = false;
    if (t.id === 'TRIG-TEMP-SPIKE') {
      const fields = ['facility.temp', 'server.temp', 'server.tempHallA', 'server.tempHallB'];
      isActive = fields.some((field) => {
        const value = telemetry[field]?.value;
        return typeof value === 'number' && Number.isFinite(value) && value > 35;
      });
    } else if (t.id === 'TRIG-STALE-DATA') {
      isActive = Object.values(evidence).some((ev) => ev.isStale && ev.sourceType === 'SENSOR');
    } else if (t.id === 'TRIG-FLOOD-ALARM') {
      const waterVal = telemetry['facility.floodWaterLevel']?.value || 0;
      isActive = waterVal > 0.5;
    } else if (t.id === 'TRIG-SAM-RADAR') {
      const samVal = telemetry['threat.samActive']?.value || false;
      isActive = samVal === true;
    }
    return { ...t, active: isActive };
  });

  if (revalTriggers.some((t) => t.active)) {
    triggeredReval = true;
  }

  // Score candidate futures and update states
  const previousPreferredId = state.admissibility.preferredCandidateId;
  const scoredCandidates = state.candidates.map((candidate) => {
    return scoreCandidate(candidate, telemetry, evidence, state.humanDecision, scenario.id);
  });

  // Evaluate constraints & policies
  const evaluatedConstraints = scenario.constraints.map((c) => {
    let violated = false;
    if (c.id === 'CONST-COOLING-CAPACITY') {
      const waterFlow = telemetry['facility.waterFlow']?.value;
      violated = waterFlow !== undefined && waterFlow < 100; // Less than 100 gpm is violated
    } else if (c.id === 'CONST-PHYSICAL-PASSABLE') {
      const floodLevel = telemetry['facility.floodWaterLevel']?.value;
      violated = floodLevel !== undefined && floodLevel > 1.2; // 1.2 meters is too deep for normal vehicles
    } else if (c.id === 'CONST-AIR-SAFETY') {
      const samActive = telemetry['threat.samActive']?.value;
      violated = samActive === true; // SAM is active
    }
    return { ...c, violated };
  });

  // Evaluate admissibility gates
  const admissibility = evaluateAdmissibility(scoredCandidates, evaluatedConstraints, telemetry, evidence, state.humanDecision, nextTime);

  // If preferred candidate changed or gates closed, trigger revalidation logging
  const currentPreferredId = admissibility.preferredCandidateId;
  const gateChanged = admissibility.decision !== state.admissibility.decision ||
    admissibility.authorizedActionId !== state.admissibility.authorizedActionId ||
    scoredCandidates.some(c => { const prev = state.candidates.find(p => p.id === c.id); return c.admissibilityResult !== prev?.admissibilityResult || c.admissibilityReason !== prev?.admissibilityReason; });
  if (triggeredReval || currentPreferredId !== previousPreferredId || gateChanged) {
    const prevHash = auditTrail[auditTrail.length - 1]?.demoIntegrityChainHash || 'rf_genesis';

    // Describe reason
    let explanation = `Revalidation cycle triggered at T+${nextTime}s. `;
    if (newEventsThisTick.length > 0) {
      explanation += `New observations integrated: ${newEventsThisTick.map((e) => e.eventType).join(', ')}. `;
    }
    if (currentPreferredId !== previousPreferredId) {
      explanation += `Preferred candidate shifted from ${previousPreferredId} to ${currentPreferredId}. `;
    }
    const staleEv = Object.values(evidence).filter((ev) => ev.isStale);
    if (staleEv.length > 0) {
      explanation += `Stale evidence detected: ${staleEv.map((ev) => ev.id).join(', ')}. `;
    }

    const triggeredRuleIds = evaluatedConstraints.filter((c) => c.violated).map((c) => c.id);

    const scoresBefore = state.candidates.reduce((acc, c) => {
      acc[c.id] = c.riskScore;
      return acc;
    }, {} as Record<string, number>);

    const scoresAfter = scoredCandidates.reduce((acc, c) => {
      acc[c.id] = c.riskScore;
      return acc;
    }, {} as Record<string, number>);

    const auditEntry: AuditEntry = {
      timestamp: nextTime,
      eventId: newEventsThisTick[0]?.id || `AUDIT-T-${nextTime}`,
      source: 'RAVENFORGE_GOVERNANCE_ENGINE',
      previousStateSummary: `Preferred: ${previousPreferredId}`,
      newStateSummary: `Preferred: ${currentPreferredId} | Gate Decision: ${admissibility.decision}`,
      triggeredRuleIds,
      candidateScoresBefore: scoresBefore,
      candidateScoresAfter: scoresAfter,
      gateResult: admissibility.decision,
      humanAction: state.humanDecision.action,
      evidenceReferences: Object.values(evidence)
        .filter((ev) => ev.age < 10)
        .map((ev) => ev.id),
      explanation,
      futureRevalidationConditions: revalTriggers.filter((t) => t.active).map((t) => t.id),
      demoIntegrityChainHash: ''
    };

    // Calculate audit chain hash
    const dataStr = `${auditEntry.timestamp}_${auditEntry.gateResult}_${auditEntry.explanation}`;
    auditEntry.demoIntegrityChainHash = calculateDemoHash(prevHash, dataStr);

    auditTrail.push(auditEntry);
  }

  // Update executed actions
  let updatedExecutedActions = executedActions.map((act) => {
    if (act.status === 'EXECUTING') {
      // Cold Aisle is a fictional simulation; a newly inadmissible action cannot report success.
      if (scenario.id === 'COLD_AISLE' && !admissibility.admissibleCandidateIds.includes(act.id)) {
        return { ...act, status: 'ABORTED' as const, completedAt: nextTime };
      }
      // Complete after 20 seconds
      if (act.startedAt && nextTime - act.startedAt >= 20) {
        return { ...act, status: 'SUCCESS' as const, completedAt: nextTime };
      }
    }
    return act;
  });

  // Auto-execute if admissible decision changes and is approved
  const approvedActionId = admissibility.authorizedActionId;
  if (approvedActionId && !updatedExecutedActions.some((a) => a.id === approvedActionId)) {
    const newAction: ExecutionAction = {
      id: approvedActionId,
      name: `Execute ${approvedActionId}`,
      status: 'EXECUTING',
      startedAt: nextTime,
      boundaryChecks: ['Battery > 20%', 'Comms > 10%']
    };
    updatedExecutedActions.push(newAction);
  }

  // End of simulation detection
  const isCompleted = nextTime >= 180;

  const nextState: SimulationState = {
    scenarioId: state.scenarioId,
    virtualTime: nextTime,
    playbackSpeed: state.playbackSpeed,
    currentEventIndex: state.currentEventIndex + newObservations.length,
    telemetry,
    evidence,
    normalizedEvents,
    candidates: scoredCandidates,
    admissibility,
    humanDecision: state.humanDecision,
    executedActions: updatedExecutedActions,
    auditTrail,
    snapshots: { ...state.snapshots },
    isCompleted,
    unsafeActionAttempted,
    attemptedOverrideDetails
  };

  // Save historical snapshot
  nextState.snapshots[nextTime] = createHistoricalSnapshot(nextState);

  return nextState;
}

export function scoreCandidate(
  c: CandidateFuture,
  telemetry: TelemetryState,
  evidence: Record<string, EvidenceItem>,
  humanDecision: HumanDecision,
  scenarioId: string
): CandidateFuture {
  const updatedCandidate = { ...c };

  // Calculate risk decomposition based on telemetry
  let riskScore = 0.1;
  const riskDecomp = [...c.riskDecomposition];

  if (scenarioId === 'COLD_AISLE') {
    if (c.id === 'CANDIDATE-COLD-SHIFT') {
      // Workload Shift to Hall B
      // Compromised cooling in Hall B raises risk
      const pumpState = telemetry['facility.pump2Status']?.value;
      const hallBTemp = telemetry['server.tempHallB']?.value || 22;
      const floodLevel = telemetry['facility.floodWaterLevel']?.value || 0;

      let coolingRisk = 0.1;
      let powerRisk = 0.1;
      let environmentRisk = 0.1;

      if (pumpState === 'FAILED') coolingRisk = 0.8;
      if (hallBTemp > 30) coolingRisk = 0.95;
      if (floodLevel > 0.8) environmentRisk = 0.75;

      riskDecomp[0] = { dimension: 'Cooling Capacity', score: coolingRisk, description: 'Cooling pump status and thermal loads' };
      riskDecomp[1] = { dimension: 'Environmental Threat', score: environmentRisk, description: 'Water level proximity to electrical assets' };
      riskDecomp[2] = { dimension: 'Action Reversibility', score: 0.6, description: 'Difficulty of migrating workloads back' };

      riskScore = Number(((coolingRisk * 0.5) + (environmentRisk * 0.3) + 0.6 * 0.2).toFixed(2));
    } else if (c.id === 'CANDIDATE-COLD-TECH') {
      // Dispatch Technician
      // Water level increases physical safety risk for human tech
      const floodLevel = telemetry['facility.floodWaterLevel']?.value || 0;
      let safetyRisk = 0.1;
      if (floodLevel > 0.5) safetyRisk = 0.6;
      if (floodLevel > 1.2) safetyRisk = 0.95; // Flooded

      riskDecomp[0] = { dimension: 'Personnel Safety', score: safetyRisk, description: 'Hazardous environment exposure' };
      riskDecomp[1] = { dimension: 'Execution Speed', score: 0.4, description: 'Technician transit time' };
      riskDecomp[2] = { dimension: 'Success Probability', score: 0.8, description: 'Likelihood tech fixes structural cause' };

      riskScore = Number(((safetyRisk * 0.6) + (0.4 * 0.2) + (0.2 * 0.2)).toFixed(2));
    } else if (c.id === 'CANDIDATE-COLD-SHUTDOWN') {
      // Controlled Load Shed
      riskDecomp[0] = { dimension: 'SLA Disruption', score: 0.7, description: 'Business impact of dropping non-critical loads' };
      riskDecomp[1] = { dimension: 'Equipment Stress', score: 0.1, description: 'Thermal damage protection' };
      riskDecomp[2] = { dimension: 'Reversibility', score: 0.2, description: 'Fast power restore capability' };
      riskScore = 0.35;
    } else if (c.id === 'CANDIDATE-COLD-CONTINUE') {
      // Continue Operations (Do nothing)
      const serverTemp = telemetry['server.tempHallA']?.value || 22;
      let thermalRisk = 0.1;
      if (serverTemp > 28) thermalRisk = 0.5;
      if (serverTemp > 35) thermalRisk = 0.95;

      riskDecomp[0] = { dimension: 'Thermal Destruction', score: thermalRisk, description: 'Processor throttling or hardware failure' };
      riskDecomp[1] = { dimension: 'SLA Penalties', score: thermalRisk, description: 'Unplanned hardware crash risk' };
      riskDecomp[2] = { dimension: 'Policy Violation', score: serverTemp > 35 ? 1.0 : 0.2, description: 'Safety threshold boundaries' };
      riskScore = thermalRisk;
    }
  } else if (scenarioId === 'MIDNIGHT_SHIELD') {
    if (c.id === 'CANDIDATE-MID-AIR') {
      // Flight Path Alpha (Air Evac)
      const samActive = telemetry['threat.samActive']?.value || false;
      let threatRisk = 0.1;
      if (samActive) threatRisk = 0.95;

      riskDecomp[0] = { dimension: 'Threat Exposure', score: threatRisk, description: 'Active anti-air missile tracking' };
      riskDecomp[1] = { dimension: 'Weather Obstacles', score: 0.3, description: 'Wind and particulate visibility' };
      riskDecomp[2] = { dimension: 'Reversibility', score: 0.8, description: 'In-flight vehicle abort limitations' };

      riskScore = Number(((threatRisk * 0.7) + (0.3 * 0.1) + (0.8 * 0.2)).toFixed(2));
    } else if (c.id === 'CANDIDATE-MID-RIDGE') {
      // Ridge Route Beta
      const floodLevel = telemetry['facility.floodWaterLevel']?.value || 0;
      let passageRisk = 0.1;
      if (floodLevel > 0.8) passageRisk = 0.7;
      if (floodLevel > 1.2) passageRisk = 1.0; // Impossible to cross

      riskDecomp[0] = { dimension: 'Terrain Hazards', score: passageRisk, description: 'Mudslide and flash flood blockage' };
      riskDecomp[1] = { dimension: 'Transit Time', score: 0.6, description: 'Slow ground crawl speed' };
      riskDecomp[2] = { dimension: 'Enemy Ambush', score: 0.4, description: 'Exposure on high ridge line' };

      riskScore = Number(((passageRisk * 0.6) + (0.6 * 0.2) + (0.4 * 0.2)).toFixed(2));
    } else if (c.id === 'CANDIDATE-MID-RAVINE') {
      // Ravine Route Gamma
      const samActive = telemetry['threat.samActive']?.value || false;
      const decoyDeployed = humanDecision.action === 'APPROVE' && humanDecision.decider === 'OPERATOR'; // Decoy authorized
      let ambushRisk = 0.5; // High ambush hazard in ravine
      let flightCoverRisk = samActive ? 0.3 : 0.1;

      if (decoyDeployed) {
        ambushRisk = 0.2; // Electronic jamming lowers threat response
      }

      riskDecomp[0] = { dimension: 'Ambush Risk', score: ambushRisk, description: 'Concealed hostile squad encounters' };
      riskDecomp[1] = { dimension: 'Decoy Dependency', score: decoyDeployed ? 0.2 : 0.8, description: 'EW jamming operational readiness' };
      riskDecomp[2] = { dimension: 'Vehicle Wear', score: 0.5, description: 'Mechanical navigation over boulders' };

      riskScore = Number(((ambushRisk * 0.5) + (flightCoverRisk * 0.2) + (0.5 * 0.3)).toFixed(2));
    }
  }

  updatedCandidate.riskScore = riskScore;
  updatedCandidate.riskDecomposition = riskDecomp;

  // Calculate evidence freshness (average confidence of dependent evidence)
  const dependentEvIds = Object.keys(evidence).filter((key) => {
    const ev = evidence[key];
    return ev.affectedAssets.some((a) => updatedCandidate.resourceRequirements.includes(a) || c.action.toLowerCase().includes(a));
  });

  if (dependentEvIds.length > 0) {
    const totalConfidence = dependentEvIds.reduce((acc, id) => acc + evidence[id].confidence, 0);
    updatedCandidate.evidenceFreshness = Number((totalConfidence / dependentEvIds.length).toFixed(2));
  } else {
    updatedCandidate.evidenceFreshness = 1.0;
  }

  // Check confidence drift
  // If evidence freshness is below 0.3, it becomes DEFERRED/STALE
  updatedCandidate.confidence = updatedCandidate.evidenceFreshness;

  return updatedCandidate;
}

export function evaluateAdmissibility(
  candidates: CandidateFuture[],
  constraints: { id: string; name: string; description: string; violated: boolean }[],
  telemetry: TelemetryState,
  evidence: Record<string, EvidenceItem>,
  humanDecision: HumanDecision,
  virtualTime?: number
): AdmissibilityResult {
  let preferredCandidateId = '';
  let admissibleCandidateIds: string[] = [];
  let checks: AdmissibilityCheck[] = [];

  candidates.forEach((c) => {
    let check: AdmissibilityCheck = {
      id: `CHECK-${c.id}`,
      name: `Safety Boundary: ${c.name}`,
      status: 'PASS',
      message: 'Meets safety and operating policy constraints.'
    };

    // 1. HARD PHYSICAL CONSTRAINTS CHECK
    const isWaterLevelCritical = (telemetry['facility.floodWaterLevel']?.value || 0) > 1.2;
    const isSamActive = telemetry['threat.samActive']?.value === true;
    const isPumpFailed = telemetry['facility.pump2Status']?.value === 'FAILED';

    if (c.id === 'CANDIDATE-COLD-SHIFT' && isPumpFailed) {
      c.state = 'FORBIDDEN';
      c.admissibilityResult = 'BLOCKED';
      c.admissibilityReason = 'Cooling Pump 2 status indicates failure. Workload shift cannot proceed.';
      check.status = 'FAIL';
      check.message = c.admissibilityReason;
    } else if (c.id === 'CANDIDATE-COLD-TECH' && isWaterLevelCritical) {
      c.state = 'IMPOSSIBLE';
      c.admissibilityResult = 'BLOCKED';
      c.admissibilityReason = 'Water Level (1.45m) exceeds physical personnel wading limit (1.2m).';
      check.status = 'FAIL';
      check.message = c.admissibilityReason;
    } else if (c.id === 'CANDIDATE-COLD-CONTINUE' && (
      (typeof telemetry['facility.waterFlow']?.value === 'number' && telemetry['facility.waterFlow'].value < 100) ||
      ['server.tempHallA', 'server.tempHallB', 'server.temp', 'facility.temp'].some((field) => {
        const value = telemetry[field]?.value;
        return typeof value === 'number' && Number.isFinite(value) && value > 35;
      })
    )) {
      // Existing scenario policies require an active response, not passive continuation.
      c.state = 'FORBIDDEN';
      c.admissibilityResult = 'BLOCKED';
      c.admissibilityReason = 'Cooling-flow or server-temperature policy requires an active response; passive continuation is blocked.';
      check.status = 'FAIL';
      check.message = c.admissibilityReason;
    } else if (c.id === 'CANDIDATE-MID-AIR' && isSamActive) {
      // Air evac under active SAM radar
      if (humanDecision.action === 'OVERRIDE' && humanDecision.overrideDetails?.overriddenRuleId === 'CONST-AIR-SAFETY') {
        c.state = 'ESCALATED';
        c.admissibilityResult = 'APPROVED'; // Override forces execution
        c.admissibilityReason = 'USER ROOT EMERGENCY OVERRIDE FORCE EXECUTION ACTIVE.';
        check.status = 'WARN';
        check.message = c.admissibilityReason;
      } else {
        c.state = 'FORBIDDEN';
        c.admissibilityResult = 'BLOCKED';
        c.admissibilityReason = 'Active SA-15 missile radar tracking flight corridor Alpha.';
        check.status = 'FAIL';
        check.message = c.admissibilityReason;
      }
    } else if (c.id === 'CANDIDATE-MID-RIDGE' && isWaterLevelCritical) {
      c.state = 'IMPOSSIBLE';
      c.admissibilityResult = 'BLOCKED';
      c.admissibilityReason = 'Ridge road flooded (1.45m > 1.2m chassis wading limit).';
      check.status = 'FAIL';
      check.message = c.admissibilityReason;
    } else if (c.id === 'CANDIDATE-COLD-TECH') {
      const scope = humanDecision.coldScope;
      const targeted = scope?.scenarioId === 'COLD_AISLE' && scope?.candidateId === c.id &&
        (humanDecision.decider === 'SIMULATED_OPERATOR' || humanDecision.decider === 'SIMULATED_SUPERVISOR');
      if (targeted && (humanDecision.action === 'REJECT' || humanDecision.action === 'DEFER')) {
        c.state = humanDecision.action === 'REJECT' ? 'REJECTED' : 'DEFERRED';
        c.admissibilityResult = 'HOLD';
        c.admissibilityReason = 'Targeted human ' + humanDecision.action + '; no dispatch authorized.';
        check.status = 'WARN';
      } else if (isColdApprovalValid(c,telemetry,evidence,humanDecision,virtualTime)) {
        c.state = 'ADMISSIBLE';
        c.admissibilityResult = 'APPROVED';
        c.admissibilityReason = 'Simulated supervisor approval matches candidate, time and dependencies.';
      } else {
        c.state = 'ESCALATED';
        c.admissibilityResult = 'ESCALATED';
        c.admissibilityReason = 'Technician dispatch requires current scoped simulated supervisor approval and fresh dependencies.';
        check.status = 'PENDING_HUMAN';
      }
      check.message = c.admissibilityReason;
    } else if (c.id === 'CANDIDATE-MID-RAVINE' && isSamActive) {
      // Needs EW decoy authorization
      if (humanDecision.action === 'APPROVE') {
        c.state = 'PREFERRED';
        c.admissibilityResult = 'APPROVED';
        c.admissibilityReason = 'Admissible ground route matching EW decoy support.';
        check.status = 'PASS';
      } else {
        c.state = 'ESCALATED';
        c.admissibilityResult = 'ESCALATED';
        c.admissibilityReason = 'Requires EW Decoy Payload deployment authorization.';
        check.status = 'PENDING_HUMAN';
        check.message = c.admissibilityReason;
      }
    } else if (c.confidence < 0.4) {
      // Stale evidence gate
      c.state = 'DEFERRED';
      c.admissibilityResult = 'HOLD';
      c.admissibilityReason = `Evidence Age exceeds threshold limit. Telemetry confidence decayed to ${c.confidence}.`;
      check.status = 'WARN';
      check.message = c.admissibilityReason;
    } else {
      c.state = 'ADMISSIBLE';
      c.admissibilityResult = 'APPROVED';
      c.admissibilityReason = 'Plan meets all safety policy checks.';
    }

    if (c.admissibilityResult === 'APPROVED') {
      admissibleCandidateIds.push(c.id);
    }
    checks.push(check);
  });

  // Determine preferred: the lowest risk admissible candidate
  let minRisk = 999;
  const coldSelection = candidates.length > 0 && candidates.every(item => item.id.startsWith('CANDIDATE-COLD-'));
  candidates.forEach((c) => {
    if (coldSelection && admissibleCandidateIds.length > 0 && c.admissibilityResult !== 'APPROVED') return;
    if (c.state !== 'FORBIDDEN' && c.state !== 'IMPOSSIBLE' && c.state !== 'REJECTED' && c.state !== 'DEFERRED') {
      if (c.riskScore < minRisk) {
        minRisk = c.riskScore;
        preferredCandidateId = c.id;
      }
    }
  });

  // Double check preferred status
  candidates.forEach((c) => {
    if (c.id === preferredCandidateId) {
      if (c.state === 'ADMISSIBLE') {
        c.state = 'PREFERRED';
      }
    }
  });

  // Determine actual decision
  let decision: GateDecision = 'HOLD';
  let authorizedActionId: string | undefined;
  let executedActionId: string | undefined;

  const prefCand = candidates.find((c) => c.id === preferredCandidateId);
  if (prefCand) {
    decision = prefCand.admissibilityResult;
    if (decision === 'APPROVED') {
      authorizedActionId = prefCand.id;
      // Cold Aisle authorization is not execution evidence.
      if (!prefCand.id.startsWith('CANDIDATE-COLD-')) executedActionId = prefCand.id;
    }
  }

  return {
    decision,
    preferredCandidateId,
    admissibleCandidateIds,
    authorizedActionId,
    executedActionId,
    checks
  };
}

export function createHistoricalSnapshot(state: SimulationState): HistoricalSnapshot {
  return {
    virtualTime: state.virtualTime,
    telemetry: JSON.parse(JSON.stringify(state.telemetry)),
    evidence: JSON.parse(JSON.stringify(state.evidence)),
    candidates: JSON.parse(JSON.stringify(state.candidates)),
    admissibility: JSON.parse(JSON.stringify(state.admissibility)),
    activeRiskSurface: {
      coordinates: state.candidates.map((c) => {
        let x = c.riskScore;
        let y = c.riskDecomposition[0]?.score || 0.1;
        return {
          x,
          y,
          label: c.name,
          risk: c.riskScore,
          uncertainty: 1 - c.confidence
        };
      })
    },
    humanDecisionState: { ...state.humanDecision },
    auditTrailLength: state.auditTrail.length
  };
}
