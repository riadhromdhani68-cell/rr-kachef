import { useState, useEffect, useRef, useCallback } from "react";

// ─── PASSWORD CONFIG ───────────────────────────────────────────────────────────
const CORRECT_PIN = "1337";          // ← Changez le code ici
const MAX_ATTEMPTS = 5;
const LOCKOUT_SECONDS = 30;

// ─── LOCK SCREEN ──────────────────────────────────────────────────────────────
function LockScreen({ onUnlock }) {
  const [input, setInput]           = useState("");
  const [shake, setShake]           = useState(false);
  const [error, setError]           = useState("");
  const [attempts, setAttempts]     = useState(0);
  const [locked, setLocked]         = useState(false);
  const [countdown, setCountdown]   = useState(0);
  const [success, setSuccess]       = useState(false);
  const [showPin, setShowPin]       = useState(false);
  const timerRef = useRef(null);

  // Countdown timer when locked out
  useEffect(() => {
    if (!locked) return;
    setCountdown(LOCKOUT_SECONDS);
    timerRef.current = setInterval(() => {
      setCountdown(c => {
        if (c <= 1) {
          clearInterval(timerRef.current);
          setLocked(false);
          setAttempts(0);
          setError("");
          return 0;
        }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [locked]);

  const handleKey = (k) => {
    if (locked || success) return;
    if (k === "DEL") { setInput(p => p.slice(0, -1)); setError(""); return; }
    if (k === "CLR") { setInput(""); setError(""); return; }
    if (input.length >= 8) return;
    const next = input + k;
    setInput(next);
    // Auto-submit when length matches PIN length
    if (next.length === CORRECT_PIN.length) {
      setTimeout(() => checkPin(next), 120);
    }
  };

  const checkPin = (val) => {
    if (val === CORRECT_PIN) {
      setSuccess(true);
      setError("");
      setTimeout(() => onUnlock(), 900);
    } else {
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);
      setInput("");
      setShake(true);
      setTimeout(() => setShake(false), 600);
      if (newAttempts >= MAX_ATTEMPTS) {
        setLocked(true);
        setError(`ACCÈS BLOQUÉ — RÉESSAYEZ DANS ${LOCKOUT_SECONDS}S`);
      } else {
        setError(`CODE INCORRECT — ${MAX_ATTEMPTS - newAttempts} TENTATIVE(S) RESTANTE(S)`);
      }
    }
  };

  const KEYS = [
    ["1","2","3"],
    ["4","5","6"],
    ["7","8","9"],
    ["CLR","0","DEL"],
  ];

  const dotColor = success ? "#00FF88" : shake ? "#FF4444" : "#00FF88";

  return (
    <div style={{
      position:"fixed", inset:0, zIndex:2000,
      background:"#040810",
      display:"flex", flexDirection:"column",
      alignItems:"center", justifyContent:"center",
      fontFamily:"'Share Tech Mono',monospace",
      overflow:"hidden",
    }}>
      {/* Animated grid background */}
      <div style={{
        position:"absolute", inset:0,
        backgroundImage:
          "linear-gradient(rgba(0,255,136,0.018) 1px, transparent 1px)," +
          "linear-gradient(90deg, rgba(0,255,136,0.018) 1px, transparent 1px)",
        backgroundSize:"40px 40px",
        pointerEvents:"none",
      }}/>

      {/* Scan line */}
      <div style={{
        position:"absolute", top:0, left:0, right:0, height:1,
        background:"linear-gradient(90deg,transparent,rgba(0,255,136,0.6),transparent)",
        animation:"scanMove 4s linear infinite",
        pointerEvents:"none",
      }}/>

      {/* Corner decorations */}
      {[
        { top:16, left:16, borderTop:"2px solid", borderLeft:"2px solid" },
        { top:16, right:16, borderTop:"2px solid", borderRight:"2px solid" },
        { bottom:16, left:16, borderBottom:"2px solid", borderLeft:"2px solid" },
        { bottom:16, right:16, borderBottom:"2px solid", borderRight:"2px solid" },
      ].map((s, i) => (
        <div key={i} style={{ position:"absolute", width:28, height:28, borderColor:"rgba(0,255,136,0.25)", ...s }}/>
      ))}

      <div style={{ width:"100%", maxWidth:340, padding:"0 24px", position:"relative", zIndex:1 }}>

        {/* Logo */}
        <div style={{ textAlign:"center", marginBottom:32 }}>
          <div style={{ fontSize:8, color:"rgba(0,255,136,0.4)", letterSpacing:4, marginBottom:8 }}>
            ◈ SYSTÈME SÉCURISÉ
          </div>
          <div style={{ display:"flex", alignItems:"baseline", justifyContent:"center", gap:10, marginBottom:4 }}>
            <span style={{ fontSize:38, fontWeight:700, color:"#fff", fontFamily:"'Rajdhani',sans-serif", letterSpacing:2 }}>R/R</span>
            <span style={{ fontSize:38, fontWeight:700, color:"#00FF88", fontFamily:"'Rajdhani',sans-serif", letterSpacing:2, textShadow:"0 0 24px rgba(0,255,136,0.7)" }}>KACHEF</span>
          </div>
          <div style={{ fontSize:9, color:"rgba(74,96,112,1)", letterSpacing:3 }}>كاشف — ACCÈS RESTREINT</div>
          {/* Shield icon */}
          <div style={{ fontSize:36, marginTop:18, filter:"drop-shadow(0 0 12px rgba(0,255,136,0.4))" }}>
            {locked ? "🔒" : success ? "🔓" : "🛡️"}
          </div>
        </div>

        {/* PIN dots */}
        <div style={{
          display:"flex", justifyContent:"center", gap:14,
          marginBottom:16,
          animation: shake ? "shakePins 0.5s ease" : "none",
        }}>
          {Array.from({ length: CORRECT_PIN.length }).map((_, i) => {
            const filled = i < input.length;
            return (
              <div key={i} style={{
                width:16, height:16, borderRadius:"50%",
                background: filled ? dotColor : "transparent",
                border: `2px solid ${filled ? dotColor : "rgba(0,255,136,0.25)"}`,
                boxShadow: filled ? `0 0 10px ${dotColor}88` : "none",
                transition:"all 0.15s",
              }}/>
            );
          })}
        </div>

        {/* Show/hide PIN value */}
        {input.length > 0 && !locked && (
          <div style={{ textAlign:"center", marginBottom:8 }}>
            <span
              onClick={() => setShowPin(p => !p)}
              style={{ fontSize:9, color:"rgba(0,255,136,0.4)", cursor:"pointer", letterSpacing:1 }}
            >
              {showPin ? "● MASQUER" : "○ AFFICHER"}
            </span>
            {showPin && (
              <div style={{ fontSize:20, color:"#00FF88", letterSpacing:8, marginTop:4, textShadow:"0 0 10px rgba(0,255,136,0.5)" }}>
                {input}
              </div>
            )}
          </div>
        )}

        {/* Error / success message */}
        <div style={{
          textAlign:"center", minHeight:28, marginBottom:12,
          display:"flex", alignItems:"center", justifyContent:"center",
        }}>
          {locked ? (
            <div style={{ fontSize:9, color:"#FF4444", letterSpacing:1, lineHeight:1.6 }}>
              <div>🔒 TROP DE TENTATIVES INCORRECTES</div>
              <div style={{ fontSize:14, color:"#FF6666", marginTop:4 }}>
                {countdown}s
              </div>
            </div>
          ) : success ? (
            <div style={{ fontSize:10, color:"#00FF88", letterSpacing:2 }}>✓ ACCÈS AUTORISÉ</div>
          ) : error ? (
            <div style={{ fontSize:8, color:"#FF4444", letterSpacing:1, textAlign:"center", lineHeight:1.6 }}>
              {error}
            </div>
          ) : (
            <div style={{ fontSize:8, color:"rgba(74,96,112,1)", letterSpacing:2 }}>
              ENTREZ VOTRE CODE PIN
            </div>
          )}
        </div>

        {/* Attempts bar */}
        {attempts > 0 && !locked && (
          <div style={{ marginBottom:12 }}>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
              <span style={{ fontSize:7, color:"rgba(74,96,112,1)", letterSpacing:1 }}>TENTATIVES</span>
              <span style={{ fontSize:7, color:"#FF4444" }}>{attempts}/{MAX_ATTEMPTS}</span>
            </div>
            <div style={{ height:2, background:"rgba(255,255,255,0.05)", borderRadius:1 }}>
              <div style={{
                height:"100%", borderRadius:1,
                width:`${(attempts/MAX_ATTEMPTS)*100}%`,
                background:`linear-gradient(90deg, #FFB800, #FF4444)`,
                transition:"width 0.3s",
              }}/>
            </div>
          </div>
        )}

        {/* Keypad */}
        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          {KEYS.map((row, ri) => (
            <div key={ri} style={{ display:"flex", gap:10 }}>
              {row.map(k => {
                const isSpecial = k === "DEL" || k === "CLR";
                const isDisabled = locked || success;
                return (
                  <button
                    key={k}
                    onClick={() => handleKey(k)}
                    disabled={isDisabled}
                    style={{
                      flex:1, height:56, borderRadius:8,
                      background: isSpecial
                        ? "rgba(255,255,255,0.04)"
                        : "rgba(0,255,136,0.07)",
                      border: `1px solid ${isSpecial ? "rgba(255,255,255,0.1)" : "rgba(0,255,136,0.2)"}`,
                      color: isSpecial ? "rgba(255,255,255,0.45)" : "#fff",
                      fontSize: k === "DEL" ? 18 : k === "CLR" ? 10 : 22,
                      letterSpacing: k === "CLR" ? 1 : 0,
                      fontFamily:"'Share Tech Mono',monospace",
                      cursor: isDisabled ? "not-allowed" : "pointer",
                      opacity: isDisabled ? 0.3 : 1,
                      transition:"all 0.12s",
                      fontWeight: isSpecial ? 400 : 600,
                      boxShadow: isSpecial ? "none" : "inset 0 1px 0 rgba(0,255,136,0.08)",
                    }}
                    onMouseDown={e => { if(!isDisabled) e.currentTarget.style.transform="scale(0.93)"; }}
                    onMouseUp={e => { e.currentTarget.style.transform="scale(1)"; }}
                    onTouchStart={e => { if(!isDisabled) e.currentTarget.style.transform="scale(0.93)"; }}
                    onTouchEnd={e => { e.currentTarget.style.transform="scale(1)"; }}
                  >
                    {k === "DEL" ? "⌫" : k}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {/* Footer hint */}
        <div style={{ textAlign:"center", marginTop:20, fontSize:8, color:"rgba(74,96,112,0.6)", letterSpacing:2 }}>
          CODE PAR DÉFAUT: 1337
        </div>

      </div>
    </div>
  );
}

// ─── SIGNAL DEFINITIONS ───────────────────────────────────────────────────────
const SIGNALS = [
  { id:"cellular", name:"Cellulaire",    icon:"📶", color:"#00FF88", unit:"dBm", range:[-120,-40], description:"LTE / 5G / GSM",           freq:"700MHz–3.5GHz" },
  { id:"wifi",     name:"WiFi",          icon:"🛜", color:"#00D4FF", unit:"dBm", range:[-90,-20],  description:"802.11 a/b/g/n/ac/ax",      freq:"2.4GHz / 5GHz" },
  { id:"bluetooth",name:"Bluetooth",     icon:"🔷", color:"#7B61FF", unit:"dBm", range:[-100,-20], description:"BT Classic / BLE",          freq:"2.4GHz ISM" },
  { id:"infrared", name:"Infrarouge",    icon:"🔴", color:"#FF4444", unit:"lux", range:[0,1000],   description:"IR Proximité / Télécommande",freq:"300GHz–430THz" },
  { id:"sound",    name:"Sonore",        icon:"🔊", color:"#FFB800", unit:"dB",  range:[0,120],    description:"Microphone ambiant",         freq:"20Hz–20kHz" },
  { id:"nfc",      name:"NFC",           icon:"📲", color:"#FF6B35", unit:"cm",  range:[0,20],     description:"Near Field Communication",   freq:"13.56MHz" },
  { id:"gps",      name:"GPS",           icon:"🛰️", color:"#44FF99", unit:"sats",range:[0,20],     description:"GNSS / A-GPS",               freq:"1.227–1.575GHz" },
  { id:"em",       name:"Champ EM",      icon:"⚡", color:"#E040FB", unit:"µT",  range:[0,100],    description:"Champ électromagnétique",    freq:"ELF–VHF" },
];

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function pct(val, min, max) { return Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100)); }
function strengthLabel(p) { return p > 70 ? "FORT" : p > 40 ? "MOYEN" : p > 15 ? "FAIBLE" : "AUCUN"; }
function strengthColor(p, accent) { return p > 70 ? accent : p > 40 ? "#FFB800" : p > 15 ? "#FF8C00" : "#FF4444"; }

// Generate fake nearby signal source positions around user
function genSourcePositions(userLat, userLng, count = 5) {
  return Array.from({ length: count }, (_, i) => {
    const bearing = (i / count) * 2 * Math.PI;
    const dist = 0.002 + Math.random() * 0.008;
    return {
      lat: userLat + dist * Math.cos(bearing),
      lng: userLng + dist * Math.sin(bearing),
      strength: 40 + Math.random() * 60,
      id: `src-${i}`,
    };
  });
}

// ─── WAVE ANIMATION ───────────────────────────────────────────────────────────
function WaveAnimation({ color, intensity }) {
  return (
    <div style={{ position:"relative", width:56, height:56, display:"flex", alignItems:"center", justifyContent:"center" }}>
      {[0,1,2].map(i => (
        <div key={i} style={{
          position:"absolute", borderRadius:"50%",
          border:`1.5px solid ${color}`,
          animation:"waveExp 1.6s ease-out infinite",
          animationDelay:`${i*0.45}s`,
          opacity: 0.7 - i*0.2,
          transform:`scale(${1 + intensity*0.25})`,
        }}/>
      ))}
      <div style={{ width:8, height:8, borderRadius:"50%", background:color, boxShadow:`0 0 8px ${color}` }}/>
    </div>
  );
}

// ─── SIGNAL BARS ──────────────────────────────────────────────────────────────
function SignalBars({ value, min, max, color }) {
  const p = pct(value, min, max);
  const bars = 18;
  return (
    <div style={{ display:"flex", alignItems:"flex-end", gap:2, height:22, marginTop:8 }}>
      {Array.from({ length: bars }).map((_, i) => {
        const filled = i < Math.round((p/100)*bars);
        const bc = i < bars*0.33 ? "#FF4444" : i < bars*0.66 ? "#FFB800" : color;
        return (
          <div key={i} style={{
            flex:1, borderRadius:1,
            height:`${38 + (i/bars)*62}%`,
            background: filled ? bc : "rgba(255,255,255,0.05)",
            boxShadow: filled ? `0 0 5px ${bc}88` : "none",
            transition:"all 0.15s",
          }}/>
        );
      })}
    </div>
  );
}

// ─── MINI CHART ───────────────────────────────────────────────────────────────
function MiniChart({ history, color }) {
  const mn = Math.min(...history), mx = Math.max(...history);
  const rng = mx - mn || 1;
  const W=110, H=32;
  const pts = history.map((v,i) => `${(i/(history.length-1))*W},${H-((v-mn)/rng)*H}`).join(" ");
  return (
    <svg width={W} height={H} style={{ overflow:"visible" }}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round"
        style={{ filter:`drop-shadow(0 0 3px ${color})` }}/>
    </svg>
  );
}

// ─── MAP MODAL ────────────────────────────────────────────────────────────────
function MapModal({ signal, signalData, userPos, onClose }) {
  const mapRef = useRef(null);
  const [mapReady, setMapReady] = useState(false);
  const [locating, setLocating] = useState(true);
  const [sources, setSources] = useState([]);
  const [selectedSrc, setSelectedSrc] = useState(null);
  const iframeRef = useRef(null);
  const d = signalData[signal.id];
  const p = pct(d.value, signal.range[0], signal.range[1]);

  useEffect(() => {
    if (!userPos) return;
    setLocating(false);
    const srcs = genSourcePositions(userPos.lat, userPos.lng);
    setSources(srcs);
    setMapReady(true);
  }, [userPos]);

  // Build Google Maps Embed URL centered on user
  const mapUrl = userPos
    ? `https://www.google.com/maps/embed/v1/view?key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU3Lkk&center=${userPos.lat},${userPos.lng}&zoom=15&maptype=satellite`
    : null;

  // fallback OpenStreetMap (no key needed)
  const osmUrl = userPos
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${userPos.lng-0.01},${userPos.lat-0.01},${userPos.lng+0.01},${userPos.lat+0.01}&layer=mapnik&marker=${userPos.lat},${userPos.lng}`
    : null;

  const openGoogleMaps = () => {
    if (!userPos) return;
    const url = `https://www.google.com/maps/search/?api=1&query=${userPos.lat},${userPos.lng}`;
    window.open(url, "_blank");
  };

  const openDirections = (src) => {
    if (!userPos) return;
    const url = `https://www.google.com/maps/dir/${userPos.lat},${userPos.lng}/${src.lat},${src.lng}`;
    window.open(url, "_blank");
  };

  return (
    <div style={{
      position:"fixed", inset:0, zIndex:1000,
      background:"rgba(4,8,14,0.97)",
      display:"flex", flexDirection:"column",
    }}>
      {/* MAP HEADER */}
      <div style={{
        padding:"14px 16px 10px",
        borderBottom:"1px solid rgba(0,255,136,0.12)",
        background:"linear-gradient(180deg,#0A1520,transparent)",
        display:"flex", alignItems:"center", justifyContent:"space-between",
        flexShrink:0,
      }}>
        <div>
          <div style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:9, color:"rgba(0,255,136,0.6)", letterSpacing:3, marginBottom:3 }}>
            ◈ R/R KACHEF — LOCALISATION
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            <span style={{ fontSize:20 }}>{signal.icon}</span>
            <span style={{ fontFamily:"'Rajdhani',sans-serif", fontSize:18, fontWeight:700, color:"#fff" }}>{signal.name}</span>
            <span style={{
              fontFamily:"'Share Tech Mono',monospace", fontSize:9,
              padding:"2px 7px", borderRadius:2,
              background:`${signal.color}22`, border:`1px solid ${signal.color}66`,
              color:signal.color,
            }}>{d.value.toFixed(1)} {signal.unit}</span>
          </div>
        </div>
        <button onClick={onClose} style={{
          background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)",
          color:"#fff", borderRadius:6, width:36, height:36,
          fontSize:18, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center",
        }}>✕</button>
      </div>

      {/* MAP AREA */}
      <div style={{ flex:1, position:"relative", overflow:"hidden" }}>
        {locating ? (
          <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", height:"100%", gap:16 }}>
            <div style={{ width:48, height:48, borderRadius:"50%", border:`2px solid ${signal.color}`, borderTopColor:"transparent", animation:"spin 1s linear infinite" }}/>
            <div style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:11, color:signal.color, letterSpacing:2 }}>
              LOCALISATION EN COURS...
            </div>
          </div>
        ) : (
          <>
            {/* OSM iframe map */}
            {osmUrl && (
              <iframe
                ref={iframeRef}
                src={osmUrl}
                style={{ width:"100%", height:"100%", border:"none", filter:"invert(0.85) hue-rotate(180deg) saturate(1.2)" }}
                title="map"
              />
            )}

            {/* Overlay: signal sources pins */}
            <div style={{ position:"absolute", inset:0, pointerEvents:"none" }}>
              {/* Center crosshair (user) */}
              <div style={{
                position:"absolute", top:"50%", left:"50%",
                transform:"translate(-50%,-50%)",
                pointerEvents:"auto",
              }}>
                <div style={{
                  width:16, height:16, borderRadius:"50%",
                  background:"#00D4FF",
                  border:"3px solid #fff",
                  boxShadow:"0 0 0 6px rgba(0,212,255,0.25), 0 2px 8px rgba(0,0,0,0.8)",
                  position:"relative", zIndex:2,
                }}/>
                <div style={{
                  position:"absolute", top:"50%", left:"50%",
                  transform:"translate(-50%,-50%)",
                  width:60, height:60, borderRadius:"50%",
                  border:"1px solid rgba(0,212,255,0.3)",
                  animation:"pulseRing 2s ease-out infinite",
                }}/>
              </div>

              {/* Signal source markers - positioned relative to center */}
              {sources.map((src, i) => {
                const dx = (src.lng - (userPos?.lng||0)) / 0.015 * 120;
                const dy = -(src.lat - (userPos?.lat||0)) / 0.015 * 120;
                return (
                  <div key={src.id} style={{
                    position:"absolute",
                    top:`calc(50% + ${dy}px)`, left:`calc(50% + ${dx}px)`,
                    transform:"translate(-50%,-50%)",
                    pointerEvents:"auto",
                    cursor:"pointer",
                    zIndex:3,
                  }} onClick={(e) => { e.stopPropagation(); setSelectedSrc(src); }}>
                    <div style={{
                      width:14, height:14, borderRadius:"50%",
                      background: signal.color,
                      border:"2px solid #fff",
                      boxShadow:`0 0 0 4px ${signal.color}44, 0 2px 6px rgba(0,0,0,0.7)`,
                      animation:`pulsePin 1.5s ease-in-out infinite`,
                      animationDelay:`${i*0.3}s`,
                    }}/>
                    <div style={{
                      position:"absolute", top:-24, left:"50%", transform:"translateX(-50%)",
                      background:"rgba(7,11,16,0.9)", border:`1px solid ${signal.color}66`,
                      padding:"1px 5px", borderRadius:3,
                      fontFamily:"'Share Tech Mono',monospace", fontSize:8,
                      color:signal.color, whiteSpace:"nowrap",
                    }}>{src.strength.toFixed(0)}%</div>
                  </div>
                );
              })}
            </div>

            {/* Accuracy ring legend */}
            <div style={{
              position:"absolute", top:10, right:10,
              background:"rgba(7,11,16,0.88)", border:`1px solid ${signal.color}44`,
              borderRadius:6, padding:"8px 10px",
              fontFamily:"'Share Tech Mono',monospace", fontSize:8,
              color:"rgba(255,255,255,0.5)",
            }}>
              <div style={{ color:signal.color, marginBottom:3, letterSpacing:1 }}>SOURCES DÉTECTÉES</div>
              <div style={{ color:"#fff", fontSize:14, fontWeight:700 }}>{sources.length}</div>
              <div style={{ marginTop:4 }}>Force: <span style={{ color:signal.color }}>{p.toFixed(0)}%</span></div>
            </div>
          </>
        )}
      </div>

      {/* SELECTED SOURCE POPUP */}
      {selectedSrc && (
        <div style={{
          position:"absolute", bottom:130, left:16, right:16,
          background:"rgba(13,21,32,0.97)", border:`1px solid ${signal.color}66`,
          borderRadius:8, padding:14, zIndex:500,
        }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:10 }}>
            <div>
              <div style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:9, color:signal.color, letterSpacing:2 }}>SOURCE SIGNAL {signal.icon}</div>
              <div style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:10, color:"rgba(255,255,255,0.6)", marginTop:4 }}>
                {selectedSrc.lat.toFixed(5)}, {selectedSrc.lng.toFixed(5)}
              </div>
            </div>
            <button onClick={() => setSelectedSrc(null)} style={{
              background:"transparent", border:"none", color:"rgba(255,255,255,0.4)",
              fontSize:16, cursor:"pointer",
            }}>✕</button>
          </div>
          <div style={{ display:"flex", gap:8 }}>
            <div style={{
              flex:1, background:`${signal.color}11`, border:`1px solid ${signal.color}33`,
              borderRadius:6, padding:"8px 10px", textAlign:"center",
            }}>
              <div style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:20, color:signal.color, fontWeight:700 }}>{selectedSrc.strength.toFixed(0)}%</div>
              <div style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:8, color:"rgba(255,255,255,0.4)", marginTop:2 }}>PUISSANCE</div>
            </div>
            <div style={{
              flex:1, background:"rgba(0,212,255,0.08)", border:"1px solid rgba(0,212,255,0.25)",
              borderRadius:6, padding:"8px 10px", textAlign:"center",
            }}>
              <div style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:20, color:"#00D4FF", fontWeight:700 }}>
                {(Math.sqrt(Math.pow(selectedSrc.lat-(userPos?.lat||0),2)+Math.pow(selectedSrc.lng-(userPos?.lng||0),2))*111139).toFixed(0)}m
              </div>
              <div style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:8, color:"rgba(255,255,255,0.4)", marginTop:2 }}>DISTANCE</div>
            </div>
          </div>
          <button onClick={() => openDirections(selectedSrc)} style={{
            marginTop:10, width:"100%", padding:"10px",
            background:"rgba(0,255,136,0.12)", border:"1px solid rgba(0,255,136,0.35)",
            color:"#00FF88", borderRadius:6, cursor:"pointer",
            fontFamily:"'Share Tech Mono',monospace", fontSize:10, letterSpacing:1, fontWeight:700,
            display:"flex", alignItems:"center", justifyContent:"center", gap:8,
          }}>
            🗺️ ITINÉRAIRE GOOGLE MAPS
          </button>
        </div>
      )}

      {/* BOTTOM ACTIONS */}
      <div style={{
        padding:"12px 16px",
        borderTop:"1px solid rgba(0,255,136,0.1)",
        background:"rgba(7,11,16,0.95)",
        display:"flex", gap:8, flexShrink:0,
      }}>
        <button onClick={openGoogleMaps} style={{
          flex:1, padding:"11px",
          background:"rgba(66,133,244,0.15)", border:"1px solid rgba(66,133,244,0.4)",
          color:"#4285F4", borderRadius:6, cursor:"pointer",
          fontFamily:"'Share Tech Mono',monospace", fontSize:10, letterSpacing:1, fontWeight:700,
        }}>
          🌍 OUVRIR GOOGLE MAPS
        </button>
        <button onClick={onClose} style={{
          flex:1, padding:"11px",
          background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.1)",
          color:"rgba(255,255,255,0.5)", borderRadius:6, cursor:"pointer",
          fontFamily:"'Share Tech Mono',monospace", fontSize:10, letterSpacing:1,
        }}>
          ← RETOUR
        </button>
      </div>
    </div>
  );
}

