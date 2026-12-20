export type CandidateState =
  | 'PREFERRED'
  | 'ADMISSIBLE'
  | 'CONDITIONALLY_ADMISSIBLE'
  | 'DEFERRED'
  | 'DORMANT'
  | 'ESCALATED'
  | 'REJECTED'
  | 'FORBIDDEN'
  | 'IMPOSSIBLE'
  | 'EXECUTED'
  | 'INVALIDATED';

export type GateDecision = 'APPROVED' | 'BLOCKED' | 'ESCALATED' | 'HOLD';

export interface MissionObjective {
  title: string;
  description: string;
  successCriteria: string[];
}

export interface RawObservation {
  id: string;
  timestamp: number; // Virtual mission time (seconds from start)
  source: string;
  field: string;
  value: any;
  confidence: number; // [0, 1]
}

export interface NormalizedEvent {
  id: string;
  timestamp: number;
  source: string;
  rawInput: string;
  eventType: string;
  confidence: number;
  evidenceAge: number;
  affectedAssets: string[];
  triggeredRules: string[];
  revalidationInitiated: boolean;
}

export type EvidenceSourceType = 'SENSOR' | 'API' | 'HUMAN_REPORT' | 'STATIC_POLICY' | 'SYSTEM';

export interface EvidenceItem {
  id: string;
  source: string;
  sourceType: EvidenceSourceType;
  observationTime: number;
  ingestionTime: number;
  age: number;
  reliability: number; // [0, 1]
  confidence: number; // [0, 1]
  value: any;
  conflictingEvidenceIds?: string[];
  affectedAssets: string[];
  dependentRules: string[];
  expirationThresholdSeconds: number;
  isStale: boolean;
}

export interface TelemetryState {
  [key: string]: {
    value: any;
    unit?: string;
    confidence: number;
    lastUpdated: number;
  };
}

export interface RiskVector {
  dimension: string;
  score: number; // [0, 1]
  description: string;
}

export interface CandidateFuture {
  id: string;
  name: string;
  action: string;
  state: CandidateState;
  expectedOutcome: string;
  riskScore: number; // Combined [0, 1]
  riskDecomposition: RiskVector[];
  confidence: number; // [0, 1]
  evidenceFreshness: number; // Average fresh score [0, 1] or max age
  policyAlignment: 'ALIGNED' | 'CONFLICT' | 'CRITICAL_VIOLATION';
  resourceRequirements: string[];
  reversibility: 'HIGH' | 'MEDIUM' | 'LOW' | 'IRREVERSIBLE';
  exitPaths: string[];
  humanAuthorizationRequired: boolean;
  revalidationTriggers: string[];
  admissibilityResult: GateDecision;
  admissibilityReason?: string;
}

export interface PolicyRule {
  id: string;
  name: string;
  description: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  ruleType: 'SAFETY' | 'OPERATIONAL' | 'COMPLIANCE';
}

export interface Constraint {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  violated: boolean;
}

export interface RevalidationTrigger {
  id: string;
  description: string;
  conditionDescription: string;
  active: boolean;
}

export interface AdmissibilityCheck {
  id: string;
  name: string;
  status: 'PASS' | 'FAIL' | 'WARN' | 'PENDING_HUMAN';
  message: string;
}

export interface AdmissibilityResult {
  decision: GateDecision;
  preferredCandidateId: string;
  admissibleCandidateIds: string[];
  authorizedActionId?: string;
  executedActionId?: string;
  checks: AdmissibilityCheck[];
}

export interface OverrideRequest {
  authorityLevel: 'OPERATOR' | 'SUPERVISOR' | 'COMMANDER';
  reason: string;
  acknowledgedConsequences: string[];
  overriddenRuleId: string;
  executionBoundary: string;
  timestamp: number;
}

/** Fictional simulation-only authorization; not an authenticated identity credential. */
export interface ColdDecisionScope {
  scenarioId: 'COLD_AISLE';
  candidateId: string;
  authority: 'OPERATOR' | 'SUPERVISOR';
  issuedAt: number;
  expiresAt: number;
  dependencyVersion: string;
}
export interface HumanDecision {
  action: 'APPROVE' | 'REJECT' | 'DEFER' | 'REQUEST_EVIDENCE' | 'OVERRIDE' | 'NONE';
  timestamp: number;
  decider: string;
  overrideDetails?: OverrideRequest;
  coldScope?: ColdDecisionScope;
}

export interface ExecutionAction {
  id: string;
  name: string;
  status: 'PENDING' | 'EXECUTING' | 'SUCCESS' | 'FAILED' | 'ABORTED';
  startedAt?: number;
  completedAt?: number;
  boundaryChecks: string[];
}

export interface ExecutionBoundary {
  id: string;
  metric: string;
  maxLimit: any;
  currentValue: any;
  exceeded: boolean;
}

export interface AuditEntry {
  timestamp: number;
  eventId: string;
  source: string;
  previousStateSummary: string;
  newStateSummary: string;
  triggeredRuleIds: string[];
  candidateScoresBefore: Record<string, number>;
  candidateScoresAfter: Record<string, number>;
  gateResult: GateDecision;
  humanAction: string;
  evidenceReferences: string[];
  explanation: string;
  futureRevalidationConditions: string[];
  demoIntegrityChainHash: string; // Deterministic demonstration integrity hash
}

export interface HistoricalSnapshot {
  virtualTime: number;
  telemetry: TelemetryState;
  evidence: Record<string, EvidenceItem>;
  candidates: CandidateFuture[];
  admissibility: AdmissibilityResult;
  activeRiskSurface: {
    coordinates: Array<{ x: number; y: number; label: string; risk: number; uncertainty: number }>;
  };
  humanDecisionState: HumanDecision;
  auditTrailLength: number;
}

export interface Scenario {
  id: string;
  name: string;
  objective: MissionObjective;
  initialTelemetry: TelemetryState;
  initialEvidence: Record<string, EvidenceItem>;
  initialCandidates: CandidateFuture[];
  policies: PolicyRule[];
  constraints: Constraint[];
  revalidationTriggers: RevalidationTrigger[];
  rawObservations: RawObservation[];
}

export interface SimulationState {
  scenarioId: string;
  virtualTime: number; // in seconds
  playbackSpeed: number; // 0 for paused, 1 for 1x, 2 for 2x, etc.
  currentEventIndex: number;
  telemetry: TelemetryState;
  evidence: Record<string, EvidenceItem>;
  normalizedEvents: NormalizedEvent[];
  candidates: CandidateFuture[];
  admissibility: AdmissibilityResult;
  humanDecision: HumanDecision;
  executedActions: ExecutionAction[];
  auditTrail: AuditEntry[];
  snapshots: Record<number, HistoricalSnapshot>; // keyed by virtualTime
  isCompleted: boolean;
  unsafeActionAttempted: boolean;
  attemptedOverrideDetails?: {
    candidateId: string;
    message: string;
    rulesViolated: string[];
  };
}
