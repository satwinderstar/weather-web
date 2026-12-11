const PINS = [
  { esp: "3.3V", oled: "VCC", color: "#ff4444", desc: "Power Supply" },
  { esp: "GND", oled: "GND", color: "#888", desc: "Ground" },
  { esp: "D1 (GPIO5)", oled: "SCL", color: "#ffaa00", desc: "I2C Clock" },
  { esp: "D2 (GPIO4)", oled: "SDA", color: "#00ffcc", desc: "I2C Data" },
];

const LIBRARIES = [
  { name: "ESP8266WiFi", purpose: "WiFi Connection", builtin: true },
  { name: "Wire", purpose: "I2C Communication", builtin: true },
  { name: "Adafruit_GFX", purpose: "Graphics Library", builtin: false },
  { name: "Adafruit_SSD1306", purpose: "OLED Driver", builtin: false },
  { name: "NTPClient", purpose: "Time Sync via NTP", builtin: false },
  { name: "WiFiUDP", purpose: "UDP for NTP", builtin: true },
  { name: "ESP8266HTTPClient", purpose: "HTTP Requests", builtin: true },
  { name: "ArduinoJson", purpose: "Parse JSON Response", builtin: false },
];

export default function PinDiagram() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Wiring */}
      <div
        className="rounded-2xl p-5"
        style={{ background: "#0a0f1e", border: "1px solid rgba(0,255,200,0.15)" }}
      >
        <h3 className="text-sm font-bold text-cyan-400 mb-4 uppercase tracking-widest flex items-center gap-2">
          <span>🔌</span> Wiring / Pin Connections
        </h3>

        <div className="space-y-2">
          {/* Header */}
          <div className="grid grid-cols-3 text-xs text-gray-600 uppercase tracking-wider pb-2 border-b border-gray-800">
            <span>ESP8266</span>
            <span className="text-center">→</span>
            <span className="text-right">SSD1306 OLED</span>
          </div>

          {PINS.map((pin) => (
            <div key={pin.esp} className="grid grid-cols-3 items-center py-2 rounded-lg px-2" style={{ background: "rgba(255,255,255,0.02)" }}>
              <span className="text-xs font-mono font-bold" style={{ color: pin.color }}>
                {pin.esp}
              </span>
              <div className="flex items-center justify-center">
                <div
                  className="h-0.5 w-12 relative"
                  style={{ background: pin.color, boxShadow: `0 0 6px ${pin.color}` }}
                >
                  <div
                    className="absolute right-0 top-1/2 -translate-y-1/2 w-0 h-0"
                    style={{
                      borderTop: "4px solid transparent",
                      borderBottom: "4px solid transparent",
                      borderLeft: `6px solid ${pin.color}`,
                    }}
                  />
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs font-mono font-bold" style={{ color: pin.color }}>
                  {pin.oled}
                </span>
                <div className="text-xs text-gray-600">{pin.desc}</div>
              </div>
            </div>
          ))}
        </div>

        {/* I2C Address */}
        <div
          className="mt-4 rounded-lg p-3"
          style={{ background: "rgba(0,255,200,0.05)", border: "1px solid rgba(0,255,200,0.1)" }}
        >
          <div className="text-xs text-cyan-400/70 mb-1 uppercase tracking-wider">I2C Address</div>
          <div className="font-mono text-sm text-cyan-400 font-bold">0x3C <span className="text-gray-500 font-normal">(most common)</span></div>
          <div className="text-xs text-gray-600 mt-1">If display not found, try 0x3D</div>
        </div>
      </div>

      {/* Libraries */}
      <div
        className="rounded-2xl p-5"
        style={{ background: "#0a0f1e", border: "1px solid rgba(0,255,200,0.15)" }}
      >
        <h3 className="text-sm font-bold text-cyan-400 mb-4 uppercase tracking-widest flex items-center gap-2">
          <span>📦</span> Required Libraries
        </h3>

        <div className="space-y-2">
          {LIBRARIES.map((lib) => (
            <div
              key={lib.name}
              className="flex items-center justify-between rounded-lg px-3 py-2"
              style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)" }}
            >
              <div>
                <div className="text-xs font-mono font-bold text-amber-300">{lib.name}</div>
                <div className="text-xs text-gray-600">{lib.purpose}</div>
              </div>
              <span
                className="text-xs px-2 py-0.5 rounded-full"
                style={{
                  background: lib.builtin ? "rgba(0,255,136,0.1)" : "rgba(255,170,0,0.1)",
                  color: lib.builtin ? "#00ff88" : "#ffaa00",
                  border: `1px solid ${lib.builtin ? "rgba(0,255,136,0.3)" : "rgba(255,170,0,0.3)"}`,
                }}
              >
                {lib.builtin ? "Built-in" : "Install"}
              </span>
            </div>
          ))}
        </div>

        <div
          className="mt-4 rounded-lg p-3"
          style={{ background: "rgba(255,170,0,0.05)", border: "1px solid rgba(255,170,0,0.15)" }}
        >
          <div className="text-xs text-amber-400/80 mb-1 font-bold">📋 Install via Library Manager</div>
          <div className="text-xs text-gray-500">
            Arduino IDE → Sketch → Include Library → Manage Libraries
          </div>
          <div className="text-xs text-amber-300 mt-1 font-mono">
            Search: "Adafruit SSD1306" + "NTPClient" + "ArduinoJson"
          </div>
        </div>
      </div>
    </div>
  );
}
