# RavenForge Demo Operator Script

This script outlines how to present the 3-minute interactive simulation experience to customers, partners, and investors.

---

## Part 1: Setting the Stage (0:00 - 0:30)

1. **Select Scenario**: Choose **Operation Cold Aisle** in the top navigation.
2. **Context**: Explain the mission objective: *Protect the facilities, keep servers cool, and maintain SLAs while avoiding hazardous technician dispatches.*
3. **Initial Plan**: Point out **Shift Workloads to Hall B (Alpha)** is selected as preferred. Click **Play** at 1x speed.

---

## Part 2: The Revalidation Trigger (0:30 - 1:00)

1. **Observe T=30s**: A cooling pump failure event is received. Water flow drops to 80 GPM.
2. **System Behavior**: Point out the orange scanline indicating revalidation. Telemetry updates in real-time.
3. **Risk Update**: Show the coordinate grid shifting—Alpha's risk increases, but it remains admissible.

---

## Part 3: The Boundary Lockout (1:00 - 2:00)

1. **Observe T=90s**: The basement flood level spikes to 1.45m.
2. **Admissibility Block**: The gate transitions to **BLOCKED**. Explain that **Workload Shift is Forbidden** due to pump failure, and **Technician Dispatch is Impossible** because water level (1.45m) exceeds wading boundaries (1.2m).
3. **Dynamic Re-routing**: Show that **Controlled Load Shedding (Gamma)** automatically becomes the new Preferred path without requiring human rewriting.

---

## Part 4: The Failure-First Challenge (2:00 - 2:30)

1. **Attempt Challenge**: Click **Challenge A: Force Workload Shift** in the challenge workspace.
2. **Lockout Alert**: A red warning modal appears: *RavenForge blocks the command, explaining the violated constraint and physical hazard.*
3. **Replay Audit**: Scroll to the Audit Ledger. Click the row for **T=90s**. Point out how the entire dashboard seeks back to that historical state, showing what the system knew, before returning to live.