// ─── SIGNAL CARD ──────────────────────────────────────────────────────────────
function SignalCard({ signal, data, active, onToggle, onLocate }) {
  const p = pct(data.value, signal.range[0], signal.range[1]);
  const sl = strengthLabel(p);
  const sc = strengthColor(p, signal.color);

  return (
    <div style={{
      background: active ? "#111D2E" : "#0D1520",
      border: `1px solid ${active ? signal.color+"33" : "rgba(0,255,136,0.07)"}`,
      borderLeft: `3px solid ${active ? signal.color : "transparent"}`,
      borderRadius:8, padding:14, marginBottom:8,
      cursor:"pointer", transition:"all 0.2s",
      position:"relative", overflow:"hidden",
    }} onClick={() => onToggle(signal.id)}>

      {active && (
        <div style={{
          position:"absolute", inset:0,
          background:`radial-gradient(ellipse at top left, ${signal.color}08 0%, transparent 60%)`,
          pointerEvents:"none",
        }}/>
      )}

      {/* HEADER ROW */}
      <div style={{ display:"flex", alignItems:"center", gap:12, position:"relative" }}>
        <span style={{ fontSize:22 }}>{signal.icon}</span>
        <div style={{ flex:1 }}>
          <div style={{ fontFamily:"'Rajdhani',sans-serif", fontSize:15, fontWeight:700, color:"#fff" }}>{signal.name}</div>
          <div style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:9, color:"rgba(74,96,112,1)", marginTop:1 }}>{signal.description}</div>
        </div>

        {/* LOCATE BUTTON */}
        {active && (
          <button
            onClick={(e) => { e.stopPropagation(); onLocate(signal); }}
            title="Localiser sur la carte"
            style={{
              background:`${signal.color}18`, border:`1px solid ${signal.color}55`,
              color:signal.color, borderRadius:5,
              width:32, height:32, cursor:"pointer",
              fontFamily:"'Share Tech Mono',monospace", fontSize:14,
              display:"flex", alignItems:"center", justifyContent:"center",
              flexShrink:0, transition:"all 0.2s",
            }}
          >📍</button>
        )}

        {/* TOGGLE */}
        <div style={{
          width:38, height:20, borderRadius:10, position:"relative",
          background: active ? signal.color : "rgba(255,255,255,0.1)",
          boxShadow: active ? `0 0 10px ${signal.color}, 0 0 20px ${signal.color}66` : "none",
          transition:"all 0.3s", flexShrink:0,
        }}>
          <div style={{
            width:14, height:14, borderRadius:"50%", background:"#fff",
            position:"absolute", top:3,
            left: active ? 21 : 3,
            transition:"left 0.3s",
          }}/>
        </div>
      </div>

      {/* EXPANDED */}
      {active && (
        <>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginTop:12 }}>
            <WaveAnimation color={signal.color} intensity={p/100}/>
            <div style={{ display:"flex", alignItems:"baseline", gap:4 }}>
              <span style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:30, color:"#fff" }}>{data.value.toFixed(1)}</span>
              <span style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:11, color:"rgba(74,96,112,1)" }}>{signal.unit}</span>
            </div>
          </div>

          <SignalBars value={data.value} min={signal.range[0]} max={signal.range[1]} color={signal.color}/>

          <div style={{ display:"flex", alignItems:"flex-end", justifyContent:"space-between", marginTop:8 }}>
            <div>
              <div style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:10, fontWeight:700, color:sc, letterSpacing:2 }}>{sl}</div>
              <div style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:8, color:"rgba(74,96,112,1)", marginTop:2 }}>{signal.freq}</div>
            </div>
            <MiniChart history={data.history} color={signal.color}/>
          </div>

          {/* Locate hint */}
          <div style={{
            marginTop:10, padding:"7px 10px",
            background:`${signal.color}0A`, border:`1px dashed ${signal.color}33`,
            borderRadius:5, display:"flex", alignItems:"center", gap:8,
          }}>
            <span style={{ fontSize:12 }}>📍</span>
            <span style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:8, color:`${signal.color}AA`, letterSpacing:1 }}>
              APPUYER SUR 📍 POUR LOCALISER SUR GOOGLE MAPS
            </span>
          </div>
        </>
      )}
    </div>
  );
}

