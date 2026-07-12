# RavenForge Architecture Specifications

This document outlines the technical design of the model-agnostic safety governance layer.

```
       [ Heterogeneous Inputs ]
 (Sensors, APIs, Docs, LLM Agents)
                  |
                  v
       [ Normalization Engine ]
                  |
                  v
       [ Temporal Drift Check ]
                  |
                  v
      [ Risk Surface Coordinates ]
                  |
                  v
       [ Admissibility Gates ] <------- [ Security & Operating Policies ]
                  |
                  v
     [ Action Actuation / Output ]
```

## Architectural Processing Layers

1. **Heterogeneous Input Normalizer**
   Converts unsorted data inputs (flooding telemetry, wind speeds, threat alerts, text directives) into normalized events with unified properties (confidence levels, ingestion times).

2. **Temporal State Machine**
   Evaluates telemetry age. If a sensor data point becomes older than its policy-defined maximum threshold, its confidence decays, triggering re-scoring cycles.

3. **Active Risk Coordinate Mapping**
   Evaluates each candidate action across three dimensions: Impact, Probabilities, and Uncertainty boundaries.

4. **Admissibility Gating**
   Acts as a downstream barrier before code commands hit actuators. It processes hard boundary checks. If a plan violates physical constraints or critical policies, it blocks the command and raises alert escalations.

5. **Chained Decision Ledger**
   Appends every telemetry transition, decision scoring change, human intervention, and command lockout block to an in-memory ledger. Chained hashes (`calculateDemoHash`) are generated using the prior log signature and current timestamp variables to simulate cryptographic proof blocks.
