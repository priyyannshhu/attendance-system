/*
 * School Attendance Management System - ESP32 RFID Scanner
 * 
 * Hardware Requirements:
 * - ESP32 Development Board
 * - MFRC522 RFID Reader
 * - 16x2 I2C LCD Display (optional)
 * - Buzzer (optional)
 * - LEDs for status indication (optional)
 * 
 * Wiring for MFRC522:
 * - SDA  -> GPIO 5
 * - SCK  -> GPIO 18
 * - MOSI -> GPIO 23
 * - MISO -> GPIO 19
 * - RST  -> GPIO 22
 * - 3.3V -> 3.3V
 * - GND  -> GND
 * 
 * Wiring for I2C LCD:
 * - SDA -> GPIO 21
 * - SCL -> GPIO 22
 * - VCC -> 5V
 * - GND -> GND
 * 
 * Buzzer: GPIO 4
 * Green LED: GPIO 2
 * Red LED: GPIO 15
 */

#include <SPI.h>
#include <MFRC522.h>
#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>

// ============== CONFIGURATION - CHANGE THESE VALUES ==============
const char* WIFI_SSID = "YOUR_WIFI_SSID";
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";
const char* API_BASE_URL = "https://your-app-url.vercel.app/api";
const char* DEVICE_API_KEY = "YOUR_DEVICE_API_KEY";  // Generated from dashboard
const char* SCHOOL_ID = "YOUR_SCHOOL_ID";            // Your school's UUID
// =================================================================

// Pin definitions
#define SS_PIN 5
#define RST_PIN 22
#define BUZZER_PIN 4
#define GREEN_LED_PIN 2
#define RED_LED_PIN 15

// Initialize components
MFRC522 rfid(SS_PIN, RST_PIN);
LiquidCrystal_I2C lcd(0x27, 16, 2);  // I2C address 0x27, 16 columns, 2 rows

// State variables
bool wifiConnected = false;
unsigned long lastScanTime = 0;
const unsigned long SCAN_COOLDOWN = 2000;  // 2 seconds between scans

void setup() {
  Serial.begin(115200);
  
  // Initialize pins
  pinMode(BUZZER_PIN, OUTPUT);
  pinMode(GREEN_LED_PIN, OUTPUT);
  pinMode(RED_LED_PIN, OUTPUT);
  
  // Initialize SPI and RFID
  SPI.begin();
  rfid.PCD_Init();
  
  // Initialize LCD
  Wire.begin();
  lcd.init();
  lcd.backlight();
  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print("Attendance Sys");
  lcd.setCursor(0, 1);
  lcd.print("Initializing...");
  
  // Connect to WiFi
  connectWiFi();
  
  // Show ready status
  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print("Ready to Scan");
  lcd.setCursor(0, 1);
  lcd.print("Tap RFID Card");
  
  Serial.println("RFID Reader initialized. Ready to scan cards.");
}

void loop() {
  // Check WiFi connection
  if (WiFi.status() != WL_CONNECTED) {
    wifiConnected = false;
    connectWiFi();
  }
  
  // Check for new card
  if (!rfid.PICC_IsNewCardPresent()) {
    return;
  }
  
  // Read card serial
  if (!rfid.PICC_ReadCardSerial()) {
    return;
  }
  
  // Check cooldown
  if (millis() - lastScanTime < SCAN_COOLDOWN) {
    return;
  }
  lastScanTime = millis();
  
  // Get card UID
  String cardUID = getCardUID();
  Serial.println("Card scanned: " + cardUID);
  
  // Show scanning status
  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print("Scanning...");
  lcd.setCursor(0, 1);
  lcd.print(cardUID);
  
  // Send to server
  sendAttendance(cardUID);
  
  // Halt card
  rfid.PICC_HaltA();
  rfid.PCD_StopCrypto1();
}

void connectWiFi() {
  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print("Connecting WiFi");
  
  Serial.println("Connecting to WiFi...");
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(500);
    Serial.print(".");
    lcd.setCursor(attempts % 16, 1);
    lcd.print(".");
    attempts++;
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    wifiConnected = true;
    Serial.println("\nWiFi connected!");
    Serial.println("IP: " + WiFi.localIP().toString());
    
    lcd.clear();
    lcd.setCursor(0, 0);
    lcd.print("WiFi Connected!");
    lcd.setCursor(0, 1);
    lcd.print(WiFi.localIP().toString());
    
    indicateSuccess();
    delay(2000);
  } else {
    Serial.println("\nWiFi connection failed!");
    lcd.clear();
    lcd.setCursor(0, 0);
    lcd.print("WiFi Failed!");
    lcd.setCursor(0, 1);
    lcd.print("Check Settings");
    
    indicateError();
    delay(2000);
  }
}

