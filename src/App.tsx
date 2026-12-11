import { useState } from "react";
import OLEDDisplay from "./components/OLEDDisplay";
import CodeBlock from "./components/CodeBlock";
import PinDiagram from "./components/PinDiagram";

const TABS = [
  { id: "demo", label: "🖥️ Live Demo" },
  { id: "code", label: "📄 Full Code" },
  { id: "wiring", label: "🔌 Wiring" },
  { id: "features", label: "✨ Features" },
];

const FEATURES = [
  {
    icon: "🕐",
    title: "Real-Time NTP Clock",
    desc: "Syncs time from pool.ntp.org over WiFi. Displays HH:MM:SS in large 12-hour format with AM/PM, blinking colon, and animated seconds progress bar.",
    color: "#00ffcc",
  },
  {
    icon: "🌤️",
    title: "Live Weather Data",
    desc: "Fetches real-time temperature, humidity, feels-like, wind speed and weather condition from OpenWeatherMap API every 10 minutes.",
    color: "#ffaa00",
  },
  {
    icon: "📅",
    title: "Full Date Display",
    desc: "Shows Day of Week, Date, Month and Year in a clean top bar. Automatically updated from NTP time struct.",
    color: "#00ff88",
  },
  {
    icon: "📡",
    title: "WiFi & System Stats",
    desc: "Dedicated stats screen shows IP address, WiFi signal strength (RSSI in dBm), NTP sync status, free heap memory, and uptime.",
    color: "#aa88ff",
  },
  {
    icon: "🔄",
    title: "Auto-Rotating Screens",
    desc: "Three screens auto-rotate every 5 seconds: Clock → Weather → Stats. Each screen is fully refreshed at 2 FPS for smooth display.",
    color: "#ff6688",
  },
  {
    icon: "💡",
    title: "Boot Splash Screen",
    desc: "Shows a beautiful bordered splash screen on boot, then WiFi connection status with animated dots before entering main loop.",
    color: "#ffcc44",
  },
];

