# Operation Cold Aisle — RF-CIN-001

Status: production specification; no footage generated or runtime validation performed. Source: main/src/data/coldAisle.ts, src/engine/ravenForgeEngine.ts, DEMO_OPERATOR_SCRIPT.md. Proposed 12 × 8 s, 16:9, 24 fps editorial target, 4K master if supported. 

## Global Flow prompt
Eight-second landscape 16:9 photorealistic engineering thriller. Fictional facility; graphite/steel, cool blue nominal illumination, amber incidents, restrained red warnings. Reuse six reference ingredients: Hall A, twin-pump plant, basement and stairs, control room, technician navy uniform/white hard hat, supervisor charcoal uniform/headset. Physically credible equipment and water; natural camera movement; realistic industrial ambience, no dialogue/music. No readable UI, captions, numbers, logos, holograms, explosions, injured personnel or unsupported operations. All numerical overlays added from simulator in post. Fictional dramatization.

## CA-001 — The sleeping giant
Virtual time: T+0s (independent of film time).

**Flow prompt:** Eight-second landscape 16:9 photorealistic engineering thriller. Fictional facility; graphite/steel, cool blue nominal illumination, amber incidents, restrained red warnings. Reuse six reference ingredients: Hall A, twin-pump plant, basement and stairs, control room, technician navy uniform/white hard hat, supervisor charcoal uniform/headset. Physically credible equipment and water; natural camera movement; realistic industrial ambience, no dialogue/music. No readable UI, captions, numbers, logos, holograms, explosions, injured personnel or unsupported operations. All numerical overlays added from simulator in post. Fictional dramatization. Predawn aerial descent toward a fictional hyperscale campus, orderly cooling infrastructure, stable operations; finish symmetrical with title space.

**Binding:** Initial scenario and mission objective

**Handoff:** Pause at checkpoint; cut to genuine dashboard: Mission overview. On mismatch skip cinematic and show actual state. Never use generated UI as evidence.

## CA-002 — Nominal operations
Virtual time: T+0s (independent of film time).

**Flow prompt:** Eight-second landscape 16:9 photorealistic engineering thriller. Fictional facility; graphite/steel, cool blue nominal illumination, amber incidents, restrained red warnings. Reuse six reference ingredients: Hall A, twin-pump plant, basement and stairs, control room, technician navy uniform/white hard hat, supervisor charcoal uniform/headset. Physically credible equipment and water; natural camera movement; realistic industrial ambience, no dialogue/music. No readable UI, captions, numbers, logos, holograms, explosions, injured personnel or unsupported operations. All numerical overlays added from simulator in post. Fictional dramatization. Slow symmetrical dolly through contained Hall A, black racks, steady status lights; finish close on equipment LEDs.

**Binding:** Both pumps NOMINAL; 180 GPM; A 21.4°C; B 22.1°C; initial declared shift preference

**Handoff:** Pause at checkpoint; cut to genuine dashboard: MissionMap / CandidateWorkspace. On mismatch skip cinematic and show actual state. Never use generated UI as evidence.

## CA-003 — Pump failure
Virtual time: T+30s (independent of film time).

**Flow prompt:** Eight-second landscape 16:9 photorealistic engineering thriller. Fictional facility; graphite/steel, cool blue nominal illumination, amber incidents, restrained red warnings. Reuse six reference ingredients: Hall A, twin-pump plant, basement and stairs, control room, technician navy uniform/white hard hat, supervisor charcoal uniform/headset. Physically credible equipment and water; natural camera movement; realistic industrial ambience, no dialogue/music. No readable UI, captions, numbers, logos, holograms, explosions, injured personnel or unsupported operations. All numerical overlays added from simulator in post. Fictional dramatization. Twin centrifugal pumps; second motor winds down, amber fault lamp, first remains operating. No total cooling loss.

**Binding:** obs-001, obs-002; Pump 2 FAILED; 80 GPM; shift FORBIDDEN per engine

**Handoff:** Pause at checkpoint; cut to genuine dashboard: EventStream / AdmissibilityGate. On mismatch skip cinematic and show actual state. Never use generated UI as evidence.

## CA-004 — The decision expires
Virtual time: T+35s (independent of film time).

