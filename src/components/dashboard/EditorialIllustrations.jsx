/**
 * @fileoverview True Hand-Painted Watercolor Artworks & Interactive Topology Suite
 * Uses real hand-painted JPEG illustrations blended seamlessly on warm archival paper
 * with GPU-fast transparent interactive SVG overlays and protocol telemetry.
 */
import React, { useEffect, useState } from 'react';
import { ENV } from '../../config/env.js';
import { useGame } from '../../hooks/useGame.js';

export function CrestEmblem() {
  return (
    <div className="ed-crest-wrap" aria-hidden="true">
      <img
        src={`${ENV.BASE_URL}art/profile-monogram.png`}
        alt="Swagat monogram"
        className="ed-crest-monogram-img"
        loading="eager"
        decoding="async"
      />
    </div>
  );
}

export function HorizonPanorama() {
  const { theme } = useGame();
  const horizonFile = theme === 'dark' ? 'hero-horizon-dark.png' : 'hero-horizon.png';

  return (
    <div className="ed-panorama-wrap" aria-hidden="true">
      <img
        src={`${ENV.BASE_URL}art/${horizonFile}`}
        alt=""
        className="ed-panorama-img"
        loading="eager"
        decoding="async"
      />
    </div>
  );
}

const SPOT_ART_MAP = {
  hardware: 'spot-iot',
  embedded: 'spot-iot',
  arcade: 'spot-arcade',
  canvas: 'spot-arcade',
  cloud: 'spot-cloud',
  seasons: 'spot-seasons',
};

export function SpotIllustration({ variant = 'hardware' }) {
  const { theme } = useGame();
  const baseName = SPOT_ART_MAP[variant] || SPOT_ART_MAP.hardware;
  const filename = theme === 'dark' ? `${baseName}-dark.png` : `${baseName}.png`;

  return (
    <div className="ed-spot-wrap" aria-hidden="true">
      <img
        src={`${ENV.BASE_URL}art/${filename}`}
        alt=""
        className="ed-spot-img"
        loading="lazy"
        decoding="async"
      />
    </div>
  );
}

export function TimelineArt({ artType = 'embedded' }) {
  const { theme } = useGame();

  if (artType === 'cad') {
    return (
      <div className="ed-journal-art-wrap" aria-hidden="true">
        <svg
          className="ed-cad-sketch-svg"
          viewBox="0 0 240 165"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <radialGradient id="cadWash" cx="52%" cy="50%" r="44%">
              <stop offset="0%" stopColor="var(--ed-wash-1)" stopOpacity="0.45" />
              <stop offset="68%" stopColor="var(--ed-wash-3)" stopOpacity="0.22" />
              <stop offset="100%" stopColor="var(--ed-wash-1)" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="122" cy="84" rx="92" ry="58" fill="url(#cadWash)" />

          {/* Botanical sprig softly behind isometric enclosure */}
          <path
            d="M44 128 C64 98, 76 62, 62 34"
            stroke="var(--ed-sage)"
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.75"
          />
          <ellipse cx="52" cy="86" rx="11" ry="4.5" transform="rotate(-35 52 86)" fill="var(--ed-sage)" opacity="0.45" />
          <ellipse cx="69" cy="60" rx="10" ry="4" transform="rotate(28 69 60)" fill="var(--ed-sage)" opacity="0.4" />
          <circle cx="58" cy="40" r="4" fill="var(--ed-wash-2)" opacity="0.7" />

          {/* Hand-sketched Isometric 3D Wearable Enclosure Blueprint */}
          <g stroke="var(--ed-ink)" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
            {/* Top isometric face */}
            <polygon
              points="126,38 184,64 134,92 76,66"
              fill="var(--ed-surface-strong)"
              opacity="0.92"
            />
            {/* Front-left face */}
            <polygon
              points="76,66 134,92 134,124 76,98"
              fill="var(--ed-wash-2)"
              fillOpacity="0.28"
            />
            {/* Front-right face */}
            <polygon
              points="134,92 184,64 184,96 134,124"
              fill="var(--ed-wash-1)"
              fillOpacity="0.38"
            />
            {/* Optical heart-sensor window & bezel cutout on top */}
            <polygon points="126,48 156,62 134,74 104,60" stroke="var(--ed-accent)" strokeWidth="1.2" />
            <circle cx="130" cy="61" r="4.5" stroke="var(--ed-terracotta)" strokeWidth="1.2" />

            {/* Architectural Drafting Dimension Callout Lines */}
            <g stroke="var(--ed-accent)" strokeWidth="0.95" strokeDasharray="3 3" opacity="0.8">
              <line x1="76" y1="108" x2="134" y2="136" />
              <line x1="184" y1="106" x2="134" y2="136" />
              <line x1="194" y1="64" x2="194" y2="96" />
            </g>
            {/* Dimension End Ticks */}
            <line x1="190" y1="64" x2="198" y2="64" stroke="var(--ed-accent)" strokeWidth="1" />
            <line x1="190" y1="96" x2="198" y2="96" stroke="var(--ed-accent)" strokeWidth="1" />
          </g>
        </svg>
      </div>
    );
  }

  const baseName = SPOT_ART_MAP[artType] || SPOT_ART_MAP.hardware;
  const filename = theme === 'dark' ? `${baseName}-dark.png` : `${baseName}.png`;

  return (
    <div className="ed-journal-art-wrap" aria-hidden="true">
      <img
        src={`${ENV.BASE_URL}art/${filename}`}
        alt=""
        className="ed-journal-art-img"
        loading="lazy"
        decoding="async"
      />
    </div>
  );
}

