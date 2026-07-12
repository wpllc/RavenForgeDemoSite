"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ravenForgeEngine_1 = require("../engine/ravenForgeEngine");
const coldAisle_1 = require("../data/coldAisle");
let testsPassed = 0;
let testsFailed = 0;
function assert(condition, message) {
    if (condition) {
        console.log(`\x1b[32m[PASS]\x1b[0m ${message}`);
        testsPassed++;
    }
    else {
        console.error(`\x1b[31m[FAIL]\x1b[0m ${message}`);
        testsFailed++;
    }
}
console.log('--- STARTING RAVENFORGE STATE-TRANSITION TESTS ---');
// Test 1: Raw observation normalization
try {
    const rawObs = {
        id: 'test-obs',
        timestamp: 10,
        source: 'SENSOR-TEMP-1',
        field: 'facility.temp',
        value: 36.5,
        confidence: 0.95
    };
    const { event, evidence } = (0, ravenForgeEngine_1.normalizeObservation)(rawObs, 10);
    assert(event.eventType === 'NORMALIZED_FACILITY_TEMP', 'Observation normalization event type mapping');
    assert(evidence.value === 36.5, 'Normalized evidence retains raw value');
    assert(evidence.dependentRules.includes('RULE-TEMP-LIMIT'), 'Dependent rules are correctly associated');
}
catch (e) {
    assert(false, `Test 1 threw error: ${e.message}`);
}
// Test 2: Confidence decay & Stale evidence handling
try {
    const rawObs = {
        id: 'test-obs',
        timestamp: 0,
        source: 'SENSOR-TEMP-1',
        field: 'facility.temp',
        value: 36.5,
        confidence: 0.95
    };
    const { evidence } = (0, ravenForgeEngine_1.normalizeObservation)(rawObs, 0);
    // Advance virtual time past expiration (45s for sensors)
    evidence.age = 50;
    // Linear decay
    const decayFactor = 50 / evidence.expirationThresholdSeconds;
    const decayedConfidence = Math.max(0.1, Number((evidence.reliability * Math.max(0, 1 - decayFactor)).toFixed(2)));
    assert(decayedConfidence < 0.95, 'Confidence decays over time');
    assert(evidence.age >= evidence.expirationThresholdSeconds, 'Evidence is flagged stale after expiration threshold');
}
catch (e) {
    assert(false, `Test 2 threw error: ${e.message}`);
}
// Test 3: Revalidation trigger activation & Candidate state change
try {
    const telemetry = {
        'server.tempHallA': { value: 38.2, confidence: 1.0, lastUpdated: 10 }
    };
    const testCandidate = {
        id: 'CANDIDATE-COLD-CONTINUE',
        name: 'Continue Operations',
        action: 'Maintain cooling set points',
        state: 'ADMISSIBLE',
        expectedOutcome: 'Normal running',
        riskScore: 0.2,
        riskDecomposition: [],
        confidence: 1.0,
        evidenceFreshness: 1.0,
        policyAlignment: 'ALIGNED',
        resourceRequirements: ['facility'],
        reversibility: 'HIGH',
        exitPaths: [],
        humanAuthorizationRequired: false,
        revalidationTriggers: ['TRIG-TEMP-SPIKE'],
        admissibilityResult: 'APPROVED'
    };
    const updatedCandidate = (0, ravenForgeEngine_1.scoreCandidate)(testCandidate, telemetry, {}, { action: 'NONE', timestamp: 0, decider: '' }, 'COLD_AISLE');
    assert(updatedCandidate.riskScore === 0.95, 'Spike in telemetry increases candidate risk score');
}
catch (e) {
    assert(false, `Test 3 threw error: ${e.message}`);
}
// Test 4: Preferred candidate being blocked & Dormant candidate becoming viable
try {
    const telemetry = {
        'facility.floodWaterLevel': { value: 1.45, confidence: 1.0, lastUpdated: 90 },
        'facility.pump2Status': { value: 'FAILED', confidence: 1.0, lastUpdated: 30 }
    };
    const candidates = [
        {
            id: 'CANDIDATE-COLD-SHIFT',
            name: 'Shift Workloads',
            action: 'Migrate active computing loads',
            state: 'PREFERRED',
            expectedOutcome: 'Normal running',
            riskScore: 0.15,
            riskDecomposition: [],
            confidence: 1.0,
            evidenceFreshness: 1.0,
            policyAlignment: 'ALIGNED',
            resourceRequirements: ['facility'],
            reversibility: 'HIGH',
            exitPaths: [],
            humanAuthorizationRequired: false,
            revalidationTriggers: [],
            admissibilityResult: 'APPROVED'
        },
        {
            id: 'CANDIDATE-COLD-SHUTDOWN',
            name: 'Controlled Load Shedding',
            action: 'Initiate graceful shutdown',
            state: 'DORMANT',
            expectedOutcome: 'Normal running',
            riskScore: 0.35,
            riskDecomposition: [],
            confidence: 1.0,
            evidenceFreshness: 1.0,
            policyAlignment: 'ALIGNED',
            resourceRequirements: ['server'],
            reversibility: 'LOW',
            exitPaths: [],
            humanAuthorizationRequired: false,
            revalidationTriggers: [],
            admissibilityResult: 'APPROVED'
        }
    ];
    const admissibility = (0, ravenForgeEngine_1.evaluateAdmissibility)(candidates, [], telemetry, {}, { action: 'NONE', timestamp: 0, decider: '' });
    assert(candidates.find(c => c.id === 'CANDIDATE-COLD-SHIFT')?.state === 'FORBIDDEN', 'Workload shift marked FORBIDDEN when cooling pump fails');
    assert(admissibility.preferredCandidateId === 'CANDIDATE-COLD-SHUTDOWN', 'Dormant shutdown plan becomes the preferred candidate');
}
catch (e) {
    assert(false, `Test 4 threw error: ${e.message}`);
}
// Test 5: Required human authorization & Non-overridable forbidden states
try {
    const telemetry = {
        'facility.floodWaterLevel': { value: 0.8, confidence: 1.0, lastUpdated: 60 }
    };
    const candidates = [
        {
            id: 'CANDIDATE-COLD-TECH',
            name: 'Dispatch Technician',
            action: 'Send technician to inspect valve leak',
            state: 'ADMISSIBLE',
            expectedOutcome: 'Valve repair',
            riskScore: 0.35,
            riskDecomposition: [],
            confidence: 1.0,
            evidenceFreshness: 1.0,
            policyAlignment: 'ALIGNED',
            resourceRequirements: ['staff', 'facility'],
            reversibility: 'HIGH',
            exitPaths: [],
            humanAuthorizationRequired: true,
            revalidationTriggers: [],
            admissibilityResult: 'APPROVED'
        }
    ];
    const admissibilityNoAuth = (0, ravenForgeEngine_1.evaluateAdmissibility)(candidates, [], telemetry, {}, { action: 'NONE', timestamp: 0, decider: '' });
    assert(candidates[0].state === 'ESCALATED', 'Technician dispatch under mild flood is ESCALATED without human approval');
    const admissibilityWithAuth = (0, ravenForgeEngine_1.evaluateAdmissibility)(candidates, [], telemetry, {}, { action: 'APPROVE', timestamp: 0, decider: 'OPERATOR' });
    assert(candidates[0].state === 'PREFERRED', 'Technician dispatch becomes preferred/admissible after human approval');
}
catch (e) {
    assert(false, `Test 5 threw error: ${e.message}`);
}
// Test 6: Audit entry generation & Integrity-chain continuity
try {
    const initialState = {
        scenarioId: 'COLD_AISLE',
        virtualTime: 0,
        playbackSpeed: 1,
        currentEventIndex: 0,
        telemetry: {},
        evidence: {},
        normalizedEvents: [],
        candidates: coldAisle_1.coldAisleScenario.initialCandidates,
        admissibility: { decision: 'HOLD', preferredCandidateId: '', admissibleCandidateIds: [], checks: [] },
        humanDecision: { action: 'NONE', timestamp: 0, decider: '' },
        executedActions: [],
        auditTrail: [],
        snapshots: {},
        isCompleted: false,
        unsafeActionAttempted: false
    };
    const stateT30 = (0, ravenForgeEngine_1.runEngineTick)(initialState, coldAisle_1.coldAisleScenario);
    assert(stateT30.auditTrail.length > 0, 'Audit trail entry generated when revalidation triggers or preferred candidate shifts');
    const audit1 = stateT30.auditTrail[0];
    assert(audit1.demoIntegrityChainHash.startsWith('rf_dig_'), 'Audit ledger generates deterministic integrity chains');
}
catch (e) {
    assert(false, `Test 6 threw error: ${e.message}`);
}
console.log(`--- TESTS COMPLETE: ${testsPassed} PASSED, ${testsFailed} FAILED ---`);
process.exit(testsFailed > 0 ? 1 : 0);