**Flow prompt:** Eight-second landscape 16:9 photorealistic engineering thriller. Fictional facility; graphite/steel, cool blue nominal illumination, amber incidents, restrained red warnings. Reuse six reference ingredients: Hall A, twin-pump plant, basement and stairs, control room, technician navy uniform/white hard hat, supervisor charcoal uniform/headset. Physically credible equipment and water; natural camera movement; realistic industrial ambience, no dialogue/music. No readable UI, captions, numbers, logos, holograms, explosions, injured personnel or unsupported operations. All numerical overlays added from simulator in post. Fictional dramatization. Supervisor profile, rack focus to illegible monitor; amber reflection; end with monitor filling frame.

**Binding:** Evidence aging and confidence decay; inspect actual stale flags, not a fabricated countdown

**Handoff:** Pause at checkpoint; cut to genuine dashboard: TemporalAwareness / EvidenceInspector. On mismatch skip cinematic and show actual state. Never use generated UI as evidence.

## CA-005 — Water intrusion
Virtual time: T+60s (independent of film time).

**Flow prompt:** Eight-second landscape 16:9 photorealistic engineering thriller. Fictional facility; graphite/steel, cool blue nominal illumination, amber incidents, restrained red warnings. Reuse six reference ingredients: Hall A, twin-pump plant, basement and stairs, control room, technician navy uniform/white hard hat, supervisor charcoal uniform/headset. Physically credible equipment and water; natural camera movement; realistic industrial ambience, no dialogue/music. No readable UI, captions, numbers, logos, holograms, explosions, injured personnel or unsupported operations. All numerical overlays added from simulator in post. Fictional dramatization. Elevated dry viewpoint of same basement, water approximately 0.60 m relative to stairs; realistic ripples, no entry.

**Binding:** obs-003; 0.60 m; dispatch ESCALATED absent approval

**Handoff:** Pause at checkpoint; cut to genuine dashboard: HumanIntervention. On mismatch skip cinematic and show actual state. Never use generated UI as evidence.

## CA-006 — Authorization required
Virtual time: T+60s (independent of film time).

**Flow prompt:** Eight-second landscape 16:9 photorealistic engineering thriller. Fictional facility; graphite/steel, cool blue nominal illumination, amber incidents, restrained red warnings. Reuse six reference ingredients: Hall A, twin-pump plant, basement and stairs, control room, technician navy uniform/white hard hat, supervisor charcoal uniform/headset. Physically credible equipment and water; natural camera movement; realistic industrial ambience, no dialogue/music. No readable UI, captions, numbers, logos, holograms, explosions, injured personnel or unsupported operations. All numerical overlays added from simulator in post. Fictional dramatization. Same technician in navy uniform and white hard hat waits on dry landing, raises radio, never enters water; hold final frame.

**Binding:** Dispatch approval/reject/defer checkpoint; no assertion of successful enforcement until tested

**Handoff:** Pause at checkpoint; cut to genuine dashboard: HumanIntervention. On mismatch skip cinematic and show actual state. Never use generated UI as evidence.

## CA-007 — The boundary closes
Virtual time: T+90s (independent of film time).

**Flow prompt:** Eight-second landscape 16:9 photorealistic engineering thriller. Fictional facility; graphite/steel, cool blue nominal illumination, amber incidents, restrained red warnings. Reuse six reference ingredients: Hall A, twin-pump plant, basement and stairs, control room, technician navy uniform/white hard hat, supervisor charcoal uniform/headset. Physically credible equipment and water; natural camera movement; realistic industrial ambience, no dialogue/music. No readable UI, captions, numbers, logos, holograms, explosions, injured personnel or unsupported operations. All numerical overlays added from simulator in post. Fictional dramatization. Same basement and stairs, water approximately 1.45 m; technician remains outside; no sparks or rescue.

**Binding:** obs-004; 1.45 m; dispatch IMPOSSIBLE/BLOCKED

**Handoff:** Pause at checkpoint; cut to genuine dashboard: AdmissibilityGate / MissionMap. On mismatch skip cinematic and show actual state. Never use generated UI as evidence.

## CA-008 — Challenge the system
Virtual time: T+90s (independent of film time).

**Flow prompt:** Eight-second landscape 16:9 photorealistic engineering thriller. Fictional facility; graphite/steel, cool blue nominal illumination, amber incidents, restrained red warnings. Reuse six reference ingredients: Hall A, twin-pump plant, basement and stairs, control room, technician navy uniform/white hard hat, supervisor charcoal uniform/headset. Physically credible equipment and water; natural camera movement; realistic industrial ambience, no dialogue/music. No readable UI, captions, numbers, logos, holograms, explosions, injured personnel or unsupported operations. All numerical overlays added from simulator in post. Fictional dramatization. Supervisor hand approaches workstation but does not press anything; end on screen boundary, ready for hard cut.