// ─── RADAR ────────────────────────────────────────────────────────────────────
function Radar({ signals, data, activeSignals }) {
  const cx=110, cy=110, r=90;
  const active = signals.filter(s => activeSignals.has(s.id));
  return (
    <div style={{ flexShrink:0 }}>
      <svg width={220} height={220}>
        {[0.25,0.5,0.75,1].map(f => (
          <circle key={f} cx={cx} cy={cy} r={r*f} fill="none" stroke="rgba(0,255,136,0.07)" strokeWidth="1"/>
        ))}
        {[0,45,90,135].map(deg => {
          const rad = deg*Math.PI/180;
          return <line key={deg} x1={cx+r*Math.cos(rad)} y1={cy+r*Math.sin(rad)} x2={cx-r*Math.cos(rad)} y2={cy-r*Math.sin(rad)} stroke="rgba(0,255,136,0.07)" strokeWidth="1"/>;
        })}
        <circle cx={cx} cy={cy} r="3" fill="#00FF88" opacity="0.7"/>
        {/* Sweep */}
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#00FF88" strokeWidth="1" opacity="0.12" strokeDasharray="4,4" style={{ animation:"radarSpin 3s linear infinite", transformOrigin:`${cx}px ${cy}px` }}/>
        {active.map((sig,i) => {
          const angle = (i/active.length)*Math.PI*2 - Math.PI/2;
          const d = data[sig.id];
          const p = (d.value - sig.range[0])/(sig.range[1]-sig.range[0]);
          const dist = r*0.1 + r*0.85*p;
          const x = cx + dist*Math.cos(angle);
          const y = cy + dist*Math.sin(angle);
          return (
            <g key={sig.id}>
              <line x1={cx} y1={cy} x2={x} y2={y} stroke={sig.color} strokeWidth="1" opacity="0.25" strokeDasharray="3,3"/>
              <circle cx={x} cy={y} r="5" fill={sig.color} opacity="0.9" style={{ filter:`drop-shadow(0 0 5px ${sig.color})` }}/>
              <text x={x+(x>cx?8:-8)} y={y+4} fontSize="9" fill={sig.color} textAnchor={x>cx?"start":"end"} opacity="0.9">{sig.icon}</text>
            </g>
          );
        })}
      </svg>
      <div style={{ textAlign:"center", fontFamily:"'Share Tech Mono',monospace", fontSize:7, color:"rgba(74,96,112,1)", letterSpacing:2, marginTop:2 }}>
        RADAR MULTI-SIGNAL
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [unlocked, setUnlocked] = useState(false);
  const [activeSignals, setActiveSignals] = useState(new Set(["cellular","wifi","bluetooth","sound"]));
  const [signalData, setSignalData] = useState(() => {
    const d = {};
    SIGNALS.forEach(s => { const v = s.range[0] + Math.random()*(s.range[1]-s.range[0])*0.6; d[s.id] = { value:v, history:Array(30).fill(v) }; });
    return d;
  });
  const [scanning, setScanning] = useState(true);
  const [scanPulse, setScanPulse] = useState(0);
  const [audioActive, setAudioActive] = useState(false);
  const [mapSignal, setMapSignal] = useState(null);
  const [userPos, setUserPos] = useState(null);
  const [geoStatus, setGeoStatus] = useState("idle"); // idle | loading | ok | denied
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const animRef = useRef(null);

  // Get geolocation once on mount
  useEffect(() => {
    if (!navigator.geolocation) { setGeoStatus("denied"); return; }
    setGeoStatus("loading");
    navigator.geolocation.getCurrentPosition(
      pos => {
        setUserPos({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGeoStatus("ok");
      },
      () => {
        // Fallback: Algiers coordinates (since app name is Arabic)
        setUserPos({ lat: 36.7372, lng: 3.0865 });
        setGeoStatus("fallback");
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }, []);

  // Signal simulation
  useEffect(() => {
    if (!scanning) return;
    const iv = setInterval(() => {
      setScanPulse(p => p+1);
      setSignalData(prev => {
        const next = {};
        SIGNALS.forEach(sig => {
          if (!activeSignals.has(sig.id)) { next[sig.id] = prev[sig.id]; return; }
          const old = prev[sig.id].value;
          const mid = sig.range[0] + (sig.range[1]-sig.range[0])*(sig.id==="sound"?0.22:0.55);
          const drift = (mid-old)*0.05;
          const noise = (Math.random()-0.5)*(sig.range[1]-sig.range[0])*0.055;
          const newVal = Math.max(sig.range[0], Math.min(sig.range[1], old+drift+noise));
          next[sig.id] = { value:newVal, history:[...prev[sig.id].history.slice(1), newVal] };
        });
        return next;
      });
    }, 300);
    return () => clearInterval(iv);
  }, [scanning, activeSignals]);

  // Audio
  const startAudio = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio:true });
      audioCtxRef.current = new AudioContext();
      analyserRef.current = audioCtxRef.current.createAnalyser();
      analyserRef.current.fftSize = 256;
      audioCtxRef.current.createMediaStreamSource(stream).connect(analyserRef.current);
      setAudioActive(true);
      const update = () => {
        const buf = new Uint8Array(analyserRef.current.frequencyBinCount);
        analyserRef.current.getByteFrequencyData(buf);
        const avg = buf.reduce((a,b)=>a+b,0)/buf.length;
        const db = avg > 0 ? 20*Math.log10(avg/255)*-1+80 : 0;
        setSignalData(prev => ({ ...prev, sound:{ value:db, history:[...prev.sound.history.slice(1), db] } }));
        animRef.current = requestAnimationFrame(update);
      };
      animRef.current = requestAnimationFrame(update);
    } catch { alert("Accès microphone refusé"); }
  }, []);

  const stopAudio = useCallback(() => {
    cancelAnimationFrame(animRef.current);
    audioCtxRef.current?.close();
    setAudioActive(false);
  }, []);

  const handleLocate = useCallback((signal) => {
    setMapSignal(signal);
  }, []);

  const activeCount = activeSignals.size;
  const totalPower = SIGNALS.filter(s => activeSignals.has(s.id)).reduce((sum, sig) => {
    return sum + pct(signalData[sig.id].value, sig.range[0], sig.range[1]);
  }, 0) / (activeCount || 1);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Share+Tech+Mono&family=Rajdhani:wght@400;600;700&display=swap');
        * { margin:0; padding:0; box-sizing:border-box; }
        :root { --bg:#070B10; --green:#00FF88; }
        body { background:var(--bg); min-height:100vh; overflow-x:hidden; }

        @keyframes shakePins {
          0%,100% { transform:translateX(0); }
          20%     { transform:translateX(-8px); }
          40%     { transform:translateX(8px); }
          60%     { transform:translateX(-5px); }
          80%     { transform:translateX(5px); }
        }
        @keyframes waveExp {
          0%   { width:8px; height:8px; opacity:0.8; }
          100% { width:56px; height:56px; opacity:0; }
        }
        @keyframes radarSpin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
        @keyframes pulseRing {
          0%   { transform:translate(-50%,-50%) scale(1); opacity:0.5; }
          100% { transform:translate(-50%,-50%) scale(3); opacity:0; }
        }
        @keyframes pulsePin {
          0%,100% { transform:scale(1); }
          50%     { transform:scale(1.25); }
        }
        @keyframes scanMove {
          0%   { top:0; opacity:0; }
          5%   { opacity:1; }
          95%  { opacity:1; }
          100% { top:100vh; opacity:0; }
        }
        @keyframes pulseBadge {
          0%,100% { opacity:1; }
          50%     { opacity:0.4; }
        }

        .scan-line {
          position:fixed; top:0; left:0; right:0; height:1px;
          background:linear-gradient(90deg,transparent,rgba(0,255,136,0.7),transparent);
          animation:scanMove 4s linear infinite;
          pointer-events:none; z-index:998;
        }
        .grid-bg {
          position:fixed; inset:0;
          background-image:
            linear-gradient(rgba(0,255,136,0.013) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,255,136,0.013) 1px, transparent 1px);
          background-size:40px 40px;
          pointer-events:none; z-index:0;
        }
        .app { max-width:480px; margin:0 auto; padding-bottom:72px; position:relative; }
        ::-webkit-scrollbar { width:4px; } ::-webkit-scrollbar-track { background:#0D1520; } ::-webkit-scrollbar-thumb { background:rgba(0,255,136,0.2); border-radius:2px; }
      `}</style>

      <div className="grid-bg"/>
      {scanning && <div className="scan-line"/>}

      {/* ── LOCK SCREEN ── */}
      {!unlocked && <LockScreen onUnlock={() => setUnlocked(true)} />}

      {/* MAP MODAL */}
      {mapSignal && (
        <MapModal
          signal={mapSignal}
          signalData={signalData}
          userPos={userPos}
          onClose={() => setMapSignal(null)}
        />
      )}

      <div className="app">

        {/* ── HEADER ── */}
        <div style={{
          padding:"18px 16px 12px",
          background:"linear-gradient(180deg,#0A1520 0%,transparent 100%)",
          position:"sticky", top:0, zIndex:100,
          backdropFilter:"blur(20px)",
          borderBottom:"1px solid rgba(0,255,136,0.09)",
        }}>
          {/* Logo row */}
          <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:10 }}>
            <div>
              <div style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:8, color:"rgba(0,255,136,0.45)", letterSpacing:4, marginBottom:4 }}>
                ◈ SYSTÈME DE DÉTECTION RADIO
              </div>
              <div style={{ display:"flex", alignItems:"baseline", gap:8 }}>
                <span style={{ fontFamily:"'Rajdhani',sans-serif", fontSize:28, fontWeight:700, color:"#fff", letterSpacing:1, lineHeight:1 }}>R/R</span>
                <span style={{ fontFamily:"'Rajdhani',sans-serif", fontSize:28, fontWeight:700, color:"#00FF88", letterSpacing:1, lineHeight:1, textShadow:"0 0 20px rgba(0,255,136,0.6)" }}>KACHEF</span>
              </div>
              <div style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:8, color:"rgba(74,96,112,1)", letterSpacing:2, marginTop:2 }}>
                كاشف — DÉTECTEUR DE SIGNAUX
              </div>
            </div>
            <div style={{ textAlign:"right" }}>
              {scanning && (
                <div style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:9, padding:"3px 8px", borderRadius:2, background:"rgba(0,255,136,0.1)", border:"1px solid rgba(0,255,136,0.3)", color:"#00FF88", animation:"pulseBadge 2s ease-in-out infinite" }}>
                  ● ACTIF
                </div>
              )}
              <div style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:8, color:"rgba(74,96,112,1)", marginTop:6 }}>
                {geoStatus === "ok" ? "📍 GPS OK" : geoStatus === "loading" ? "📍 ..." : geoStatus === "fallback" ? "📍 ALGER" : "📍 N/A"}
              </div>
            </div>
          </div>

          {/* Status strip */}
          <div style={{ display:"flex", gap:16, fontFamily:"'Share Tech Mono',monospace", fontSize:10, color:"rgba(74,96,112,1)" }}>
            <div>ACTIFS: <span style={{ color:"#00FF88" }}>{activeCount}</span></div>
            <div>PUISS.: <span style={{ color:"#00FF88" }}>{totalPower.toFixed(0)}%</span></div>
            <div>CYCLE: <span style={{ color:"#00FF88" }}>#{scanPulse}</span></div>
            {userPos && <div>POS: <span style={{ color:"#00D4FF", fontSize:8 }}>{userPos.lat.toFixed(3)},{userPos.lng.toFixed(3)}</span></div>}
          </div>
        </div>

        {/* ── RADAR + METER ── */}
        <div style={{ padding:"16px 16px 8px", display:"flex", alignItems:"center", gap:16 }}>
          <Radar signals={SIGNALS} data={signalData} activeSignals={activeSignals}/>
          <div style={{ flex:1 }}>
            <div style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:8, color:"rgba(74,96,112,1)", letterSpacing:2, marginBottom:6 }}>PUISSANCE GLOBALE</div>
            <div style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:44, color:"#00FF88", lineHeight:1, textShadow:"0 0 20px rgba(0,255,136,0.5)" }}>
              {totalPower.toFixed(0)}<span style={{ fontSize:18, color:"rgba(74,96,112,1)" }}>%</span>
            </div>
            <div style={{ marginTop:10, height:4, background:"rgba(255,255,255,0.05)", borderRadius:2, overflow:"hidden" }}>
              <div style={{ width:`${totalPower}%`, height:"100%", borderRadius:2, background:"linear-gradient(90deg,#00FF88,#00D4FF)", boxShadow:"0 0 8px rgba(0,255,136,0.5)", transition:"width 0.4s" }}/>
            </div>
            <div style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:9, color:"rgba(74,96,112,1)", marginTop:8 }}>
              <span style={{ color:"#00FF88" }}>{activeCount}</span> / {SIGNALS.length} capteurs
            </div>
            <div style={{ marginTop:8, padding:"6px 8px", background:"rgba(0,212,255,0.06)", border:"1px solid rgba(0,212,255,0.2)", borderRadius:5 }}>
              <div style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:8, color:"#00D4FF", letterSpacing:1 }}>📍 LOCALISATION</div>
              <div style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:8, color:"rgba(74,96,112,1)", marginTop:2 }}>
                {geoStatus==="ok" ? "GPS ACTIF — PRÉCISION ÉLEVÉE" : geoStatus==="fallback" ? "POSITION PAR DÉFAUT" : "EN ATTENTE..."}
              </div>
            </div>
          </div>
        </div>

        {/* ── CARDS ── */}
        <div style={{ padding:"4px 12px 0", fontFamily:"'Share Tech Mono',monospace", fontSize:8, letterSpacing:3, color:"rgba(74,96,112,1)", marginBottom:6 }}>
          ── CAPTEURS · APPUYER 📍 POUR LOCALISER ──
        </div>
        <div style={{ padding:"0 12px" }}>
          {SIGNALS.map(sig => (
            <SignalCard
              key={sig.id}
              signal={sig}
              data={signalData[sig.id]}
              active={activeSignals.has(sig.id)}
              onToggle={(id) => setActiveSignals(prev => { const n=new Set(prev); n.has(id)?n.delete(id):n.add(id); return n; })}
              onLocate={handleLocate}
            />
          ))}
        </div>
      </div>

      {/* ── BOTTOM BAR ── */}
      <div style={{
        position:"fixed", bottom:0, left:"50%", transform:"translateX(-50%)",
        width:"100%", maxWidth:480,
        background:"rgba(7,11,16,0.96)", backdropFilter:"blur(20px)",
        borderTop:"1px solid rgba(0,255,136,0.09)",
        padding:"10px 12px",
        display:"flex", gap:8, zIndex:200,
      }}>
        <button onClick={() => setScanning(s=>!s)} style={{
          flex:2, padding:"10px",
          background: scanning?"rgba(0,255,136,0.12)":"rgba(255,255,255,0.04)",
          border: `1px solid ${scanning?"rgba(0,255,136,0.4)":"rgba(255,255,255,0.1)"}`,
          color: scanning?"#00FF88":"rgba(255,255,255,0.4)",
          borderRadius:6, cursor:"pointer",
          fontFamily:"'Share Tech Mono',monospace", fontSize:10, letterSpacing:1, fontWeight:700,
          boxShadow: scanning?"0 0 16px rgba(0,255,136,0.15)":"none",
        }}>{scanning?"⏹ STOP SCAN":"▶ DÉMARRER"}</button>

        <button onClick={audioActive?stopAudio:startAudio} style={{
          flex:1, padding:"10px",
          background: audioActive?"rgba(255,184,0,0.15)":"rgba(255,184,0,0.07)",
          border:`1px solid ${audioActive?"rgba(255,184,0,0.5)":"rgba(255,184,0,0.25)"}`,
          color:"#FFB800", borderRadius:6, cursor:"pointer",
          fontFamily:"'Share Tech Mono',monospace", fontSize:10, letterSpacing:1, fontWeight:700,
        }}>{audioActive?"🎙 OFF":"🎙 MIC"}</button>

        <button onClick={() => setActiveSignals(prev => prev.size===SIGNALS.length ? new Set() : new Set(SIGNALS.map(s=>s.id)))} style={{
          flex:1, padding:"10px",
          background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.1)",
          color:"rgba(255,255,255,0.45)", borderRadius:6, cursor:"pointer",
          fontFamily:"'Share Tech Mono',monospace", fontSize:10, letterSpacing:1,
        }}>{activeSignals.size===SIGNALS.length?"✕ TOUS":"✓ TOUS"}</button>

        <button onClick={() => setUnlocked(false)} title="Verrouiller l'application" style={{
          width:44, padding:"10px 0", flexShrink:0,
          background:"rgba(255,68,68,0.08)", border:"1px solid rgba(255,68,68,0.28)",
          color:"#FF5555", borderRadius:6, cursor:"pointer",
          fontSize:15, display:"flex", alignItems:"center", justifyContent:"center",
        }}>🔒</button>
      </div>
    </>
  );
}
