import { useEffect, useState } from "react";

const CITIES = [
  { name: "New York", temp: 24, humidity: 62, condition: "Cloudy", icon: "☁️" },
  { name: "London", temp: 17, humidity: 78, condition: "Rainy", icon: "🌧️" },
  { name: "Tokyo", temp: 31, humidity: 55, condition: "Sunny", icon: "☀️" },
  { name: "Sydney", temp: 19, humidity: 70, condition: "Windy", icon: "💨" },
  { name: "Dubai", temp: 42, humidity: 30, condition: "Hot", icon: "🌤️" },
];

const DAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export default function OLEDDisplay() {
  const [now, setNow] = useState(new Date());
  const [cityIdx, setCityIdx] = useState(0);
  const [blink, setBlink] = useState(true);
  const [screen, setScreen] = useState<"clock" | "weather" | "stats">("clock");
  const [wifiStrength] = useState(Math.floor(Math.random() * 30) + 70);
  const [uptime, setUptime] = useState(0);

  useEffect(() => {
    const t = setInterval(() => {
      setNow(new Date());
      setBlink((b) => !b);
      setUptime((u) => u + 1);
    }, 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const t = setInterval(() => {
      setCityIdx((i) => (i + 1) % CITIES.length);
    }, 5000);
    return () => clearInterval(t);
  }, []);

  const city = CITIES[cityIdx];
  const h = now.getHours();
  const m = now.getMinutes();
  const s = now.getSeconds();
  const day = DAYS[now.getDay()];
  const date = now.getDate();
  const month = MONTHS[now.getMonth()];
  const year = now.getFullYear();
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;

  // Progress bar for seconds
  const secProgress = (s / 59) * 100;

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Screen selector */}
      <div className="flex gap-2">
        {(["clock", "weather", "stats"] as const).map((sc) => (
          <button
            key={sc}
            onClick={() => setScreen(sc)}
            className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest transition-all duration-300 border ${
              screen === sc
                ? "bg-cyan-400 text-black border-cyan-400 shadow-lg shadow-cyan-400/40"
                : "bg-transparent text-cyan-400 border-cyan-400/40 hover:border-cyan-400"
            }`}
          >
            {sc}
          </button>
        ))}
      </div>

      {/* OLED Frame */}
      <div
        className="relative rounded-2xl p-2 shadow-2xl"
        style={{
          background: "linear-gradient(145deg, #1a1a2e, #16213e)",
          boxShadow: "0 0 40px rgba(0,255,255,0.15), 0 0 80px rgba(0,100,255,0.08), inset 0 1px 0 rgba(255,255,255,0.05)",
          border: "2px solid rgba(0,255,255,0.2)",
        }}
      >
        {/* Corner screws */}
        {[
          "top-1.5 left-1.5",
          "top-1.5 right-1.5",
          "bottom-1.5 left-1.5",
          "bottom-1.5 right-1.5",
        ].map((pos, i) => (
          <div
            key={i}
            className={`absolute w-2 h-2 rounded-full ${pos}`}
            style={{ background: "#2a3a5e", border: "1px solid #3a4a7e" }}
          />
        ))}

        {/* OLED Screen */}
        <div
          className="relative overflow-hidden"
          style={{
            width: 384,
            height: 192,
            background: "#000",
            borderRadius: 8,
            fontFamily: "'Courier New', monospace",
          }}
        >
          {/* Scanline overlay */}
          <div
            className="absolute inset-0 pointer-events-none z-10"
            style={{
              backgroundImage:
                "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.15) 2px, rgba(0,0,0,0.15) 4px)",
            }}
          />

          {/* Glow effect */}
          <div
            className="absolute inset-0 pointer-events-none z-0"
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(0,255,200,0.03) 0%, transparent 70%)",
            }}
          />

          {screen === "clock" && (
            <div className="relative z-5 h-full flex flex-col justify-between p-3">
              {/* Top bar: WiFi + Date */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  {/* WiFi bars */}
                  <div className="flex items-end gap-[2px]">
                    {[3, 5, 7, 9].map((h, i) => (
                      <div
                        key={i}
                        style={{
                          width: 3,
                          height: h,
                          background: i < 3 ? "#00ffcc" : "rgba(0,255,200,0.3)",
                          borderRadius: 1,
                        }}
                      />
                    ))}
                  </div>
                  <span style={{ fontSize: 9, color: "#00ffcc" }}>WiFi</span>
                </div>
                <span style={{ fontSize: 10, color: "#00ffcc", letterSpacing: 1 }}>
                  NTP SYNC ●
                </span>
                <span style={{ fontSize: 10, color: "#00ff88" }}>
                  {day} {pad(date)} {month} {year}
                </span>
              </div>

              {/* BIG TIME */}
              <div className="flex items-center justify-center gap-2">
                <span
                  style={{
                    fontSize: 72,
                    fontWeight: "bold",
                    color: "#00ffcc",
                    textShadow: "0 0 20px rgba(0,255,200,0.8), 0 0 40px rgba(0,255,200,0.4)",
                    lineHeight: 1,
                    letterSpacing: -2,
                  }}
                >
                  {pad(h12)}
                </span>
                <span
                  style={{
                    fontSize: 60,
                    color: blink ? "#00ffcc" : "transparent",
                    textShadow: blink ? "0 0 15px rgba(0,255,200,0.8)" : "none",
                    lineHeight: 1,
                    transition: "color 0.1s",
                  }}
                >
                  :
                </span>
                <span
                  style={{
                    fontSize: 72,
                    fontWeight: "bold",
                    color: "#00ffcc",
                    textShadow: "0 0 20px rgba(0,255,200,0.8), 0 0 40px rgba(0,255,200,0.4)",
                    lineHeight: 1,
                    letterSpacing: -2,
                  }}
                >
                  {pad(m)}
                </span>
                <div className="flex flex-col items-start gap-1 ml-1">
                  <span style={{ fontSize: 16, color: "#00ff88", fontWeight: "bold" }}>{ampm}</span>
                  <span style={{ fontSize: 20, color: "#ffaa00", textShadow: "0 0 10px rgba(255,170,0,0.6)" }}>
                    {pad(s)}
                  </span>
                </div>
              </div>

              {/* Seconds progress bar */}
              <div>
                <div className="flex justify-between mb-1">
                  <span style={{ fontSize: 9, color: "#555" }}>00s</span>
                  <span style={{ fontSize: 9, color: "#00ffcc" }}>● {pad(s)}s</span>
                  <span style={{ fontSize: 9, color: "#555" }}>59s</span>
                </div>
                <div
                  style={{
                    width: "100%",
                    height: 4,
                    background: "rgba(0,255,200,0.1)",
                    borderRadius: 2,
                    border: "1px solid rgba(0,255,200,0.2)",
                  }}
                >
                  <div
                    style={{
                      width: `${secProgress}%`,
                      height: "100%",
                      background: "linear-gradient(90deg, #00ffcc, #00ff88)",
                      borderRadius: 2,
                      boxShadow: "0 0 6px rgba(0,255,200,0.8)",
                      transition: "width 0.5s linear",
                    }}
                  />
                </div>
              </div>

              {/* Bottom: weather mini */}
              <div className="flex items-center justify-between">
                <span style={{ fontSize: 10, color: "#aaa" }}>
                  📍 {city.name}
                </span>
                <span style={{ fontSize: 10, color: "#ffaa00" }}>
                  {city.icon} {city.temp}°C  💧{city.humidity}%
                </span>
                <span style={{ fontSize: 10, color: "#888" }}>
                  ESP8266
                </span>
              </div>
            </div>
          )}

          {screen === "weather" && (
            <div className="relative z-5 h-full flex flex-col justify-between p-3">
              {/* Header */}
              <div className="flex justify-between items-center border-b pb-1" style={{ borderColor: "rgba(0,255,200,0.2)" }}>
                <span style={{ fontSize: 11, color: "#00ffcc", letterSpacing: 2, fontWeight: "bold" }}>
                  ⛅ WEATHER STATION
                </span>
                <span style={{ fontSize: 9, color: "#555" }}>
                  {pad(h12)}:{pad(m)} {ampm}
                </span>
              </div>

              {/* City carousel dots */}
              <div className="flex justify-center gap-1.5 mt-1">
                {CITIES.map((_, i) => (
                  <div
                    key={i}
                    style={{
                      width: i === cityIdx ? 12 : 4,
                      height: 4,
                      borderRadius: 2,
                      background: i === cityIdx ? "#00ffcc" : "rgba(0,255,200,0.3)",
                      transition: "all 0.3s",
                    }}
                  />
                ))}
              </div>

              {/* Main weather */}
              <div className="flex items-center justify-between flex-1 px-2 my-1">
                <div>
                  <div style={{ fontSize: 11, color: "#00ff88", marginBottom: 2 }}>📍 {city.name}</div>
                  <div
                    style={{
                      fontSize: 44,
                      fontWeight: "bold",
                      color: "#ffaa00",
                      textShadow: "0 0 20px rgba(255,170,0,0.6)",
                      lineHeight: 1,
                    }}
                  >
                    {city.temp}°C
                  </div>
                  <div style={{ fontSize: 10, color: "#aaa", marginTop: 4 }}>{city.condition}</div>
                </div>
                <div style={{ fontSize: 56 }}>{city.icon}</div>
              </div>

              {/* Stats row */}
              <div
                className="flex justify-between rounded p-1.5"
                style={{ background: "rgba(0,255,200,0.05)", border: "1px solid rgba(0,255,200,0.1)" }}
              >
                <div className="text-center">
                  <div style={{ fontSize: 9, color: "#555" }}>HUMIDITY</div>
                  <div style={{ fontSize: 13, color: "#00ffcc", fontWeight: "bold" }}>💧{city.humidity}%</div>
                </div>
                <div className="text-center">
                  <div style={{ fontSize: 9, color: "#555" }}>FEELS</div>
                  <div style={{ fontSize: 13, color: "#ffaa00", fontWeight: "bold" }}>{city.temp - 2}°C</div>
                </div>
                <div className="text-center">
                  <div style={{ fontSize: 9, color: "#555" }}>WIND</div>
                  <div style={{ fontSize: 13, color: "#00ff88", fontWeight: "bold" }}>12km/h</div>
                </div>
                <div className="text-center">
                  <div style={{ fontSize: 9, color: "#555" }}>UV IDX</div>
                  <div style={{ fontSize: 13, color: "#ff6644", fontWeight: "bold" }}>5</div>
                </div>
              </div>
            </div>
          )}

          {screen === "stats" && (
            <div className="relative z-5 h-full flex flex-col justify-between p-3">
              <div className="flex justify-between items-center border-b pb-1" style={{ borderColor: "rgba(0,255,200,0.2)" }}>
                <span style={{ fontSize: 11, color: "#00ffcc", letterSpacing: 2, fontWeight: "bold" }}>
                  📡 ESP8266 STATUS
                </span>
                <span style={{ fontSize: 9, color: "#00ff88" }}>● ONLINE</span>
              </div>

              {[
                { label: "IP Address", value: "192.168.1.104", color: "#00ffcc" },
                { label: "WiFi Signal", value: `${wifiStrength}% (-45dBm)`, color: "#00ff88" },
                { label: "NTP Server", value: "pool.ntp.org", color: "#ffaa00" },
                { label: "Timezone", value: "UTC+0 / GMT", color: "#aaa" },
                { label: "Uptime", value: `${Math.floor(uptime / 60)}m ${uptime % 60}s`, color: "#ff6644" },
                { label: "Free Heap", value: `${(40000 - uptime * 2) > 30000 ? 40000 - uptime * 2 : 32000}B`, color: "#aa88ff" },
              ].map(({ label, value, color }) => (
                <div key={label} className="flex justify-between items-center">
                  <span style={{ fontSize: 9, color: "#555", letterSpacing: 0.5 }}>{label}</span>
                  <span style={{ fontSize: 10, color, fontWeight: "bold" }}>{value}</span>
                </div>
              ))}

              {/* Signal bar */}
              <div>
                <div style={{ fontSize: 8, color: "#555", marginBottom: 2 }}>WiFi Strength</div>
                <div style={{ width: "100%", height: 5, background: "rgba(0,255,200,0.1)", borderRadius: 3 }}>
                  <div
                    style={{
                      width: `${wifiStrength}%`,
                      height: "100%",
                      background: "linear-gradient(90deg, #ff4444, #ffaa00, #00ff88)",
                      borderRadius: 3,
                      boxShadow: "0 0 6px rgba(0,255,136,0.6)",
                    }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Live indicator */}
      <div className="flex items-center gap-2 text-xs text-cyan-400/60">
        <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse inline-block" />
        LIVE SIMULATION — Updates every second
      </div>
    </div>
  );
}