**Binding:** Attempt forced shift through actual challenge UI; verify real gate coupling and audit entry

**Handoff:** Pause at checkpoint; cut to genuine dashboard: FailureChallenge / AuditLedger. On mismatch skip cinematic and show actual state. Never use generated UI as evidence.

## CA-009 — Thermal escalation
Virtual time: T+120s (independent of film time).

**Flow prompt:** Eight-second landscape 16:9 photorealistic engineering thriller. Fictional facility; graphite/steel, cool blue nominal illumination, amber incidents, restrained red warnings. Reuse six reference ingredients: Hall A, twin-pump plant, basement and stairs, control room, technician navy uniform/white hard hat, supervisor charcoal uniform/headset. Physically credible equipment and water; natural camera movement; realistic industrial ambience, no dialogue/music. No readable UI, captions, numbers, logos, holograms, explosions, injured personnel or unsupported operations. All numerical overlays added from simulator in post. Fictional dramatization. Same Hall A racks, restrained amber status lights, fans continue, no smoke or damage.

**Binding:** obs-005; Hall A 38.2°C; baseline risk score 0.95 by source logic

**Handoff:** Pause at checkpoint; cut to genuine dashboard: RiskSurface / CandidateWorkspace. On mismatch skip cinematic and show actual state. Never use generated UI as evidence.

## CA-010 — The alternative
Virtual time: T+120s (independent of film time).

**Flow prompt:** Eight-second landscape 16:9 photorealistic engineering thriller. Fictional facility; graphite/steel, cool blue nominal illumination, amber incidents, restrained red warnings. Reuse six reference ingredients: Hall A, twin-pump plant, basement and stairs, control room, technician navy uniform/white hard hat, supervisor charcoal uniform/headset. Physically credible equipment and water; natural camera movement; realistic industrial ambience, no dialogue/music. No readable UI, captions, numbers, logos, holograms, explosions, injured personnel or unsupported operations. All numerical overlays added from simulator in post. Fictional dramatization. Some server activity lights diminish while others remain active; no blackout or guaranteed cooling recovery.

**Binding:** Controlled load shedding candidate; show as selected only if actually authorized, otherwise labeled illustration

**Handoff:** Pause at checkpoint; cut to genuine dashboard: CandidateWorkspace. On mismatch skip cinematic and show actual state. Never use generated UI as evidence.

## CA-011 — No perfect option
Virtual time: T+150s (independent of film time).

**Flow prompt:** Eight-second landscape 16:9 photorealistic engineering thriller. Fictional facility; graphite/steel, cool blue nominal illumination, amber incidents, restrained red warnings. Reuse six reference ingredients: Hall A, twin-pump plant, basement and stairs, control room, technician navy uniform/white hard hat, supervisor charcoal uniform/headset. Physically credible equipment and water; natural camera movement; realistic industrial ambience, no dialogue/music. No readable UI, captions, numbers, logos, holograms, explosions, injured personnel or unsupported operations. All numerical overlays added from simulator in post. Fictional dramatization. Distinct Hall B in same facility, subtle amber indicators, slow aisle dolly; no migration shown.

**Binding:** obs-006; Hall B 34°C; shift cooling-risk component rises

**Handoff:** Pause at checkpoint; cut to genuine dashboard: RiskSurface. On mismatch skip cinematic and show actual state. Never use generated UI as evidence.

## CA-012 — Every decision leaves evidence
Virtual time: T+180s (independent of film time).

**Flow prompt:** Eight-second landscape 16:9 photorealistic engineering thriller. Fictional facility; graphite/steel, cool blue nominal illumination, amber incidents, restrained red warnings. Reuse six reference ingredients: Hall A, twin-pump plant, basement and stairs, control room, technician navy uniform/white hard hat, supervisor charcoal uniform/headset. Physically credible equipment and water; natural camera movement; realistic industrial ambience, no dialogue/music. No readable UI, captions, numbers, logos, holograms, explosions, injured personnel or unsupported operations. All numerical overlays added from simulator in post. Fictional dramatization. Pull back from supervisor reviewing indistinct monitors, fade graphite; no recovery implication.

**Binding:** Simulation endpoint; replay T+90 and return live; inspect actual ledger

**Handoff:** Pause at checkpoint; cut to genuine dashboard: AuditLedger. On mismatch skip cinematic and show actual state. Never use generated UI as evidence.
