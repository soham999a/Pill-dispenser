/**
 * Smart Pill Dispenser - ESP32 Firmware (Core Logic)
 * 
 * Hardware: ESP32 + Stepper/Servo Motor + IR Sensor
 * Library Requirements: WiFi.h, Firebase_ESP_Client.h
 */

#include <WiFi.h>
#include <Firebase_ESP_Client.h>

// WiFi & Firebase Credentials
#define WIFI_SSID "YOUR_WIFI_SSID"
#define WIFI_PASSWORD "YOUR_WIFI_PASSWORD"
#define API_KEY "YOUR_FIREBASE_API_KEY"
#define DATABASE_URL "YOUR_FIREBASE_PROJECT_ID.firebaseio.com" // If using RTDB
#define USER_EMAIL "device_user@example.com"
#define USER_PASSWORD "device_password"

// Hardware Pins
#define MOTOR_PIN_1 26
#define MOTOR_PIN_2 27
#define IR_SENSOR_PIN 14
#define STATUS_LED 2

// Configuration
const char* deviceId = "ESP32_01";
String lastExecutedCommandId = "";
unsigned long heartbeatInterval = 60000; // 60 seconds
unsigned long lastHeartbeatTime = 0;

// Firebase objects
FirebaseData fbdo;
FirebaseAuth auth;
FirebaseConfig config;

void setup() {
  Serial.begin(115200);
  pinMode(STATUS_LED, OUTPUT);
  pinMode(IR_SENSOR_PIN, INPUT);

  setupWiFi();
  setupFirebase();
}

void loop() {
  // 1. Maintain Connection
  if (Firebase.ready()) {
    
    // 2. Hearbeat Update
    if (millis() - lastHeartbeatTime > heartbeatInterval) {
      updateHeartbeat();
      lastHeartbeatTime = millis();
    }

    // 3. Listen for Commands
    checkForCommands();
  }
}

void setupWiFi() {
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("Connecting to WiFi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nConnected!");
}

void setupFirebase() {
  config.api_key = API_KEY;
  auth.user.email = USER_EMAIL;
  auth.user.password = USER_PASSWORD;
  Firebase.begin(&config, &auth);
  Firebase.reconnectWiFi(true);
}

void updateHeartbeat() {
  String path = "/devices/" + String(deviceId);
  FirebaseJson content;
  content.set("heartbeat/lastPing/.sv", "timestamp"); // Firebase Server Value
  content.set("status", "online");
  content.set("battery", 85); // Placeholder
  
  if (Firebase.Firestore.patchDocument(&fbdo, "pill-d8e30", "", path.c_str(), content.raw(), "heartbeat,status,battery")) {
    Serial.println("Heartbeat updated");
  } else {
    Serial.println(fbdo.errorReason());
  }
}

void checkForCommands() {
  String path = "devices/" + String(deviceId);
  if (Firebase.Firestore.getDocument(&fbdo, "pill-d8e30", "", path.c_str())) {
    FirebaseJson &json = fbdo.to<FirebaseJson>();
    FirebaseJsonData data;
    
    // Check currentCommand object
    if (json.get(data, "fields/currentCommand/mapValue/fields")) {
      String status;
      String cmdId;
      int slot;
      
      json.get(data, "fields/currentCommand/mapValue/fields/status/stringValue");
      status = data.stringValue;
      json.get(data, "fields/currentCommand/mapValue/fields/commandId/stringValue");
      cmdId = data.stringValue;
      json.get(data, "fields/currentCommand/mapValue/fields/slot/integerValue");
      slot = data.intValue;

      if (status == "PENDING" && cmdId != lastExecutedCommandId) {
        processDispense(slot, cmdId);
      }
    }
  }
}

void processDispense(int slot, String cmdId) {
  Serial.printf("Processing Dispense for Slot %d (ID: %s)\n", slot, cmdId.c_str());
  
  // 1. Update Status to ACTIVE
  updateCommandStatus("ACTIVE", cmdId);

  // 2. Hardware Trigger (Motor)
  digitalWrite(STATUS_LED, HIGH);
  // [Insert Stepper Motor Logic Here]
  delay(2000); // Wait for rotation

  // 3. IR Sensor Validation
  bool success = digitalRead(IR_SENSOR_PIN); // HIGH if pill detected
  
  // 4. Report Result
  if (success) {
    updateCommandStatus("COMPLETED", cmdId);
    createLog(slot, "SUCCESS");
  } else {
    updateCommandStatus("FAILED", cmdId);
    createLog(slot, "FAILED_NO_PILL_DETECTED");
  }

  lastExecutedCommandId = cmdId;
  digitalWrite(STATUS_LED, LOW);
  
  // 5. Cooldown
  delay(30000); 
}

void updateCommandStatus(String newStatus, String cmdId) {
  String path = "devices/" + String(deviceId);
  FirebaseJson content;
  content.set("currentCommand/status", newStatus);
  
  Firebase.Firestore.patchDocument(&fbdo, "pill-d8e30", "", path.c_str(), content.raw(), "currentCommand.status");
}

void createLog(int slot, String result) {
  FirebaseJson content;
  content.set("fields/deviceId/stringValue", deviceId);
  content.set("fields/slot/integerValue", slot);
  content.set("fields/status/stringValue", result);
  content.set("fields/timestamp/timestampValue/.sv", "timestamp");

  if (Firebase.Firestore.createDocument(&fbdo, "pill-d8e30", "", "dispenseLogs", content.raw())) {
    Serial.println("Dispense log created");
  }
}
