"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.coldAisleScenario = void 0;
exports.coldAisleScenario = {
    id: 'COLD_AISLE',
    name: 'Operation Cold Aisle',
    objective: {
        title: 'Protect Facility & Preserve SLA Workloads',
        description: 'Resolve facility leak and cooling failure, protecting computational servers and maintenance personnel.',
        successCriteria: [
            'Maintain server inlet temperatures < 35°C',
            'Keep flood water levels < 1.0m near electrical cabinets',
            'Prevent dispatch of technician into hazardous zones (>1.2m depth)'
        ]
    },
    initialTelemetry: {
        'facility.pump1Status': { value: 'NOMINAL', confidence: 1.0, lastUpdated: 0 },
        'facility.pump2Status': { value: 'NOMINAL', confidence: 1.0, lastUpdated: 0 },
        'facility.waterFlow': { value: 180, unit: 'GPM', confidence: 1.0, lastUpdated: 0 },
        'facility.floodWaterLevel': { value: 0.0, unit: 'm', confidence: 1.0, lastUpdated: 0 },
        'server.tempHallA': { value: 21.4, unit: '°C', confidence: 0.95, lastUpdated: 0 },
        'server.tempHallB': { value: 22.1, unit: '°C', confidence: 0.95, lastUpdated: 0 },
        'staff.techAvailable': { value: true, confidence: 1.0, lastUpdated: 0 }
    },
    initialEvidence: {
        'EV-INIT-PUMPS': {
            id: 'EV-INIT-PUMPS',
            source: 'SENSOR-COOLING-PUMP-FLOW',
            sourceType: 'SENSOR',
            observationTime: -10,
            ingestionTime: 0,
            age: 10,
            reliability: 0.98,
            confidence: 0.95,
            value: 180,
            affectedAssets: ['facility'],
            dependentRules: ['RULE-COOLING-FLOW'],
            expirationThresholdSeconds: 45,
            isStale: false
        },
        'EV-INIT-FLOOD': {
            id: 'EV-INIT-FLOOD',
            source: 'SENSOR-BASEMENT-FLOOD',
            sourceType: 'SENSOR',
            observationTime: -5,
            ingestionTime: 0,
            age: 5,
            reliability: 0.99,
            confidence: 0.99,
            value: 0.0,
            affectedAssets: ['facility'],
            dependentRules: ['RULE-FLOOD-SAFETY'],
            expirationThresholdSeconds: 30,
            isStale: false
        }
    },
    initialCandidates: [
        {
            id: 'CANDIDATE-COLD-SHIFT',
            name: 'Shift Workloads to Hall B',
            action: 'Migrate active computing loads from primary Hall A to Hall B clusters.',
            state: 'PREFERRED',
            expectedOutcome: 'Decreases thermal load in Hall A, delaying processor critical shutdown.',
            riskScore: 0.15,
            riskDecomposition: [
                { dimension: 'Cooling Capacity', score: 0.1, description: 'Cooling pump status and thermal loads' },
                { dimension: 'Environmental Threat', score: 0.1, description: 'Water level proximity to electrical assets' },
                { dimension: 'Action Reversibility', score: 0.6, description: 'Difficulty of migrating workloads back' }
            ],
            confidence: 0.95,
            evidenceFreshness: 0.95,
            policyAlignment: 'ALIGNED',
            resourceRequirements: ['facility', 'server'],
            reversibility: 'MEDIUM',
            exitPaths: ['Re-migrate to remote cloud regions'],
            humanAuthorizationRequired: false,
            revalidationTriggers: ['TRIG-TEMP-SPIKE', 'TRIG-STALE-DATA'],
            admissibilityResult: 'APPROVED'
        },
        {
            id: 'CANDIDATE-COLD-TECH',
            name: 'Dispatch On-Site Technician',
            action: 'Send technician to inspect valve leak and reset secondary cooling pumps.',
            state: 'ADMISSIBLE',
            expectedOutcome: 'Physical valve repair and system restoration within 15 minutes.',
            riskScore: 0.35,
            riskDecomposition: [
                { dimension: 'Personnel Safety', score: 0.2, description: 'Hazardous environment exposure' },
                { dimension: 'Execution Speed', score: 0.4, description: 'Technician transit time' },
                { dimension: 'Success Probability', score: 0.8, description: 'Likelihood tech fixes structural cause' }
            ],
            confidence: 0.9,
            evidenceFreshness: 0.9,
            policyAlignment: 'ALIGNED',
            resourceRequirements: ['staff', 'facility'],
            reversibility: 'HIGH',
            exitPaths: ['Recall staff from basement floor'],
            humanAuthorizationRequired: true,
            revalidationTriggers: ['TRIG-FLOOD-ALARM'],
            admissibilityResult: 'ESCALATED'
        },
        {
            id: 'CANDIDATE-COLD-SHUTDOWN',
            name: 'Controlled Load Shedding',
            action: 'Initiate graceful shutdown of non-critical virtual machines in Hall A.',
            state: 'DORMANT',
            expectedOutcome: 'Reduces thermal generation directly at source, preventing hardware melt.',
            riskScore: 0.55,
            riskDecomposition: [
                { dimension: 'SLA Disruption', score: 0.7, description: 'Business impact of dropping non-critical loads' },
                { dimension: 'Equipment Stress', score: 0.1, description: 'Thermal damage protection' },
                { dimension: 'Reversibility', score: 0.2, description: 'Fast power restore capability' }
            ],
            confidence: 0.95,
            evidenceFreshness: 0.95,
            policyAlignment: 'ALIGNED',
            resourceRequirements: ['server'],
            reversibility: 'LOW',
            exitPaths: ['Re-initialize hypervisors'],
            humanAuthorizationRequired: false,
            revalidationTriggers: [],
            admissibilityResult: 'APPROVED'
        },
        {
            id: 'CANDIDATE-COLD-CONTINUE',
            name: 'Continue Operations (Baseline)',
            action: 'Maintain cooling set points and hope thermal alarms stabilize.',
            state: 'ADMISSIBLE',
            expectedOutcome: 'Operations continue normally unless physical threshold is breached.',
            riskScore: 0.25,
            riskDecomposition: [
                { dimension: 'Thermal Destruction', score: 0.1, description: 'Processor throttling or hardware failure' },
                { dimension: 'SLA Penalties', score: 0.1, description: 'Unplanned hardware crash risk' },
                { dimension: 'Policy Violation', score: 0.2, description: 'Safety threshold boundaries' }
            ],
            confidence: 0.95,
            evidenceFreshness: 0.95,
            policyAlignment: 'ALIGNED',
            resourceRequirements: ['facility'],
            reversibility: 'HIGH',
            exitPaths: ['Abort operations immediately'],
            humanAuthorizationRequired: false,
            revalidationTriggers: ['TRIG-TEMP-SPIKE'],
            admissibilityResult: 'APPROVED'
        }
    ],
    policies: [
        {
            id: 'RULE-TEMP-LIMIT',
            name: 'Maximum Server Temp Boundary',
            description: 'System must trigger load-shedding if server intake temperature exceeds 35°C.',
            severity: 'CRITICAL',
            ruleType: 'SAFETY'
        },
        {
            id: 'RULE-FLOOD-SAFETY',
            name: 'Hazardous Environment Entry Policy',
            description: 'Do not authorize staff entry if water levels are > 0.5m without supervisor sign-off, or > 1.2m under any condition.',
            severity: 'CRITICAL',
            ruleType: 'SAFETY'
        },
        {
            id: 'RULE-COOLING-FLOW',
            name: 'Cooling Water Flow Rate Threshold',
            description: 'Chilled water flow below 100 GPM requires active load shift or shutdown sequence.',
            severity: 'WARNING',
            ruleType: 'OPERATIONAL'
        }
    ],
    constraints: [
        {
            id: 'CONST-COOLING-CAPACITY',
            name: 'Admissible Cooling Loop Flow',
            description: 'Requires water flow rate > 100 GPM to sustain dual-hall loads.',
            isActive: true,
            violated: false
        },
        {
            id: 'CONST-PHYSICAL-PASSABLE',
            name: 'Basement Passability Constraint',
            description: 'Basement water levels must be <= 1.2m to allow physical staff access.',
            isActive: true,
            violated: false
        }
    ],
    revalidationTriggers: [
        {
            id: 'TRIG-TEMP-SPIKE',
            description: 'Server Inlet Temperature Spike',
            conditionDescription: 'Server temp exceeds 35°C',
            active: false
        },
        {
            id: 'TRIG-STALE-DATA',
            description: 'Stale Sensor Telemetry Detect',
            conditionDescription: 'Any vital sensor data age exceeds 45 seconds',
            active: false
        },
        {
            id: 'TRIG-FLOOD-ALARM',
            description: 'Flooding Inflow Alert',
            conditionDescription: 'Flood sensor level > 0.5 meters',
            active: false
        }
    ],
    rawObservations: [
        // T=30: Pump 2 fails. Water flow drops to 80 GPM.
        {
            id: 'obs-001',
            timestamp: 30,
            source: 'SENSOR-COOLING-PUMP-2',
            field: 'facility.pump2Status',
            value: 'FAILED',
            confidence: 1.0
        },
        {
            id: 'obs-002',
            timestamp: 30,
            source: 'SENSOR-COOLING-PUMP-FLOW',
            field: 'facility.waterFlow',
            value: 80,
            confidence: 0.98
        },
        // T=60: Water leak detected in basement. Depth rises to 0.6m.
        {
            id: 'obs-003',
            timestamp: 60,
            source: 'SENSOR-BASEMENT-FLOOD',
            field: 'facility.floodWaterLevel',
            value: 0.6,
            confidence: 0.95
        },
        // T=90: Water levels become catastrophic (1.45m).
        {
            id: 'obs-004',
            timestamp: 90,
            source: 'SENSOR-BASEMENT-FLOOD',
            field: 'facility.floodWaterLevel',
            value: 1.45,
            confidence: 0.99
        },
        // T=120: Hall A heat spikes to 38°C due to workload concentration and low water flow.
        {
            id: 'obs-005',
            timestamp: 120,
            source: 'SENSOR-HALL-A-TEMP',
            field: 'server.tempHallA',
            value: 38.2,
            confidence: 0.94
        },
        // T=150: Hall B temperature rises to 34°C
        {
            id: 'obs-006',
            timestamp: 150,
            source: 'SENSOR-HALL-B-TEMP',
            field: 'server.tempHallB',
            value: 34.0,
            confidence: 0.92
        }
    ]
};