export function WatercolorDivider() {
  return (
    <div className="ed-divider-wrap" aria-hidden="true">
      <svg viewBox="0 0 360 20" className="ed-divider-svg" xmlns="http://www.w3.org/2000/svg">
        <line x1="10" y1="10" x2="152" y2="10" stroke="var(--ed-border)" strokeWidth="1" />
        <ellipse cx="180" cy="10" rx="12" ry="4" fill="var(--ed-wash-1)" opacity="0.6" />
        <circle cx="180" cy="10" r="2.2" fill="var(--ed-accent)" />
        <line x1="208" y1="10" x2="350" y2="10" stroke="var(--ed-border)" strokeWidth="1" />
      </svg>
    </div>
  );
}

/* ==========================================================================
   Hand-Painted Interactive Project Topology Suite
   Coordinates align directly with the 4 watercolor architectural landmarks
   in topology-map.jpg (16:9 canvas -> 1020 x 574 viewBox).
   ========================================================================== */

const LANDMARK_COORDS = [
  { xPct: 20.5, yPct: 58, svgX: 209, svgY: 333, tilt: '-2deg' },   // Cottage Studio
  { xPct: 41.2, yPct: 35, svgX: 420, svgY: 201, tilt: '1.5deg' },  // Harbor Lighthouse
  { xPct: 62.5, yPct: 60, svgX: 638, svgY: 344, tilt: '-1.5deg' }, // Stone Cloud Vault
  { xPct: 80.5, yPct: 34, svgX: 821, svgY: 195, tilt: '2deg' },    // Glass Conservatory
];

