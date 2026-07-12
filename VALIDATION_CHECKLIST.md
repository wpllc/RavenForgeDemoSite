# RavenForge Demo Validation Checklist

Verify the following items to declare the demo site production-ready.

## 1. Setup & Environment
- [ ] Dependencies install cleanly via `npm install`.
- [ ] TypeScript compiles without errors using `npm run build`.
- [ ] Local development server runs on `npm run dev`.
- [ ] Local state-transition tests pass successfully using `npm run test`.

## 2. Default Scenario: Operation Cold Aisle
- [ ] Timeline ticker successfully updates virtual time.
- [ ] Ingestion feed updates raw telemetry and displays normalized events.
- [ ] T=30s pump failure increases Risk Surface metrics.
- [ ] T=90s water flood level spikes to 1.45m.
- [ ] Admissibility gate blocks Workload Shift (Forbidden) and Technician Dispatch (Impossible).
- [ ] System automatically shifts preferred plan to Controlled Load Shedding.

## 3. Human Control & Safety Gate Lockout
- [ ] Initiating Break-Glass override requires reason, authority level, and acknowledges.
- [ ] Attempting override on physical impossible constraints (e.g. 1.45m flood passability) triggers critical lockout warning.
- [ ] Challenging the system via "Force Invalid Action" displays the safety rule violation modal.
- [ ] All overrides and violations are registered with SHA integrity hashes in the Ledger.

## 4. Replay & Multi-Audience Views
- [ ] Clicking audit logs pauses the live run and seeks to that historical timestamp.
- [ ] Timeline scrubbing updates maps, telemetry, risk points, and gate check lists.
- [ ] Audience toggles update detail parameters without resetting simulation state variables.
