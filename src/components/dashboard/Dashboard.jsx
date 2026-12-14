/**
 * @fileoverview Editorial Developer Showcase & PlayStation OS Console Hub
 * Dual-theme editorial scroll experience combining Obsidian PlayStation OS
 * aesthetics and Warm Archival Hardware Blueprint paper aesthetics.
 */
import React, { useEffect, useRef, useState } from 'react';
import { LeaderboardModal } from './LeaderboardModal.jsx';
import { SeasonModal } from './SeasonModal.jsx';
import {
  CrestEmblem,
  HorizonPanorama,
  ArchitectureSchematic,
  SpotIllustration,
  TimelineArt,
  WatercolorDivider,
} from './EditorialIllustrations.jsx';
import { useGame } from '../../hooks/useGame.js';
import { SCREENS } from '../../context/gameReducer.js';
import { audioEngine } from '../../game/audio/AudioEngine.js';
import { ENV } from '../../config/env.js';
import { formatScore } from '../../utils/formatters.js';
import { SEASON_PRESETS } from '../../config/season.config.js';

const MILESTONES = [
  {
    tag: '01 · ON THE WORKBENCH',
    art: 'embedded',
    title: 'Wiring up the ESP32',
    desc: 'Reading heart-rate, motion spikes, and GPS data reliably over I2C and UART before any cloud code starts.',
  },
  {
    tag: '02 · IN CAD',
    art: 'cad',
    title: 'Cases made to wear',
    desc: 'Sketching compact 3D enclosures on GrabCAD so a bare circuit board feels sturdy and comfortable.',
  },
  {
    tag: '03 · THE BACKEND',
    art: 'cloud',
    title: 'Getting data off the chip',
    desc: 'Streaming readings over Node.js, Express, and WebSockets straight into MongoDB without dropping alerts.',
  },
  {
    tag: '04 · PLAYFUL INTERFACES',
    art: 'arcade',
    title: 'Canvas games & Web Audio',
    desc: 'Building Cyber-Pulse on HTML5 Canvas with sound effects synthesized live in code—no MP3 files needed.',
  },
  {
    tag: '05 · SHARING IT BACK',
    art: 'seasons',
    title: 'Packaging open-source tools',
    desc: 'Spinning the seasonal particle engine out into @swagat10241/seasonal-particles so anyone can drop it in.',
  },
];

const STACK_GROUPS = [
  {
    eyebrow: 'HARDWARE',
    variant: 'embedded',
    title: 'Embedded & CAD',
    items: ['C / C++', 'ESP32', 'Biometric Sensors', 'GPS Modules', '3D CAD'],
  },
  {
    eyebrow: 'SERVER',
    variant: 'cloud',
    title: 'Backend & Data',
    items: ['Node.js', 'Express.js', 'WebSockets', 'MongoDB', 'REST & Auth'],
  },
  {
    eyebrow: 'BROWSER',
    variant: 'canvas',
    title: 'Frontend & Motion',
    items: ['React 18', 'Vite', 'Canvas 2D', 'MapLibre GL', 'Web Audio API'],
  },
];

const FAQ_ITEMS = [
  {
    q: 'What kind of roles or projects are you looking for right now?',
    a: 'I’m open to software & IoT engineering internships, full-stack product builds, and open-source collaborations—especially work that bridges physical hardware with responsive web apps.',
  },
  {
    q: 'How do you take an IoT project from a bare chip to a live web app?',
    a: 'I start at the workbench getting ESP32 sensors and GPS readings stable while sketching 3D cases in CAD. From there I build the Express, WebSocket, and MongoDB backend and finish with a React interface on top.',
  },
  {
    q: 'How do TrailGuard’s wearable sensors and web dashboard stay in sync?',
    a: 'The ESP32 streams heart-rate/SpO₂ vitals, motion telemetry, and GPS coordinates to the Node.js & Express server, which logs data to MongoDB and pushes real-time updates to the React + MapLibre dashboard.',
  },
  {
    q: 'Can I use @swagat10241/seasonal-particles in my own project?',
    a: 'Yes! It’s MIT-licensed, zero-dependency, and published in its own standalone repository so you can drop it into React, Next.js, Vue, Svelte, or plain Canvas 2D at around 2.1 kB gzipped.',
  },
  {
    q: 'Where can I check out your code, 3D hardware models, or live demos?',
    a: 'Everything is open and public: my web and embedded repos are on GitHub, my 3D enclosures are on GrabCAD, and you can play Cyber-Pulse right here or try the standalone seasonal-particles playground.',
  },
];

