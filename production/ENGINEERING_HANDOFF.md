# RF-CIN engineering handoff
Status: proposed implementation; not validated. No main branch changes intended.
## P0 integrity blockers
- Reconcile operator script T+30 admissible claim with engine immediate pump failure lockout.
- Verify actual preferred selection at T+90; do not hardcode shutdown. Ranking may include ESCALATED candidates; enforce authorization separation.
- Replace or accurately label simple rf_dig_ demonstration hash; never claim SHA or immutable production ledger.
- Fix temperature trigger field mismatch (generic fields vs server.tempHallA/B).
- Verify explicit reject/defer semantics and authority scoping; hard physical lockouts must survive overrides.
- Challenge UI must invoke applicable engine gate, not merely display canned rejection.
- Simulated SUCCESS after 20 virtual seconds is not real execution or thermal recovery. Scripted observations continue; do not invent closed-loop effects.
- Check replay immutability, evidence aliasing, playback time scaling and audit chain integrity; no production security claims.
## Proposed work
RF-CIN-001 prompts and storyboard; 002 reference assets; 003 clips; 004 state-driven synchronizer; 005 interactive branches; 006 discrepancies; 007 runtime validation; 008 integration; 009 investor cut; 010 independent review.
Use one authoritative simulation state; media never grants authorization. Pause virtual clock at checkpoints; user actions go to engine; conditional clips check actual outcomes. On mismatch, missing media, or replay uncertainty, skip clip and show dashboard. Add captions, mute, skip and keyboard controls. Generated assets labeled fictional; real dashboard captures labeled simulation.
## Acceptance
- [ ] npm install, build, test; retain logs and commit SHA.
- [ ] Test every observation and candidate transition, approval/reject/defer, hard lockout and challenge paths.
- [ ] Validate replay and audit integrity labeling.
- [ ] Verify 12 clip bindings against actual runtime state and mismatch fallback.
- [ ] Review clip continuity, labels, accessibility and asset licensing.
- [ ] Independent acceptance; no claims of real infrastructure control.
Proposed responsibilities: Asterion oversight, Weyland Flow production, AG2 integration, Jian traceability, Poe acceptance documentation. No actor dispatch is implied.