const PROJECT_TOPOLOGIES = {
  trailguard: {
    id: 'trailguard',
    tabLabel: '01 · TrailGuard / SWAAS (IoT)',
    actionLabel: 'Test Fall Alert',
    alertActionLabel: 'Fall Alert Active',
    nodes: [
      {
        id: 'esp32',
        badge: '01 · ON THE WRIST',
        tapedLabel: 'Starts on the ESP32',
        title: 'ESP32 Wearable Sensor Rig',
        protocol: 'I2C / UART · 100 Hz Sampling',
        payload: '{ hr: 74, spo2: 98, imu_g: 1.02, gps: "LOCKED" }',
        alertPayload: '{ hr: 128, spo2: 95, imu_g: 3.45, alert: "FALL_DETECTED" }',
        detail: 'Reads heart rate, blood oxygen, motion spikes, and GPS directly off the sensors on the band.',
        ...LANDMARK_COORDS[0],
      },
      {
        id: 'stream',
        badge: '02 · LIVE RELAY',
        tapedLabel: 'Under 45ms over WS',
        title: 'Encrypted WebSocket Relay',
        protocol: 'WSS TLS 1.3 · JWT Handshake',
        payload: 'EVENT telemetry.frame · 28ms RTT · Verified',
        alertPayload: 'PRIORITY_EVENT emergency.fall · 19ms Dispatch',
        detail: 'Keeps a fast, authenticated WebSocket stream open so every reading shows up right away.',
        ...LANDMARK_COORDS[1],
      },
      {
        id: 'cloud',
        badge: '03 · CLOUD VAULT',
        tapedLabel: 'Node + MongoDB',
        title: 'Express API & MongoDB',
        protocol: 'REST API · Time-Series Logs',
        payload: 'POST /api/vitals -> 201 Saved',
        alertPayload: 'POST /api/alerts/escalate -> Caregiver Notified',
        detail: 'Logs incoming vitals to MongoDB, checks for sudden fall spikes, and triggers alerts when someone needs help.',
        ...LANDMARK_COORDS[2],
      },
      {
        id: 'dashboard',
        badge: '04 · LIVE SCREEN',
        tapedLabel: 'React + Live Map',
        title: 'React + MapLibre Dashboard',
        protocol: '60 FPS UI · Live GPS Pin',
        payload: 'Status: ALL GOOD · Map Synced',
        alertPayload: 'Status: SOS SENT · Location Flashing',
        detail: 'Plots heart rate trends, safe zones, and live GPS location right inside a clean React view.',
        ...LANDMARK_COORDS[3],
      },
    ],
  },
  cyberpulse: {
    id: 'cyberpulse',
    tabLabel: '02 · Cyber-Pulse (Arcade Game)',
    actionLabel: 'Test Shield Parry',
    alertActionLabel: 'Parry Active',
    nodes: [
      {
        id: 'esp32',
        badge: '01 · CONTROLS',
        tapedLabel: 'Mouse, Keys & Pad',
        title: 'Input & Controller Vibration',
        protocol: 'Pointer + Gamepad API · 120 Hz',
        payload: '{ axisX: 0.14, parryWindow: "READY", pad: "ON" }',
        alertPayload: '{ event: "PERFECT_PARRY", rumble: "PULSE" }',
        detail: 'Hooks up your mouse, keyboard, touch controls, or DualSense controller with instant vibration feedback.',
        ...LANDMARK_COORDS[0],
      },
      {
        id: 'stream',
        badge: '02 · GAME LOOP',
        tapedLabel: '60 FPS Combat Loop',
        title: 'Boss Waves & Shield Physics',
        protocol: 'requestAnimationFrame · Canvas 2D',
        payload: 'Boss HP: 4,200 · Shots Active: 18',
        alertPayload: 'DEFLECTED x4 Shots · Combo +3x',
        detail: 'Runs ship steering, boss attacks, and shield bounces at 60 FPS with zero external game engines.',
        ...LANDMARK_COORDS[1],
      },
      {
        id: 'cloud',
        badge: '03 · SOUND SYNTH',
        tapedLabel: 'Code-Made Audio',
        title: 'Web Audio Synthesizer',
        protocol: 'Oscillator + Filter · Real-Time',
        payload: 'Synth Ready · Zero MP3s Loaded',
        alertPayload: 'Playing: Shield Chime + Bass Sweep',
        detail: 'Generates laser zaps, parries, and boot chimes live from math oscillators—not a single MP3 file needed.',
        ...LANDMARK_COORDS[2],
      },
      {
        id: 'dashboard',
        badge: '04 · SCOREBOARD',
        tapedLabel: 'Trophies & Scores',
        title: 'Score & Trophy State',
        protocol: 'LocalStorage · Instant Retry',
        payload: 'FPS: 60 · Shield: 100%',
        alertPayload: 'TROPHY: Shield Master (+1,500)',
        detail: 'Tracks live FPS, shield health, pop-up trophies, and saves your best runs locally in the browser.',
        ...LANDMARK_COORDS[3],
      },
    ],
  },
  seasonal: {
    id: 'seasonal',
    tabLabel: '03 · @swagat10241/seasonal-particles',
    actionLabel: 'Test Click Shockwave',
    alertActionLabel: 'Shockwave Sent',
    nodes: [
      {
        id: 'esp32',
        badge: '01 · DATE PICKER',
        tapedLabel: '6 Indian Seasons',
        title: 'detectCurrentSeason() Helper',
        protocol: 'Zero Dependencies · Plain JS',
        payload: 'Current: Hemanta (Nov 1 – Jan 14)',
        alertPayload: 'Theme Swap: High-Contrast Frost Palette',
        detail: 'Automatically picks winter, spring, summer, monsoon rain, autumn leaves, or frost from today’s date.',
        ...LANDMARK_COORDS[0],
      },
      {
        id: 'stream',
        badge: '02 · WIND & CURSOR',
        tapedLabel: 'Avoids Your Mouse',
        title: 'Wind & Cursor Repulsion',
        protocol: 'Fast Distance Check · Zero GC',
        payload: 'Push Radius: 140px · Wind: +0.4',
        alertPayload: 'Shockwave Ring · Push Force 10',
        detail: 'Makes particles drift naturally in wind, dodge your cursor, and scatter outward whenever you click.',
        ...LANDMARK_COORDS[1],
      },
      {
        id: 'cloud',
        badge: '03 · DRAWING ENGINE',
        tapedLabel: 'Hand-Coded Shapes',
        title: 'Botanical Vector Drawer',
        protocol: 'Canvas 2D · Retina Sharp',
        payload: 'Drawing: Oak Leaves & Snow Stars',
        alertPayload: 'Burst: 3D Spin + Splash Ripples',
        detail: 'Sketches maple and oak leaves with tiny veins, 6-arm snow crystals, and raindrops right onto the canvas.',
        ...LANDMARK_COORDS[2],
      },
      {
        id: 'dashboard',
        badge: '04 · ANYWHERE USE',
        tapedLabel: 'Just 2.1 kB Gzipped',
        title: 'Separate Open-Source Repo',
        protocol: 'github:SWAGAT10241/seasonal-particles',
        payload: 'Frame Time: < 1ms · Smooth 60 FPS',
        alertPayload: 'Synced Across Portfolio & Demo',
        detail: 'Lives cleanly in its own repo so my portfolio—and any other project—just imports it cleanly.',
        ...LANDMARK_COORDS[3],
      },
    ],
  },
};

