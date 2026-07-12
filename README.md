# RavenForge Systems Interactive Demo Website

This repository contains the interactive demonstration dashboard for RavenForge Systems, the continuous safety governance and temporal decision-control layer for autonomous systems.

## Getting Started

To launch the demonstration dashboard locally, perform the following steps:

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Launch Development Server**
   ```bash
   npm run dev
   ```

3. **Open Browser**
   Navigate to the local URL displayed in your terminal (typically `http://localhost:5173`).

4. **Run State-Transition Tests**
   ```bash
   npm run test
   ```

## Demonstration Scenarios

* **Operation Cold Aisle (Primary)**: A mission-critical data center experiences a cooling loop pump failure and water leakage. The governance layer automatically re-scores candidate paths, blocks workload shifts to compromised halls, requires supervisor approval for staff dispatches in rising water, and executes controlled shutdown sequences.
* **Operation Midnight Shield (Secondary)**: An autonomous resupply and combat evacuation drone fleet operates under hostile missile radar envelopes. Bypasses threat zones and leverages ground routes coupled with authorized EW decoy deployments.

## Key Features

1. **Simulation Control Header**: Scrubber and playback timeline.
2. **Event Normalizer Feed**: Decoupling observations into events.
3. **Temporal Awareness Clock**: Evidence age and drift decay.
4. **Risk Surface Plot**: SVG Consequence/Impact maps.
5. **Admissibility Gate Check**: PASS/FAIL policy constraints.
6. **Break-Glass Emergency Override**: IRREVOCABLE override capability with authority filters.
7. **Immutable Audit ledger**: SHA hash chain transition blocks.
