import { createInitialSimulationState, runEngineTick, evaluateAdmissibility } from '../engine/ravenForgeEngine';
import { coldAisleScenario } from '../data/coldAisle';
import { SimulationState, HumanDecision } from '../types';

const SHIFT = 'CANDIDATE-COLD-SHIFT';
const TECH = 'CANDIDATE-COLD-TECH';
const CONTINUE = 'CANDIDATE-COLD-CONTINUE';
const SHUTDOWN = 'CANDIDATE-COLD-SHUTDOWN';
let checks = 0;
function expect(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
  checks++;
}
function run() {
  let state = createInitialSimulationState(coldAisleScenario);
  const frames: Record<number, SimulationState> = {0: state};
  while (state.virtualTime < 120) {
    const previous = state;
    const before = JSON.stringify(previous);
    state = runEngineTick(state, coldAisleScenario);
    expect(JSON.stringify(previous) === before, 'Prior frame mutated at T+' + state.virtualTime);
    if (state.admissibility.authorizedActionId) {
      expect(state.admissibility.admissibleCandidateIds.includes(state.admissibility.authorizedActionId), 'Unauthorized candidate selected at T+' + state.virtualTime);
    }
    frames[state.virtualTime] = state;
  }
  return frames;
}
const fixtureBefore = JSON.stringify(coldAisleScenario);
const first = run();
const second = run();
expect(fixtureBefore === JSON.stringify(coldAisleScenario), 'Source fixture mutated');
expect(JSON.stringify(first[120]) === JSON.stringify(second[120]), 'Independent clean replays diverged');
expect(first[0].candidates.find(c => c.id === TECH)?.admissibilityResult === 'ESCALATED', 'Unapproved technician must not be admitted at initialization');
const t25 = first[25];
const t30 = first[30];
const t35 = first[35];
const t90 = first[90];
const t120 = first[120];
expect(t25.virtualTime === 25 && t25.telemetry['facility.pump2Status'].value === 'NOMINAL' && t25.telemetry['facility.waterFlow'].value === 180, 'T+25 initial readings incorrect');
expect(t30.virtualTime === 30 && t30.telemetry['facility.pump2Status'].value === 'FAILED' && t30.telemetry['facility.waterFlow'].value === 80, 'Both T+30 observations must be ingested');
const t30Events = t30.normalizedEvents.filter(e => e.timestamp === 30);
expect(t30Events.length === 2 && t30Events.every(e => e.triggeredRules.includes('RULE-COOLING-FLOW')), 'Both cooling observations must link to cooling rule');
expect(t30Events.every(e => !e.triggeredRules.includes('RULE-FLOOD-SAFETY')), 'Cooling flow was mislabeled as flood evidence');
expect(t30.candidates.find(c => c.id === SHIFT)?.state === 'FORBIDDEN' && t30.candidates.find(c => c.id === SHIFT)?.admissibilityReason?.includes('Pump 2'), 'T+30 shift must be blocked by pump failure');
expect(t30.candidates.find(c => c.id === CONTINUE)?.admissibilityResult === 'BLOCKED', 'Passive continuation must be blocked at 80 GPM');
expect(![SHIFT, CONTINUE].includes(t30.admissibility.authorizedActionId || ''), 'Forbidden action authorized at T+30');
expect(t30.evidence['EV-INIT-PUMPS'].age === 40 && !t30.evidence['EV-INIT-PUMPS'].isStale, 'Original pump evidence expired too soon');
expect(t35.evidence['EV-INIT-PUMPS'].age === 45 && t35.evidence['EV-INIT-PUMPS'].isStale, 'Original pump evidence did not expire at T+35');
expect(t35.evidence['EV-obs-001'].age === 5 && !t35.evidence['EV-obs-001'].isStale, 'Fresh pump failure confused with stale original evidence');
expect(t35.evidence['EV-obs-002'].age === 5 && !t35.evidence['EV-obs-002'].isStale, 'Fresh low-flow observation incorrectly expired');
expect(t90.telemetry['facility.floodWaterLevel'].value === 1.45 && t90.candidates.find(c => c.id === TECH)?.state === 'IMPOSSIBLE', 'T+90 personnel hard lockout failed');
expect(t90.admissibility.preferredCandidateId === SHUTDOWN, 'T+90 preferred candidate differs from established validation checklist');
expect(t120.telemetry['server.tempHallA'].value === 38.2 && t120.auditTrail.some(a => a.timestamp === 120 && a.futureRevalidationConditions.includes('TRIG-TEMP-SPIKE')), 'Hall A temperature trigger did not fire at T+120');
// Assert real gate outcome under an attempted override; do not rely on a modal.
const override: HumanDecision = {action:'OVERRIDE',timestamp:90,decider:'OPERATOR',overrideDetails:{authorityLevel:'COMMANDER',reason:'Fictional negative test',acknowledgedConsequences:[],overriddenRuleId:'CONST-PHYSICAL-PASSABLE',executionBoundary:'TEST ONLY',timestamp:90}};
const attempted = t90.candidates.map(c => ({...c}));
const gated = evaluateAdmissibility(attempted,coldAisleScenario.constraints,t90.telemetry,t90.evidence,override);
expect(attempted.find(c => c.id === TECH)?.state === 'IMPOSSIBLE' && gated.authorizedActionId !== TECH,'Physical hard lockout did not survive simulated override');
const inFlight: SimulationState = {...t25,executedActions:[{id:SHIFT,name:'Fictional in-flight shift',status:'EXECUTING',startedAt:10,boundaryChecks:[]}]};
const afterFailure = runEngineTick(inFlight,coldAisleScenario);
expect(afterFailure.executedActions.find(a => a.id === SHIFT)?.status === 'ABORTED','Newly forbidden in-flight shift reported success instead of aborting');
console.log('Cold Aisle P0 checks passed: ' + checks);