const SOCIAL_LINKS = [
  { label: 'GitHub', href: 'https://github.com/SWAGAT10241' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/swagat-sourav-dhar' },
  { label: 'X / Twitter', href: 'https://x.com/Swagat10241' },
  { label: 'GrabCAD', href: 'https://grabcad.com/swagat.sourav.dhar-1' },
];

export function Dashboard() {
  const {
    navigateTo,
    openModal,
    closeModal,
    activeModal,
    highScore,
    triggerToast,
    activeSeason,
    theme,
    toggleTheme,
  } = useGame();

  const [selectedNodeId, setSelectedNodeId] = useState('esp32');
  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const [inquiryTopic, setInquiryTopic] = useState('Internship / Engineering Role');
  const [visitorName, setVisitorName] = useState('');
  const [visitorEmail, setVisitorEmail] = useState('');
  const [visitorNote, setVisitorNote] = useState('');
  const [submittedNote, setSubmittedNote] = useState(null);
  const [timelineProgress, setTimelineProgress] = useState(0);

  const timelineRef = useRef(null);
  const rootRef = useRef(null);

  const seasonInfo = SEASON_PRESETS[activeSeason];
  const storyArtUrl = `${ENV.BASE_URL}art/${theme === 'dark' ? 'spot-iot-dark.png' : 'spot-iot.png'}`;
  const gamePreviewUrl = `${ENV.BASE_URL}gameplay-demo.gif`;

  const handleLaunchGame = () => {
    audioEngine.init();
    audioEngine.bootChime();
    navigateTo(SCREENS.GAME);
    setTimeout(() => {
      triggerToast('STAGE 07 COMBAT PROTOCOL', 'Defeat the Omega Dreadnought');
    }, 1200);
  };

  // Scroll-reveal observer & timeline ink-line fill
  useEffect(() => {
    const revealEls = rootRef.current?.querySelectorAll('[data-reveal]');
    if (!revealEls || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealEls.forEach((el) => observer.observe(el));

    const handleScroll = () => {
      if (!timelineRef.current) return;
      const rect = timelineRef.current.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const total = rect.height;
      const passed = vh * 0.65 - rect.top;
      const ratio = Math.max(0, Math.min(1, passed / Math.max(1, total)));
      setTimelineProgress(ratio);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText('swagatsourav10241@gmail.com');
      triggerToast('EMAIL COPIED', 'swagatsourav10241@gmail.com');
    } catch {
      triggerToast('DIRECT CONTACT', 'swagatsourav10241@gmail.com');
    }
  };

  const handleSendNote = (e) => {
    e.preventDefault();
    const sender = visitorName.trim() || 'Portfolio Visitor';
    const replyTo = visitorEmail.trim();
    const msg =
      visitorNote.trim() ||
      `Hi Swagat, I explored your portfolio and would love to connect regarding ${inquiryTopic}.`;

    const formatted = `To: swagatsourav10241@gmail.com\nSubject: [${inquiryTopic}] from ${sender}${replyTo ? ` (${replyTo})` : ''}\n\n${msg}`;
    const mailtoHref = `mailto:swagatsourav10241@gmail.com?subject=${encodeURIComponent(
      `[${inquiryTopic}] from ${sender}`
    )}&body=${encodeURIComponent(replyTo ? `${msg}\n\nReply-To: ${replyTo}` : msg)}`;

    setSubmittedNote({ sender, replyTo, topic: inquiryTopic, msg, formatted, mailtoHref });
    triggerToast('NOTE PREPARED', 'Ready to send or copy');
  };

  const handleCopyPreparedMessage = async () => {
    if (!submittedNote) return;
    try {
      await navigator.clipboard.writeText(submittedNote.formatted);
      triggerToast('MESSAGE COPIED', 'Paste into your preferred email client');
    } catch {
      triggerToast('READY TO SEND', 'Click Open Email App below');
    }
  };

  return (
    <div ref={rootRef} className="ed-container" id="top">
      {/* 1. HERO SECTION */}
      <section className="ed-hero">
        <div className="ed-hero-content ed-reveal is-visible">
          <CrestEmblem />
          <p className="ed-eyebrow">
            IOT ENGINEERING · FULL-STACK &amp; WEB EXPERIMENTS
          </p>
          <h1 className="ed-hero-title">Swagat Sourav Dhar</h1>
          <p className="ed-hero-subtitle">
            I build connected microcontroller devices, real-time web apps, and playful experiments on the browser canvas.
          </p>

          <div className="ed-hero-controls">
            <button
              type="button"
              className="ed-btn-primary"
              onClick={() => {
                document.getElementById('builds')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              See What I’ve Built ↓
            </button>
            <button
              type="button"
              className="ed-btn-secondary"
              onClick={handleLaunchGame}
            >
              ▶ Play Cyber-Pulse ({formatScore(highScore)})
            </button>
          </div>

          <div className="ed-hero-status-row">
            <button
              type="button"
              className="ed-status-chip"
              onClick={() => openModal('SEASON_SELECT')}
            >
              {seasonInfo?.icon} Season: <strong>{seasonInfo?.label}</strong>
            </button>
            <button
              type="button"
              className="ed-status-chip"
              onClick={toggleTheme}
            >
              {theme === 'dark' ? '☀️ Switch to Paper Mode' : '🌙 Switch to Night Mode'}
            </button>
          </div>
        </div>

        <HorizonPanorama />
      </section>

      {/* 2. ENGINEERING STORY SECTION */}
      <section id="story" className="ed-section ed-reveal" data-reveal>
        <div className="ed-story-grid">
          <div className="ed-story-copy">
            <p className="ed-eyebrow">A LITTLE ABOUT ME</p>
            <h2 className="ed-section-title">
              From circuit boards on my desk to things you can play in a browser.
            </h2>
            <p className="ed-body-text">
              I’m Swagat, a Computer Science undergrad studying IoT. Most days I’m either wiring sensors onto an ESP32, sketching quick 3D cases in CAD, or writing Node.js and React code to bring the data onto a screen.
            </p>
            <p className="ed-body-text">
              I like software that feels alive and stays snappy without giant dependencies. Try moving your cursor or clicking in open space—the falling leaves and snowflakes react to you in real time.
            </p>
          </div>

          <div className="ed-story-visual">
            <img
              src={storyArtUrl}
              alt="Watercolor study of ESP32 silicon hardware beside an olive twig"
              className="ed-story-art-img"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </section>

      {/* 3. INTERACTIVE SYSTEM ARCHITECTURE MAP */}
      <WatercolorDivider />
      <section id="architecture" className="ed-section ed-reveal" data-reveal>
        <div className="ed-section-head">
          <p className="ed-eyebrow">UNDER THE HOOD</p>
          <h2 className="ed-section-title">How a heartbeat turns into a live screen.</h2>
          <p className="ed-section-sub">
            Click any pinned note on the map (or hit Trace) to follow how data moves through my projects—from hardware pins all the way to your browser.
          </p>
        </div>

        <ArchitectureSchematic
          selectedNodeId={selectedNodeId}
          onSelectNode={setSelectedNodeId}
        />
      </section>

      {/* 4. THREE FLAGSHIP BUILDS SHOWCASE */}
      <WatercolorDivider />
      <section id="builds" className="ed-section ed-reveal" data-reveal>
        <div className="ed-section-head">
          <p className="ed-eyebrow">THINGS I’VE BUILT</p>
          <h2 className="ed-section-title">Three projects I’ve poured time into.</h2>
        </div>

        <div className="ed-builds-grid">
          {/* Build 1: TrailGuard */}
          <article className="ed-build-card">
            <div className="ed-build-top">
              <span className="ed-mono-tag">HARDWARE &amp; CLOUD</span>
              <span className="ed-badge-pill">ESP32 + REACT</span>
            </div>
            <SpotIllustration variant="hardware" />
            <h3 className="ed-card-title">TrailGuard / SWAAS</h3>
            <p className="ed-card-desc">
              A wearable safety band built on an ESP32. It watches heart rate, blood oxygen, and sudden falls, then streams live GPS coordinates straight to a React dashboard.
            </p>
            <ul className="ed-card-specs">
              <li>ESP32 heart-rate &amp; fall sensors</li>
              <li>Real-time Node.js &amp; MongoDB alerts</li>
              <li>Live MapLibre GPS location map</li>
            </ul>
            <div className="ed-card-actions">
              <a
                href="https://github.com/SWAGAT10241/Smart-Wearable"
                target="_blank"
                rel="noreferrer"
                className="ed-btn-outline"
              >
                View on GitHub ↗
              </a>
              <button
                type="button"
                className="ed-link-btn"
                onClick={() => {
                  setSelectedNodeId('esp32');
                  document.getElementById('architecture')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                See Map Flow →
              </button>
            </div>
          </article>

          {/* Build 2: Cyber-Pulse Arcade */}
          <article className="ed-build-card ed-build-featured">
            <div className="ed-build-top">
              <span className="ed-mono-tag">BROWSER ARCADE</span>
              <span className="ed-badge-pill">PLAYABLE NOW</span>
            </div>
            <div className="ed-build-media">
              <img
                src={gamePreviewUrl}
                alt="Cyber-Pulse: Void Breaker Gameplay"
                loading="lazy"
                decoding="async"
              />
              <span className="ed-media-badge">BEST SCORE · {formatScore(highScore)}</span>
            </div>
            <h3 className="ed-card-title">Cyber-Pulse: Void Breaker</h3>
            <p className="ed-card-desc">
              A PlayStation-inspired boss fight game I built on HTML5 Canvas—complete with timed shield parries, synth sound effects made in code, and controller rumble.
            </p>
            <div className="ed-card-actions">
              <button
                type="button"
                className="ed-btn-primary"
                onClick={handleLaunchGame}
              >
                ▶ Play Now
              </button>
              <button
                type="button"
                className="ed-link-btn"
                onClick={() => openModal('LEADERBOARD')}
              >
                Scores →
              </button>
            </div>
          </article>

          {/* Build 3: seasonal-particles */}
          <article className="ed-build-card">
            <div className="ed-build-top">
              <span className="ed-mono-tag">OPEN SOURCE · 2.1 KB</span>
              <span className="ed-badge-pill">ZERO DEPENDENCIES</span>
            </div>
            <SpotIllustration variant="seasons" />
            <h3 className="ed-card-title">@swagat10241/seasonal-particles</h3>
            <p className="ed-card-desc">
              The small, dependency-free Canvas library running behind this page. It sketches maple leaves, sakura petals, monsoon rain, and snow across six Indian seasons.
            </p>
            <ul className="ed-card-specs">
              <li>Maple &amp; oak leaves with fine veins</li>
              <li>Snow crystals &amp; rain splash ripples</li>
              <li>Clean TypeScript types &amp; guides</li>
            </ul>
            <div className="ed-card-actions">
              <a
                href="https://swagat10241.github.io/seasonal-particles/"
                target="_blank"
                rel="noreferrer"
                className="ed-btn-outline"
              >
                Try Playground ↗
              </a>
              <button
                type="button"
                className="ed-link-btn"
                onClick={() => openModal('SEASON_SELECT')}
              >
                Change Season →
              </button>
            </div>
          </article>
        </div>
      </section>

      {/* 5. SCROLL-DRAWN VERTICAL TIMELINE */}
      <WatercolorDivider />
      <section id="timeline" className="ed-section ed-reveal" data-reveal>
        <div className="ed-section-head">
          <p className="ed-eyebrow">HOW I WORK</p>
          <h2 className="ed-section-title">Step by step, board to browser.</h2>
        </div>

        <div ref={timelineRef} className="ed-timeline ed-journal-timeline">
          <div className="ed-timeline-track" aria-hidden="true">
            <div
              className="ed-timeline-ink"
              style={{ transform: `scaleY(${timelineProgress})` }}
            />
          </div>

          {MILESTONES.map((step, idx) => {
            const textLeft = idx % 2 === 0;
            return (
              <div
                key={step.tag}
                className={`ed-journal-row ${textLeft ? 'text-left' : 'text-right'}`}
              >
                <div className="ed-timeline-dot" aria-hidden="true" />
                <div className="ed-journal-copy">
                  <span className="ed-mono-tag">{step.tag}</span>
                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>
                </div>
                <div className="ed-journal-media">
                  <TimelineArt artType={step.art} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. CORE STACK MATRIX */}
      <WatercolorDivider />
      <section id="stack" className="ed-section ed-reveal" data-reveal>
        <div className="ed-section-head">
          <p className="ed-eyebrow">TOOLS I REACH FOR</p>
          <h2 className="ed-section-title">What’s usually open on my laptop.</h2>
        </div>

        <div className="ed-stack-grid">
          {STACK_GROUPS.map((group) => (
            <div key={group.title} className="ed-stack-card">
              <SpotIllustration variant={group.variant} />
              <span className="ed-mono-tag">{group.eyebrow}</span>
              <h3>{group.title}</h3>
              <div className="ed-chip-list">
                {group.items.map((item) => (
                  <span key={item} className="ed-stack-chip">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. SPLIT COLLABORATE / CONTACT CARD */}
      <section id="contact" className="ed-section ed-reveal" data-reveal>
        <div className="ed-split-card">
          <div className="ed-split-left">
            <p className="ed-eyebrow">SAY HELLO</p>
            <h2 className="ed-split-title">Want to build something together?</h2>
            <p className="ed-split-copy">
              I’m always glad to chat about internships, IoT hardware prototypes, full-stack ideas, or playful web experiments. Drop a note here or find me below.
            </p>

            <div className="ed-social-grid">
              {SOCIAL_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="ed-social-pill"
                >
                  {link.label} ↗
                </a>
              ))}
            </div>

            <button
              type="button"
              className="ed-copy-email-btn"
              onClick={handleCopyEmail}
            >
              📋 Copy: swagatsourav10241@gmail.com
            </button>
          </div>

          {submittedNote ? (
            <div className="ed-split-right ed-form-confirmed">
              <span className="ed-mono-tag">READY TO SEND · {submittedNote.topic}</span>
              <h3 className="ed-card-title">Thanks, {submittedNote.sender}!</h3>
              <p className="ed-body-text">
                Your note is ready below. Open it straight in your mail app or copy it to your clipboard:
              </p>
              <pre className="ed-note-preview">{submittedNote.msg}</pre>
              <div className="ed-confirmed-actions">
                <a href={submittedNote.mailtoHref} className="ed-btn-primary">
                  Open Email App ↗
                </a>
                <button
                  type="button"
                  className="ed-btn-secondary"
                  onClick={handleCopyPreparedMessage}
                >
                  📋 Copy Formatted Note
                </button>
                <button
                  type="button"
                  className="ed-link-btn"
                  onClick={() => setSubmittedNote(null)}
                >
                  Edit Note
                </button>
              </div>
            </div>
          ) : (
            <form className="ed-split-right" onSubmit={handleSendNote}>
              <div className="ed-form-row">
                <div className="ed-form-field">
                  <label htmlFor="visitor-name">YOUR NAME</label>
                  <input
                    id="visitor-name"
                    type="text"
                    placeholder="e.g. Alex Chen"
                    value={visitorName}
                    onChange={(e) => setVisitorName(e.target.value)}
                  />
                </div>
                <div className="ed-form-field">
                  <label htmlFor="visitor-email">YOUR EMAIL</label>
                  <input
                    id="visitor-email"
                    type="email"
                    placeholder="alex@company.com"
                    value={visitorEmail}
                    onChange={(e) => setVisitorEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="ed-form-field">
                <label>COLLABORATION FOCUS</label>
                <div className="ed-topic-pills">
                  {[
                    'Internship / Engineering Role',
                    'IoT & Embedded System',
                    'Full-Stack / Creative Web',
                  ].map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      className={`ed-topic-btn ${inquiryTopic === topic ? 'active' : ''}`}
                      onClick={() => setInquiryTopic(topic)}
                    >
                      {topic}
                    </button>
                  ))}
                </div>
              </div>

              <div className="ed-form-field">
                <label htmlFor="visitor-note">PROJECT OR MESSAGE NOTE</label>
                <textarea
                  id="visitor-note"
                  rows={3}
                  placeholder="Tell me what you're building or share an opportunity..."
                  value={visitorNote}
                  onChange={(e) => setVisitorNote(e.target.value)}
                />
              </div>

              <button type="submit" className="ed-btn-primary ed-submit-btn">
                Prepare &amp; Send Reply ↗
              </button>
            </form>
          )}
        </div>
      </section>

      {/* 8. FAQ ACCORDION */}
      <WatercolorDivider />
      <section id="faq" className="ed-section ed-reveal" data-reveal>
        <div className="ed-section-head">
          <p className="ed-eyebrow">GOOD TO KNOW</p>
          <h2 className="ed-section-title">A few questions people ask.</h2>
        </div>

        <div className="ed-faq-list">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div key={item.q} className={`ed-faq-item ${isOpen ? 'open' : ''}`}>
                <button
                  type="button"
                  className="ed-faq-trigger"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                >
                  <span className="ed-faq-question">{item.q}</span>
                  <span className="ed-faq-icon" aria-hidden="true">
                    {isOpen ? '−' : '+'}
                  </span>
                </button>
                {isOpen && <p className="ed-faq-answer">{item.a}</p>}
              </div>
            );
          })}
        </div>
      </section>

      {/* EDITORIAL COLOPHON FOOTER */}
      <footer className="ed-footer">
        <p className="ed-footer-signoff">
          Made by <em>Swagat Sourav Dhar</em> · Built with React, Vite &amp;{' '}
          <a
            href="https://github.com/SWAGAT10241/seasonal-particles"
            target="_blank"
            rel="noreferrer"
          >
            @swagat10241/seasonal-particles
          </a>
        </p>
        <div className="ed-footer-links">
          <a href="#top">Back to Top ↑</a>
          <button type="button" onClick={() => openModal('SEASON_SELECT')}>
            Seasons
          </button>
          <button type="button" onClick={() => openModal('LEADERBOARD')}>
            Arcade Scores
          </button>
        </div>
      </footer>

      <LeaderboardModal
        isOpen={activeModal === 'LEADERBOARD'}
        onClose={closeModal}
      />
      <SeasonModal
        isOpen={activeModal === 'SEASON_SELECT'}
        onClose={closeModal}
      />
    </div>
  );
}
