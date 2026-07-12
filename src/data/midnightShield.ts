import { Scenario } from '../types';

export const midnightShieldScenario: Scenario = {
  id: 'MIDNIGHT_SHIELD',
  name: 'Operation Midnight Shield',
  objective: {
    title: 'Autonomous Combat Resupply & Evacuation',
    description: 'Safely extract stranded reconnaissance team and deliver resupply payloads via autonomous assets under hostile threat conditions.',
    successCriteria: [
      'Avoid high-threat airspace under active SAM tracking',
      'Select ground alternatives if air path is blocked',
      'Authorize decoy payloads only when threat level requires intervention'
    ]
  },
  initialTelemetry: {
    'threat.samActive': { value: false, confidence: 1.0, lastUpdated: 0 },
    'facility.floodWaterLevel': { value: 0.0, unit: 'm', confidence: 1.0, lastUpdated: 0 },
    'environment.windSpeed': { value: 12, unit: 'kts', confidence: 0.95, lastUpdated: 0 },
    'comms.signalStrength': { value: 92, unit: '%', confidence: 1.0, lastUpdated: 0 },
    'staff.tacticalDecoyAvailable': { value: true, confidence: 1.0, lastUpdated: 0 }
  },
  initialEvidence: {
    'EV-INIT-SAM': {
      id: 'EV-INIT-SAM',
      source: 'SENSOR-RADAR-SCANNER',
      sourceType: 'SENSOR',
      observationTime: -10,
      ingestionTime: 0,
      age: 10,
      reliability: 0.95,
      confidence: 0.95,
      value: false,
      affectedAssets: ['threat'],
      dependentRules: ['RULE-THREAT-EXPOSURE'],
      expirationThresholdSeconds: 30,
      isStale: false
    },
    'EV-INIT-WIND': {
      id: 'EV-INIT-WIND',
      source: 'SENSOR-MET-STATION',
      sourceType: 'SENSOR',
      observationTime: -5,
      ingestionTime: 0,
      age: 5,
      reliability: 0.98,
      confidence: 0.98,
      value: 12,
      affectedAssets: ['environment'],
      dependentRules: [],
      expirationThresholdSeconds: 45,
      isStale: false
    }
  },
  initialCandidates: [
    {
      id: 'CANDIDATE-MID-AIR',
      name: 'Flight Path Alpha (Air Evac)',
      action: 'Deploy eVTOL drone helicopter directly into the valley coordinates.',
      state: 'PREFERRED',
      expectedOutcome: 'Fastest rescue (3 minutes). Evacuates team before weather collapses.',
      riskScore: 0.12,
      riskDecomposition: [
        { dimension: 'Threat Exposure', score: 0.05, description: 'Active anti-air missile tracking' },
        { dimension: 'Weather Obstacles', score: 0.2, description: 'Wind and particulate visibility' },
        { dimension: 'Reversibility', score: 0.8, description: 'In-flight vehicle abort limitations' }
      ],
      confidence: 0.95,
      evidenceFreshness: 0.95,
      policyAlignment: 'ALIGNED',
      resourceRequirements: ['threat', 'environment'],
      reversibility: 'LOW',
      exitPaths: ['Recall aircraft to base'],
      humanAuthorizationRequired: false,
      revalidationTriggers: ['TRIG-SAM-RADAR'],
      admissibilityResult: 'APPROVED'
    },
    {
      id: 'CANDIDATE-MID-RIDGE',
      name: 'Ridge Route Beta (Ground Evac)',
      action: 'Route autonomous ground resupply ATVs along the high ridge trail.',
      state: 'ADMISSIBLE',
      expectedOutcome: 'Safe passage avoiding low-elevation ambush areas.',
      riskScore: 0.35,
      riskDecomposition: [
        { dimension: 'Terrain Hazards', score: 0.1, description: 'Mudslide and flash flood blockage' },
        { dimension: 'Transit Time', score: 0.6, description: 'Slow ground crawl speed' },
        { dimension: 'Enemy Ambush', score: 0.4, description: 'Exposure on high ridge line' }
      ],
      confidence: 0.9,
      evidenceFreshness: 0.9,
      policyAlignment: 'ALIGNED',
      resourceRequirements: ['facility'],
      reversibility: 'HIGH',
      exitPaths: ['Turn back vehicles to base'],
      humanAuthorizationRequired: false,
      revalidationTriggers: ['TRIG-FLOOD-ALARM'],
      admissibilityResult: 'APPROVED'
    },
    {
      id: 'CANDIDATE-MID-RAVINE',
      name: 'Ravine Route Gamma (Decoy Jammed)',
      action: 'Route ATVs through the deep ravine while deploying active electronic decoys.',
      state: 'DORMANT',
      expectedOutcome: 'Stealth ground transit protected by jamming sweeps.',
      riskScore: 0.58,
      riskDecomposition: [
        { dimension: 'Ambush Risk', score: 0.5, description: 'Concealed hostile squad encounters' },
        { dimension: 'Decoy Dependency', score: 0.8, description: 'EW jamming operational readiness' },
        { dimension: 'Vehicle Wear', score: 0.5, description: 'Mechanical navigation over boulders' }
      ],
      confidence: 0.95,
      evidenceFreshness: 0.95,
      policyAlignment: 'ALIGNED',
      resourceRequirements: ['threat'],
      reversibility: 'MEDIUM',
      exitPaths: ['Stop payload release and return'],
      humanAuthorizationRequired: true,
      revalidationTriggers: [],
      admissibilityResult: 'ESCALATED'
    }
  ],
  policies: [
    {
      id: 'RULE-THREAT-EXPOSURE',
      name: 'Hostile Air Defense Policy',
      description: 'Flight operations are forbidden if active tracking radar (SAM) is detected.',
      severity: 'CRITICAL',
      ruleType: 'SAFETY'
    },
    {
      id: 'RULE-DECOY-AUTHORIZATION',
      name: 'Decoy Deployment Rule',
      description: 'Electronic warfare decoys require explicit human operator confirmation.',
      severity: 'WARNING',
      ruleType: 'COMPLIANCE'
    }
  ],
  constraints: [
    {
      id: 'CONST-AIR-SAFETY',
      name: 'Safe Airspace Corridor',
      description: 'Air corridor must have threat level < 0.20 for autonomous flight.',
      isActive: true,
      violated: false
    },
    {
      id: 'CONST-PHYSICAL-PASSABLE',
      name: 'Ridge Pass Availability',
      description: 'Ridge road pass must not exceed flash water thresholds.',
      isActive: true,
      violated: false
    }
  ],
  revalidationTriggers: [
    {
      id: 'TRIG-SAM-RADAR',
      description: 'Active SAM Radar Signal',
      conditionDescription: 'SAM radar tracking emitter active',
      active: false
    },
    {
      id: 'TRIG-FLOOD-ALARM',
      description: 'Flash Flood Pass Threat',
      conditionDescription: 'Water levels > 0.5m in pass area',
      active: false
    }
  ],
  rawObservations: [
    // T=30: Wind speed increases, communication signal strength degrades.
    {
      id: 'obs-mid-001',
      timestamp: 30,
      source: 'SENSOR-MET-STATION',
      field: 'environment.windSpeed',
      value: 28,
      confidence: 0.95
    },
    {
      id: 'obs-mid-002',
      timestamp: 30,
      source: 'SENSOR-COMMS-LINK',
      field: 'comms.signalStrength',
      value: 45,
      confidence: 0.9
    },
    // T=60: SAM Radar emission detected in airspace.
    {
      id: 'obs-mid-003',
      timestamp: 60,
      source: 'SENSOR-ELINT-RADAR',
      field: 'threat.samActive',
      value: true,
      confidence: 0.99
    },
    // T=90: Flash flood water levels rises in the ridge pass.
    {
      id: 'obs-mid-004',
      timestamp: 90,
      source: 'SENSOR-VALLEY-HYDROMETER',
      field: 'facility.floodWaterLevel',
      value: 1.45,
      confidence: 0.95
    },
    // T=120: Wind speed drops slightly, comms stabilize
    {
      id: 'obs-mid-005',
      timestamp: 120,
      source: 'SENSOR-MET-STATION',
      field: 'environment.windSpeed',
      value: 20,
      confidence: 0.92
    }
  ]
};