export default function App() {
  const [activeTab, setActiveTab] = useState("demo");

  return (
    <div
      className="min-h-screen text-white"
      style={{
        background: "#04060f",
        backgroundImage: `
          radial-gradient(ellipse at 20% 20%, rgba(0,100,255,0.06) 0%, transparent 50%),
          radial-gradient(ellipse at 80% 80%, rgba(0,255,200,0.04) 0%, transparent 50%),
          url('/oled-bg.png')
        `,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundAttachment: "fixed",
      }}
    >
      {/* Header */}
      <header
        className="sticky top-0 z-50 px-6 py-4 flex items-center justify-between"
        style={{
          background: "rgba(4,6,15,0.9)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(0,255,200,0.1)",
        }}
      >
        <div className="flex items-center gap-3">
          {/* ESP8266 chip icon */}
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-lg"
            style={{
              background: "linear-gradient(135deg, #001a2e, #003355)",
              border: "1px solid rgba(0,255,200,0.3)",
              boxShadow: "0 0 15px rgba(0,255,200,0.1)",
            }}
          >
            📡
          </div>
          <div>
            <h1 className="text-base font-bold text-white leading-tight">ESP8266 Smart Watch Clock</h1>
            <p className="text-xs text-cyan-400/60">NTP Time Sync + OpenWeatherMap + SSD1306 OLED</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-green-400">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            Live Preview
          </div>
          <div
            className="text-xs px-3 py-1 rounded-full font-mono"
            style={{
              background: "rgba(0,255,200,0.08)",
              border: "1px solid rgba(0,255,200,0.2)",
              color: "#00ffcc",
            }}
          >
            Arduino IDE
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="px-6 py-12 text-center max-w-4xl mx-auto">
        <div
          className="inline-flex items-center gap-2 text-xs px-4 py-1.5 rounded-full mb-6"
          style={{
            background: "rgba(0,255,200,0.06)",
            border: "1px solid rgba(0,255,200,0.2)",
            color: "#00ffcc",
          }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
          ESP8266 NodeMCU + SSD1306 128×64 OLED
        </div>

        <h2
          className="text-4xl sm:text-5xl font-black mb-4 leading-tight"
          style={{
            background: "linear-gradient(135deg, #ffffff 0%, #00ffcc 50%, #00aaff 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          Smart Watch Clock
          <br />
          with Weather Display
        </h2>

        <p className="text-gray-400 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
          A complete Arduino project that connects your ESP8266 to WiFi, syncs real-time via NTP,
          fetches live weather from OpenWeatherMap, and displays everything on a 0.96" OLED screen —
          auto-rotating through 3 information screens.
        </p>

        {/* Quick stats */}
        <div className="flex flex-wrap justify-center gap-4 mt-8">
          {[
            { label: "OLED Size", value: "128×64px" },
            { label: "NTP Sync", value: "Every min" },
            { label: "Weather", value: "Every 10m" },
            { label: "Screens", value: "3 panels" },
            { label: "MCU", value: "ESP8266" },
          ].map((s) => (
            <div
              key={s.label}
              className="text-center px-4 py-2 rounded-xl"
              style={{
                background: "rgba(0,255,200,0.04)",
                border: "1px solid rgba(0,255,200,0.1)",
              }}
            >
              <div className="text-sm font-bold text-cyan-400">{s.value}</div>
              <div className="text-xs text-gray-600">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Tab Navigation */}
      <div className="px-6 max-w-6xl mx-auto">
        <div
          className="flex gap-1 p-1 rounded-2xl mb-8"
          style={{ background: "rgba(0,255,200,0.04)", border: "1px solid rgba(0,255,200,0.1)" }}
        >
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="flex-1 py-2.5 px-3 rounded-xl text-sm font-medium transition-all duration-300"
              style={{
                background: activeTab === tab.id ? "rgba(0,255,200,0.12)" : "transparent",
                color: activeTab === tab.id ? "#00ffcc" : "#666",
                border: activeTab === tab.id ? "1px solid rgba(0,255,200,0.25)" : "1px solid transparent",
                boxShadow: activeTab === tab.id ? "0 0 15px rgba(0,255,200,0.08)" : "none",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="pb-20">
          {/* DEMO TAB */}
          {activeTab === "demo" && (
            <div className="flex flex-col items-center gap-10">
              <OLEDDisplay />

              {/* Info cards below demo */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full max-w-3xl">
                {[
                  {
                    icon: "🕐",
                    title: "Clock Screen",
                    desc: "Large time display with blinking colon, AM/PM, seconds, date, and mini weather at bottom",
                    color: "#00ffcc",
                  },
                  {
                    icon: "🌤️",
                    title: "Weather Screen",
                    desc: "Full weather card with temperature, humidity, wind speed, feels-like and condition text",
                    color: "#ffaa00",
                  },
                  {
                    icon: "📡",
                    title: "Stats Screen",
                    desc: "IP address, WiFi signal, NTP sync status, free heap RAM and device uptime",
                    color: "#aa88ff",
                  },
                ].map((c) => (
                  <div
                    key={c.title}
                    className="rounded-2xl p-4"
                    style={{
                      background: "rgba(255,255,255,0.02)",
                      border: `1px solid ${c.color}22`,
                    }}
                  >
                    <div className="text-2xl mb-2">{c.icon}</div>
                    <div className="text-sm font-bold mb-1" style={{ color: c.color }}>{c.title}</div>
                    <div className="text-xs text-gray-500 leading-relaxed">{c.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CODE TAB */}
          {activeTab === "code" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white">Complete Arduino Sketch</h3>
                  <p className="text-sm text-gray-500">Copy, edit your WiFi credentials & API key, then upload!</p>
                </div>
                <div className="flex gap-2">
                  {[
                    { label: "Lines", value: "~200" },
                    { label: "Size", value: "~8KB" },
                  ].map((s) => (
                    <div
                      key={s.label}
                      className="text-center px-3 py-1.5 rounded-lg"
                      style={{ background: "rgba(0,255,200,0.06)", border: "1px solid rgba(0,255,200,0.1)" }}
                    >
                      <div className="text-xs font-bold text-cyan-400">{s.value}</div>
                      <div className="text-xs text-gray-600">{s.label}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Setup steps */}
              <div
                className="rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-4 gap-3"
                style={{ background: "rgba(255,170,0,0.04)", border: "1px solid rgba(255,170,0,0.12)" }}
              >
                {[
                  { step: "1", text: 'Replace YOUR_WIFI_SSID and YOUR_WIFI_PASSWORD' },
                  { step: "2", text: 'Get free API key from openweathermap.org' },
                  { step: "3", text: 'Set your city name and country code' },
                  { step: "4", text: 'Adjust timezone offset (e.g. 19800 = UTC+5:30)' },
                ].map((s) => (
                  <div key={s.step} className="flex items-start gap-2">
                    <span
                      className="w-5 h-5 rounded-full text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5"
                      style={{ background: "#ffaa00", color: "#000" }}
                    >
                      {s.step}
                    </span>
                    <span className="text-xs text-amber-200/70">{s.text}</span>
                  </div>
                ))}
              </div>

              <CodeBlock />
            </div>
          )}

          {/* WIRING TAB */}
          {activeTab === "wiring" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-white mb-1">Hardware Wiring & Libraries</h3>
                <p className="text-sm text-gray-500">Connect the SSD1306 OLED to your ESP8266 via I2C</p>
              </div>

              <PinDiagram />

              {/* Hardware notes */}
              <div
                className="rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-4"
                style={{ background: "rgba(0,255,200,0.03)", border: "1px solid rgba(0,255,200,0.1)" }}
              >
                <div>
                  <div className="text-xs text-cyan-400 font-bold uppercase tracking-wider mb-2">💡 Hardware Notes</div>
                  <ul className="text-xs text-gray-400 space-y-1.5">
                    <li>• Use <span className="text-cyan-300">4.7kΩ pull-up resistors</span> on SDA and SCL lines if needed</li>
                    <li>• OLED draws ~20mA at full brightness — safe from 3.3V pin</li>
                    <li>• Some OLEDs support 5V on VCC — check your module datasheet</li>
                    <li>• D1=GPIO5=SCL, D2=GPIO4=SDA for NodeMCU</li>
                  </ul>
                </div>
                <div>
                  <div className="text-xs text-amber-400 font-bold uppercase tracking-wider mb-2">⚠️ API Key Setup</div>
                  <ul className="text-xs text-gray-400 space-y-1.5">
                    <li>• Register at <span className="text-amber-300">openweathermap.org</span> (free tier)</li>
                    <li>• Free tier allows <span className="text-amber-300">60 calls/min</span>, more than enough</li>
                    <li>• API key may take <span className="text-amber-300">2 hours</span> to activate after registration</li>
                    <li>• Install ArduinoJson v6.x (not v5!) for correct API</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* FEATURES TAB */}
          {activeTab === "features" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-white mb-1">Project Features</h3>
                <p className="text-sm text-gray-500">Everything packed into this ESP8266 smart clock</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {FEATURES.map((f) => (
                  <div
                    key={f.title}
                    className="rounded-2xl p-5 transition-all duration-300 hover:scale-[1.02]"
                    style={{
                      background: "rgba(255,255,255,0.02)",
                      border: `1px solid ${f.color}20`,
                      boxShadow: `0 0 20px ${f.color}06`,
                    }}
                  >
                    <div className="text-3xl mb-3">{f.icon}</div>
                    <h4 className="text-sm font-bold mb-2" style={{ color: f.color }}>
                      {f.title}
                    </h4>
                    <p className="text-xs text-gray-500 leading-relaxed">{f.desc}</p>
                  </div>
                ))}
              </div>

              {/* Screen flow */}
              <div
                className="rounded-2xl p-5"
                style={{ background: "rgba(0,255,200,0.03)", border: "1px solid rgba(0,255,200,0.1)" }}
              >
                <div className="text-xs text-cyan-400 font-bold uppercase tracking-wider mb-4">🔄 Auto-Rotation Flow</div>
                <div className="flex items-center gap-3 flex-wrap justify-center">
                  {[
                    { label: "Boot Splash", time: "2.5s", color: "#ffcc44" },
                    { label: "WiFi Connect", time: "~3s", color: "#ff6644" },
                    { label: "Clock Screen", time: "5s", color: "#00ffcc" },
                    { label: "Weather Screen", time: "5s", color: "#ffaa00" },
                    { label: "Stats Screen", time: "5s", color: "#aa88ff" },
                  ].map((item, i, arr) => (
                    <div key={item.label} className="flex items-center gap-3">
                      <div className="text-center">
                        <div
                          className="px-3 py-2 rounded-xl text-xs font-bold"
                          style={{
                            background: `${item.color}15`,
                            border: `1px solid ${item.color}40`,
                            color: item.color,
                          }}
                        >
                          {item.label}
                        </div>
                        <div className="text-xs text-gray-600 mt-1">{item.time}</div>
                      </div>
                      {i < arr.length - 1 && (
                        <span className="text-gray-600">→</span>
                      )}
                    </div>
                  ))}
                  <span className="text-gray-600">→ 🔁 Loop</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <footer
        className="text-center py-6 text-xs text-gray-700"
        style={{ borderTop: "1px solid rgba(0,255,200,0.05)" }}
      >
        ESP8266 Smart Watch Clock · Built with Arduino IDE · NTPClient + OpenWeatherMap + Adafruit SSD1306
      </footer>
    </div>
  );
}
