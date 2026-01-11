# ESP32 ↔ Firestore Communication Architecture

This document outlines the command-based communication system between the Web Dashboard and the ESP32 hardware for the Smart Pill Dispenser project.

## 1. High-Level Concept
The system uses **Firebase Firestore** as the "Single Source of Truth." Instead of the Web Dashboard talking directly to the ESP32, both talk to Firestore.

- **Web Dashboard**: Writes a "Command" to a Firestore document.
- **ESP32**: Listens for changes to that document, executes the command, and reports back.

## 2. Document Structures

### `devices/{deviceId}`
This is the primary document the ESP32 monitors.
```json
{
  "ownerId": "unique_user_id",
  "status": "online",
  "lastSeen": "TIMESTAMP",
  "battery": 85,
  "slots": {
    "slot1": { "medicine": "Aspirin", "count": 14 },
    "slot2": { "medicine": "Vitamin D", "count": 28 }
  },
  "currentCommand": {
    "commandId": "uuid-or-timestamp",
    "action": "DISPENSE",
    "slot": 1,
    "timestamp": "ISO_DATE",
    "status": "PENDING"
  },
  "heartbeat": {
    "lastPing": "TIMESTAMP",
    "ip": "optional"
  }
}
```

### `dispenseLogs/{logId}`
Created by the ESP32 after every action.
```json
{
  "deviceId": "ESP32_001",
  "slot": 1,
  "status": "SUCCESS",
  "triggeredBy": "WEB",
  "timestamp": "TIMESTAMP"
}
```

## 3. Communication Sequence flow

1. **Trigger**: User clicks "Dispense Now" on the Web Dashboard.
2. **Command Write**: Dashboard updates `devices/{deviceId}` field `currentCommand` with:
   - `commandId: "UNIQUE_ID"`
   - `action: "DISPENSE"`
   - `slot: 1`
   - `status: "PENDING"`
3. **Detection**: ESP32 is running a listener (or polling) on its specific device document. It sees `currentCommand.status == "PENDING"`.
   - **Validation**: ESP32 checks `currentCommand.commandId`. If it matches the `lastExecutedCommandId` in memory, it ignores the command to prevent double-dispensing.
4. **Execution**: 
   - ESP32 moves the internal stepper motor/servo for **Slot 1**.
   - ESP32 checks its IR sensor to verify if the pill actually dropped.
5. **Reporting**: 
   - ESP32 creates a new document in `dispenseLogs` with the result.
   - ESP32 updates its `lastPing` heartbeat and `status` in `devices/{deviceId}`.
   - ESP32 stores `currentCommand.commandId` as its `lastExecutedCommandId`.
6. **Clearing**: ESP32 sets `currentCommand.status` to `"COMPLETED"` or `"FAILED"` (or deletes the object) to prevent double-dispensing.
7. **UI Update**: The Web Dashboard (using `onSnapshot`) automatically sees the command status change and the new log entry, updating the UI in real-time.

## 4. Security & Safety
- **No Private Keys on ESP32**: The ESP32 should use either a restricted service account or a specific IoT API key.
- **Command Expiry**: Commands older than 5 minutes should be ignored by the ESP32 to prevent accidental dispensing after a reconnection.
- **Hardware-Level Limits**: ESP32 should have a "cool-down" period (e.g., 30 seconds) where it ignores any new dispense commands to ensure motor safety.

## 5. Offline Behavior
- If the ESP32 loses WiFi, it continues to monitor internal hardware buttons (if any).
- Once reconnected, it syncs its current battery level and missed logs to Firestore.