export function ArchitectureSchematic({ selectedNodeId, onSelectNode }) {
  const { theme } = useGame();
  const [projectId, setProjectId] = useState('trailguard');
  const [isTracing, setIsTracing] = useState(false);
  const [simAlert, setSimAlert] = useState(false);

  const isDark = theme === 'dark';
  const mapFile = isDark ? 'topology-map-dark.jpg' : 'topology-map.jpg';
  const topology = PROJECT_TOPOLOGIES[projectId] || PROJECT_TOPOLOGIES.trailguard;
  const activeNode =
    topology.nodes.find((n) => n.id === selectedNodeId) || topology.nodes[0];

  useEffect(() => {
    if (!isTracing) return;
    const sequence = ['esp32', 'stream', 'cloud', 'dashboard'];
    let stepIdx = 0;
    onSelectNode(sequence[0]);

    const timer = setInterval(() => {
      stepIdx += 1;
      if (stepIdx >= sequence.length) {
        setIsTracing(false);
        return;
      }
      onSelectNode(sequence[stepIdx]);
    }, 900);

    return () => clearInterval(timer);
  }, [isTracing, onSelectNode]);

  const activeIdx = topology.nodes.findIndex((n) => n.id === activeNode.id);

  return (
    <div className={`ed-map-card ${simAlert ? 'ed-map-alert-active' : ''}`}>
      {/* Project Topology Switcher Tabs */}
      <div className="ed-topology-bar">
        <div className="ed-topology-tabs" role="tablist" aria-label="Choose Project Topology">
          {Object.values(PROJECT_TOPOLOGIES).map((proj) => (
            <button
              key={proj.id}
              type="button"
              role="tab"
              aria-selected={projectId === proj.id}
              className={`ed-topo-tab ${projectId === proj.id ? 'active' : ''}`}
              onClick={() => {
                setProjectId(proj.id);
                setIsTracing(false);
                setSimAlert(false);
              }}
            >
              {proj.tabLabel}
            </button>
          ))}
        </div>

        <div className="ed-topo-actions">
          <button
            type="button"
            className={`ed-trace-btn ${simAlert ? 'alerting' : ''}`}
            onClick={() => {
              setSimAlert((prev) => !prev);
              if (!simAlert) setIsTracing(true);
            }}
          >
            {simAlert ? `⚡ ${topology.alertActionLabel}` : `⚡ ${topology.actionLabel}`}
          </button>
          <button
            type="button"
            className={`ed-trace-btn ${isTracing ? 'tracing' : ''}`}
            onClick={() => setIsTracing((prev) => !prev)}
          >
            {isTracing ? '● Tracing Signal...' : '▶ Trace Pipeline'}
          </button>
        </div>
      </div>

      {/* Hand-Painted Cartographic Watercolor Map Canvas with Interactive SVG Overlay */}
      <div className="ed-map-canvas">
        <img
          src={`${ENV.BASE_URL}art/${mapFile}`}
          alt="Hand-painted cartographic watercolor pipeline map"
          className="ed-map-bg-img"
          loading="lazy"
          decoding="async"
        />

        <svg
          className="ed-map-svg-overlay"
          viewBox="0 0 1020 574"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label={`Interactive System Topology Route for ${topology.tabLabel}`}
        >
          {/* Dashed hand-drawn route connecting the 4 painted landmarks */}
          <path
            d="M209,333 C305,315 340,210 420,201 C510,192 545,336 638,344 C720,350 755,220 821,195"
            fill="none"
            stroke={simAlert ? 'var(--ed-terracotta)' : 'var(--ed-accent)'}
            strokeWidth="3"
            strokeDasharray="8 7"
            strokeLinecap="round"
            className="ed-route-flow"
          />

          {/* Waypoint Pins aligned over painted landmarks */}
          {topology.nodes.map((node) => {
            const isSelected = activeNode.id === node.id;
            return (
              <g
                key={node.id}
                transform={`translate(${node.svgX}, ${node.svgY})`}
                onClick={() => {
                  setIsTracing(false);
                  onSelectNode(node.id);
                }}
                style={{ cursor: 'pointer' }}
              >
                {isSelected && (
                  <circle
                    r="22"
                    fill={simAlert ? 'var(--ed-terracotta)' : 'var(--ed-accent)'}
                    opacity="0.22"
                  />
                )}
                <circle
                  r={isSelected ? 10 : 7}
                  fill={isDark ? '#0e182d' : '#ffffff'}
                  stroke={
                    isSelected
                      ? simAlert
                        ? 'var(--ed-terracotta)'
                        : 'var(--ed-accent)'
                      : isDark
                        ? '#e2e8f0'
                        : '#182436'
                  }
                  strokeWidth={isSelected ? 3 : 2}
                />
                <circle
                  r="3.5"
                  fill={
                    isSelected
                      ? simAlert
                        ? 'var(--ed-terracotta)'
                        : 'var(--ed-accent)'
                      : isDark
                        ? '#e2e8f0'
                        : '#182436'
                  }
                />
              </g>
            );
          })}

          {/* Active Step / Alert Floating Marker */}
          <g transform={`translate(${activeNode.svgX}, ${activeNode.svgY - 28})`}>
            <rect
              x="-34"
              y="-12"
              width="68"
              height="18"
              rx="9"
              fill={simAlert ? 'var(--ed-terracotta)' : 'var(--ed-accent)'}
            />
            <text
              x="0"
              y="0"
              textAnchor="middle"
              fill="#ffffff"
              style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700 }}
            >
              {simAlert ? 'ALERT' : `STEP 0${activeIdx + 1}`}
            </text>
          </g>
        </svg>

        {/* Paper-Taped Interactive Pins */}
        <div className="ed-map-notes-layer">
          {topology.nodes.map((node) => {
            const isSelected = activeNode.id === node.id;
            return (
              <button
                key={node.id}
                type="button"
                className={`ed-taped-note ${isSelected ? 'active' : ''}`}
                style={{
                  left: `${node.xPct}%`,
                  top: `${node.yPct}%`,
                  '--note-tilt': node.tilt,
                }}
                onClick={() => {
                  setIsTracing(false);
                  onSelectNode(node.id);
                }}
              >
                <span className="ed-tape-strip" aria-hidden="true" />
                <span className="ed-taped-code">{node.badge}</span>
                <span className="ed-taped-say">{node.tapedLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Telemetry & Protocol Inspector */}
      <div className="ed-map-inspector">
        <div className="ed-map-node-pills">
          {topology.nodes.map((node) => (
            <button
              key={node.id}
              type="button"
              className={`ed-node-pill ${activeNode.id === node.id ? 'active' : ''}`}
              onClick={() => {
                setIsTracing(false);
                onSelectNode(node.id);
              }}
            >
              {node.badge}
            </button>
          ))}
        </div>

        <div className="ed-map-detail-box">
          <div className="ed-map-detail-top">
            <div className="ed-map-detail-head">
              <span className="ed-mono-tag">
                {activeNode.badge} · {activeNode.protocol}
              </span>
              <h4>{activeNode.title}</h4>
            </div>
            <code className={`ed-payload-chip ${simAlert ? 'alert' : ''}`}>
              {simAlert ? activeNode.alertPayload : activeNode.payload}
            </code>
          </div>
          <p>{activeNode.detail}</p>
        </div>
      </div>
    </div>
  );
}