String getCardUID() {
  String uid = "";
  for (byte i = 0; i < rfid.uid.size; i++) {
    if (rfid.uid.uidByte[i] < 0x10) {
      uid += "0";
    }
    uid += String(rfid.uid.uidByte[i], HEX);
  }
  uid.toUpperCase();
  return uid;
}

void sendAttendance(String cardUID) {
  if (!wifiConnected) {
    lcd.clear();
    lcd.setCursor(0, 0);
    lcd.print("No WiFi!");
    indicateError();
    delay(2000);
    return;
  }
  
  HTTPClient http;
  String url = String(API_BASE_URL) + "/attendance/scan";
  
  http.begin(url);
  http.addHeader("Content-Type", "application/json");
  http.addHeader("X-Device-API-Key", DEVICE_API_KEY);
  
  // Create JSON payload
  StaticJsonDocument<200> doc;
  doc["card_uid"] = cardUID;
  doc["school_id"] = SCHOOL_ID;
  doc["timestamp"] = getISOTimestamp();
  
  String payload;
  serializeJson(doc, payload);
  
  Serial.println("Sending: " + payload);
  
  int httpCode = http.POST(payload);
  
  if (httpCode > 0) {
    String response = http.getString();
    Serial.println("Response: " + response);
    
    // Parse response
    StaticJsonDocument<512> responseDoc;
    DeserializationError error = deserializeJson(responseDoc, response);
    
    if (!error) {
      bool success = responseDoc["success"];
      const char* message = responseDoc["message"];
      const char* studentName = responseDoc["student_name"] | "Unknown";
      const char* status = responseDoc["status"] | "unknown";
      
      lcd.clear();
      
      if (success) {
        // Show student name (truncate if too long)
        String name = String(studentName);
        if (name.length() > 16) {
          name = name.substring(0, 16);
        }
        lcd.setCursor(0, 0);
        lcd.print(name);
        
        // Show status
        lcd.setCursor(0, 1);
        if (strcmp(status, "check_in") == 0) {
          lcd.print("Checked In!");
        } else if (strcmp(status, "check_out") == 0) {
          lcd.print("Checked Out!");
        } else if (strcmp(status, "already_marked") == 0) {
          lcd.print("Already Marked");
        } else {
          lcd.print(status);
        }
        
        indicateSuccess();
      } else {
        lcd.setCursor(0, 0);
        lcd.print("Error!");
        lcd.setCursor(0, 1);
        
        // Show error message (truncate if too long)
        String msg = String(message);
        if (msg.length() > 16) {
          msg = msg.substring(0, 16);
        }
        lcd.print(msg);
        
        indicateError();
      }
    } else {
      lcd.clear();
      lcd.setCursor(0, 0);
      lcd.print("Parse Error!");
      indicateError();
    }
  } else {
    lcd.clear();
    lcd.setCursor(0, 0);
    lcd.print("Network Error!");
    lcd.setCursor(0, 1);
    lcd.print("Code: " + String(httpCode));
    indicateError();
    Serial.println("HTTP Error: " + String(httpCode));
  }
  
  http.end();
  
  // Wait before next scan
  delay(2000);
  
  // Reset display
  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print("Ready to Scan");
  lcd.setCursor(0, 1);
  lcd.print("Tap RFID Card");
}

void indicateSuccess() {
  digitalWrite(GREEN_LED_PIN, HIGH);
  digitalWrite(RED_LED_PIN, LOW);
  
  // Short beep
  tone(BUZZER_PIN, 2000, 100);
  delay(100);
  noTone(BUZZER_PIN);
  
  delay(500);
  digitalWrite(GREEN_LED_PIN, LOW);
}

void indicateError() {
  digitalWrite(GREEN_LED_PIN, LOW);
  digitalWrite(RED_LED_PIN, HIGH);
  
  // Two short beeps
  tone(BUZZER_PIN, 500, 200);
  delay(250);
  tone(BUZZER_PIN, 500, 200);
  delay(250);
  noTone(BUZZER_PIN);
  
  delay(500);
  digitalWrite(RED_LED_PIN, LOW);
}

String getISOTimestamp() {
  // Get current time
  // Note: For accurate timestamps, configure NTP
  // This is a simplified version that relies on server timestamp
  return "";
}

// Optional: NTP time synchronization
void setupNTP() {
  configTime(0, 0, "pool.ntp.org", "time.nist.gov");
}

String getFormattedTime() {
  struct tm timeinfo;
  if (!getLocalTime(&timeinfo)) {
    return "";
  }
  
  char buffer[25];
  strftime(buffer, sizeof(buffer), "%Y-%m-%dT%H:%M:%SZ", &timeinfo);
  return String(buffer);
}
