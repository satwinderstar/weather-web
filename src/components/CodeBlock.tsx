import { useState } from "react";

const CODE = `// ╔══════════════════════════════════════════════════════════╗
// ║   ESP8266 Smart Watch Clock — NTP + Weather + OLED      ║
// ║   Hardware: ESP8266 + SSD1306 OLED 128x64               ║
// ║   Libraries: Adafruit_GFX, SSD1306, NTPClient, ESP8266  ║
// ╚══════════════════════════════════════════════════════════╝

#include <ESP8266WiFi.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <time.h>
#include <NTPClient.h>
#include <WiFiUDP.h>
#include <ESP8266HTTPClient.h>
#include <ArduinoJson.h>

// ─── OLED Configuration ──────────────────────────────────────
#define SCREEN_WIDTH  128
#define SCREEN_HEIGHT  64
#define OLED_RESET     -1   // Reset pin (or -1 if sharing Arduino reset)
#define OLED_ADDRESS 0x3C

Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT,
                          &Wire, OLED_RESET);

// ─── WiFi Credentials ────────────────────────────────────────
const char* WIFI_SSID     = "YOUR_WIFI_SSID";
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";

// ─── NTP Configuration ────────────────────────────────────────
WiFiUDP   ntpUDP;
NTPClient timeClient(ntpUDP, "pool.ntp.org", 19800, 60000);
//  ↑ 19800 = UTC+5:30 (India). Change as needed!

// ─── OpenWeatherMap API ───────────────────────────────────────
const char* WEATHER_API_KEY = "YOUR_OPENWEATHER_API_KEY";
const char* CITY_NAME       = "London";
const char* COUNTRY_CODE    = "GB";

// ─── Globals ─────────────────────────────────────────────────
String weatherDesc  = "Loading...";
float  tempC        = 0.0;
int    humidity     = 0;
float  feelsLike    = 0.0;
float  windSpeed    = 0.0;
String weatherIcon  = "";

unsigned long lastWeatherUpdate = 0;
const unsigned long WEATHER_INTERVAL = 600000; // 10 minutes

int   currentScreen = 0;  // 0=Clock, 1=Weather, 2=Stats
unsigned long lastScreenSwitch = 0;
const unsigned long SCREEN_INTERVAL = 5000; // 5 sec auto-rotate

// ─── Boot Splash ─────────────────────────────────────────────
void showBootSplash() {
  display.clearDisplay();
  display.setTextColor(WHITE);

  // Draw border
  display.drawRect(0, 0, 128, 64, WHITE);
  display.drawRect(2, 2, 124, 60, WHITE);

  display.setTextSize(2);
  display.setCursor(14, 10);
  display.println("ESP8266");

  display.setTextSize(1);
  display.setCursor(18, 30);
  display.println("Smart Watch Clock");

  display.setCursor(8, 45);
  display.println("NTP + Weather + OLED");

  display.display();
  delay(2500);
}

// ─── Connect to WiFi ─────────────────────────────────────────
void connectWiFi() {
  display.clearDisplay();
  display.setTextSize(1);
  display.setTextColor(WHITE);
  display.setCursor(0, 0);
  display.println("Connecting WiFi...");
  display.print("SSID: ");
  display.println(WIFI_SSID);
  display.display();

  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  int dots = 0;
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    display.print(".");
    display.display();
    dots++;
    if (dots > 20) ESP.restart(); // Restart after 10s
  }

  display.clearDisplay();
  display.setCursor(0, 0);
  display.println("WiFi Connected!");
  display.print("IP: ");
  display.println(WiFi.localIP());
  display.print("RSSI: ");
  display.print(WiFi.RSSI());
  display.println(" dBm");
  display.display();
  delay(2000);
}

// ─── Fetch Weather from OpenWeatherMap ───────────────────────
void fetchWeather() {
  if (WiFi.status() != WL_CONNECTED) return;

  HTTPClient http;
  WiFiClient client;

  String url = "http://api.openweathermap.org/data/2.5/weather?q=";
  url += CITY_NAME;
  url += ",";
  url += COUNTRY_CODE;
  url += "&appid=";
  url += WEATHER_API_KEY;
  url += "&units=metric";

  http.begin(client, url);
  int httpCode = http.GET();

  if (httpCode == HTTP_CODE_OK) {
    String payload = http.getString();
    DynamicJsonDocument doc(1024);
    deserializeJson(doc, payload);

    tempC       = doc["main"]["temp"].as<float>();
    feelsLike   = doc["main"]["feels_like"].as<float>();
    humidity    = doc["main"]["humidity"].as<int>();
    windSpeed   = doc["wind"]["speed"].as<float>();
    weatherDesc = doc["weather"][0]["description"].as<String>();
    weatherIcon = doc["weather"][0]["icon"].as<String>();

    // Capitalize first letter
    weatherDesc[0] = toupper(weatherDesc[0]);
  }
  http.end();
}

// ─── Draw Clock Screen ───────────────────────────────────────
void drawClock() {
  display.clearDisplay();

  // Get time
  time_t epochTime = timeClient.getEpochTime();
  struct tm* timeInfo = localtime(&epochTime);

  int hour   = timeInfo->tm_hour;
  int minute = timeInfo->tm_min;
  int second = timeInfo->tm_sec;

  bool isPM  = hour >= 12;
  int  h12   = hour % 12;
  if (h12 == 0) h12 = 12;

  const char* days[]   = {"SUN","MON","TUE","WED","THU","FRI","SAT"};
  const char* months[] = {"JAN","FEB","MAR","APR","MAY","JUN",
                           "JUL","AUG","SEP","OCT","NOV","DEC"};

  // ── Date bar (top) ──
  display.setTextSize(1);
  display.setTextColor(WHITE);
  display.setCursor(0, 0);
  display.print(days[timeInfo->tm_wday]);
  display.print(" ");
  if (timeInfo->tm_mday < 10) display.print("0");
  display.print(timeInfo->tm_mday);
  display.print(" ");
  display.print(months[timeInfo->tm_mon]);
  display.print(" ");
  display.print(1900 + timeInfo->tm_year);

  // WiFi indicator
  display.setCursor(110, 0);
  display.print(WiFi.RSSI() > -70 ? "W+" : "W-");

  // ── Divider ──
  display.drawLine(0, 9, 128, 9, WHITE);

  // ── BIG Time (HH:MM) ──
  display.setTextSize(3);
  char timeBuf[6];
  sprintf(timeBuf, "%02d", h12);
  display.setCursor(2, 14);
  display.print(timeBuf);

  // Blinking colon
  if (second % 2 == 0) {
    display.print(":");
  } else {
    display.print(" ");
  }

  sprintf(timeBuf, "%02d", minute);
  display.print(timeBuf);

  // AM/PM + seconds (right side)
  display.setTextSize(1);
  display.setCursor(106, 14);
  display.println(isPM ? "PM" : "AM");
  display.setCursor(106, 26);
  if (second < 10) display.print("0");
  display.print(second);
  display.print("s");

  // ── Seconds progress bar ──
  display.drawRect(0, 39, 128, 5, WHITE);
  int barW = map(second, 0, 59, 1, 126);
  display.fillRect(1, 40, barW, 3, WHITE);

  // ── Bottom: mini weather ──
  display.drawLine(0, 46, 128, 46, WHITE);
  display.setTextSize(1);
  display.setCursor(0, 49);
  display.print(CITY_NAME);
  display.print(": ");
  display.print((int)tempC);
  display.print("C  Hum:");
  display.print(humidity);
  display.print("%");

  display.display();
}

// ─── Draw Weather Screen ─────────────────────────────────────
void drawWeather() {
  display.clearDisplay();

  // Header
  display.setTextSize(1);
  display.setTextColor(WHITE);
  display.setCursor(0, 0);
  display.print(">> WEATHER: ");
  display.print(CITY_NAME);
  display.drawLine(0, 9, 128, 9, WHITE);

  // Temperature BIG
  display.setTextSize(3);
  display.setCursor(0, 13);
  display.print((int)tempC);
  display.print("C");

  // Condition
  display.setTextSize(1);
  display.setCursor(70, 13);
  display.println(weatherDesc.substring(0, 10));

  // Details
  display.setCursor(70, 24);
  display.print("Feels:");
  display.print((int)feelsLike);
  display.print("C");

  // Divider
  display.drawLine(0, 38, 128, 38, WHITE);

  // Stats row
  display.setCursor(0, 41);
  display.print("Hum:");
  display.print(humidity);
  display.print("%");

  display.setCursor(50, 41);
  display.print("Wind:");
  display.print((int)windSpeed);
  display.print("m/s");

  // UV Index placeholder
  display.setCursor(0, 52);
  display.print("UV Index: 4  Vis: Good");

  display.display();
}

// ─── Draw Stats Screen ───────────────────────────────────────
void drawStats() {
  display.clearDisplay();
  display.setTextSize(1);
  display.setTextColor(WHITE);

  display.setCursor(0, 0);
  display.println("== ESP8266 STATUS ==");
  display.drawLine(0, 9, 128, 9, WHITE);

  display.setCursor(0, 12);
  display.print("IP: ");
  display.println(WiFi.localIP());

  display.print("Signal: ");
  display.print(WiFi.RSSI());
  display.println(" dBm");

  display.print("NTP: pool.ntp.org");
  display.println();

  display.print("Heap: ");
  display.print(ESP.getFreeHeap());
  display.println(" B");

  display.print("Uptime: ");
  display.print(millis() / 1000);
  display.println(" s");

  display.print("NTP Sync: ");
  display.println(timeClient.isTimeSet() ? "OK" : "WAIT");

  display.display();
}

// ─── SETUP ───────────────────────────────────────────────────
void setup() {
  Serial.begin(115200);
  Wire.begin(4, 5); // SDA=D2 (GPIO4), SCL=D1 (GPIO5)

  // Initialize OLED
  if (!display.begin(SSD1306_SWITCHCAPVCC, OLED_ADDRESS)) {
    Serial.println("SSD1306 OLED not found!");
    for (;;); // Halt
  }

  display.clearDisplay();
  display.dim(false); // Full brightness

  showBootSplash();
  connectWiFi();

  // Start NTP
  timeClient.begin();
  timeClient.update();

  // First weather fetch
  fetchWeather();
}

// ─── LOOP ────────────────────────────────────────────────────
void loop() {
  // Update NTP
  timeClient.update();

  // Auto-rotate screens every 5 seconds
  if (millis() - lastScreenSwitch > SCREEN_INTERVAL) {
    currentScreen = (currentScreen + 1) % 3;
    lastScreenSwitch = millis();
  }

  // Refresh weather every 10 minutes
  if (millis() - lastWeatherUpdate > WEATHER_INTERVAL) {
    fetchWeather();
    lastWeatherUpdate = millis();
  }

  // Draw active screen
  switch (currentScreen) {
    case 0: drawClock();   break;
    case 1: drawWeather(); break;
    case 2: drawStats();   break;
  }

  delay(500); // 2 FPS is enough for a clock
}
`;

// Simple tokenizer for C++ syntax highlighting
function highlight(code: string): React.ReactNode[] {
  const lines = code.split("\n");
  return lines.map((line, i) => {
    // Comment lines
    if (line.trim().startsWith("//") || line.trim().startsWith("*")) {
      return (
        <div key={i}>
          <span className="text-gray-500 italic">{line}</span>
          {"\n"}
        </div>
      );
    }

    // Tokenize
    const tokens = line.split(
      /(#\w+|"[^"]*"|'[^']*'|\b(void|int|float|bool|char|const|String|unsigned|long|struct|if|else|while|for|return|break|switch|case|true|false|nullptr|new|delete|include|define|ifdef|endif|else)\b|\b\d+(\.\d+)?\b|[{}();,])/
    );

    return (
      <div key={i}>
        {tokens.map((tok, j) => {
          if (!tok) return null;
          if (tok.startsWith("#")) return <span key={j} className="text-pink-400">{tok}</span>;
          if (tok.startsWith('"') || tok.startsWith("'")) return <span key={j} className="text-amber-300">{tok}</span>;
          if (/^\b(void|int|float|bool|char|const|String|unsigned|long|struct|if|else|while|for|return|break|switch|case|true|false|nullptr|new|delete)\b$/.test(tok))
            return <span key={j} className="text-cyan-400 font-bold">{tok}</span>;
          if (/^\b(include|define|ifdef|endif)\b$/.test(tok))
            return <span key={j} className="text-pink-400">{tok}</span>;
          if (/^\d+(\.\d+)?$/.test(tok)) return <span key={j} className="text-green-400">{tok}</span>;
          if (/^[{}]$/.test(tok)) return <span key={j} className="text-yellow-300 font-bold">{tok}</span>;
          return <span key={j} className="text-gray-200">{tok}</span>;
        })}
        {"\n"}
      </div>
    );
  });
}

export default function CodeBlock() {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(CODE);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full rounded-2xl overflow-hidden shadow-2xl" style={{ border: "1px solid rgba(0,255,200,0.15)" }}>
      {/* Title bar */}
      <div
        className="flex items-center justify-between px-4 py-2"
        style={{ background: "#0d1117", borderBottom: "1px solid rgba(0,255,200,0.1)" }}
      >
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <div className="w-3 h-3 rounded-full bg-yellow-500" />
            <div className="w-3 h-3 rounded-full bg-green-500" />
          </div>
          <span className="text-xs text-gray-400 ml-2 font-mono">ESP8266_SmartClock.ino</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-cyan-500/60 font-mono">C++ / Arduino</span>
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 text-xs px-3 py-1 rounded-lg transition-all duration-200"
            style={{
              background: copied ? "rgba(0,255,136,0.15)" : "rgba(0,255,200,0.08)",
              border: `1px solid ${copied ? "rgba(0,255,136,0.4)" : "rgba(0,255,200,0.2)"}`,
              color: copied ? "#00ff88" : "#00ffcc",
            }}
          >
            {copied ? "✓ Copied!" : "⎘ Copy Code"}
          </button>
        </div>
      </div>

      {/* Code */}
      <div
        className="overflow-auto"
        style={{
          background: "#0a0f1e",
          maxHeight: "500px",
          fontSize: 12,
          lineHeight: "1.6",
          fontFamily: "'Courier New', 'Fira Code', monospace",
        }}
      >
        <div className="flex">
          {/* Line numbers */}
          <div
            className="select-none text-right pr-4 py-4 pl-4"
            style={{
              color: "#333d52",
              borderRight: "1px solid rgba(0,255,200,0.05)",
              minWidth: 50,
              fontSize: 11,
              lineHeight: "1.6",
              position: "sticky",
              left: 0,
              background: "#0a0f1e",
            }}
          >
            {CODE.split("\n").map((_, i) => (
              <div key={i}>{i + 1}</div>
            ))}
          </div>
          {/* Code content */}
          <pre className="p-4 overflow-x-auto flex-1 m-0 whitespace-pre">
            {highlight(CODE)}
          </pre>
        </div>
      </div>
    </div>
  );
}
