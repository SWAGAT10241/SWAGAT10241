/**
 * @fileoverview Editorial Navigation Header with Dual-Theme Toggle & Console Controls
 */
import React from 'react';
import { useGame } from '../../hooks/useGame.js';
import { SEASON_PRESETS } from '../../config/season.config.js';
import { audioEngine } from '../../game/audio/AudioEngine.js';
import { SCREENS } from '../../context/gameReducer.js';

const NAV_LINKS = [
  { href: '#story', label: 'STORY' },
  { href: '#architecture', label: 'SYSTEM MAP' },
  { href: '#builds', label: 'BUILDS' },
  { href: '#timeline', label: 'TIMELINE' },
  { href: '#stack', label: 'STACK' },
  { href: '#faq', label: 'Q&A' },
];

export function Header() {
  const {
    theme,
    toggleTheme,
    openModal,
    activeSeason,
    audioEnabled,
    toggleAudio,
    navigateTo,
    triggerToast,
  } = useGame();

  const currentIcon = SEASON_PRESETS[activeSeason]?.icon || '❄️';

  const handleLaunchGame = () => {
    audioEngine.init();
    audioEngine.bootChime();
    navigateTo(SCREENS.GAME);
    setTimeout(() => {
      triggerToast('STAGE 07 COMBAT PROTOCOL', 'Defeat the Omega Dreadnought');
    }, 1200);
  };

  return (
    <header className="ed-header">
      <div className="ed-header-inner">
        <a href="#top" className="ed-monogram" aria-label="Swagat Sourav Dhar — Back to top">
          <span className="ed-monogram-glyph">S</span>
          <span className="ed-monogram-dot" aria-hidden="true" />
          <span className="ed-monogram-code">10241</span>
        </a>

        <nav className="ed-nav" aria-label="Primary sections">
          {NAV_LINKS.map((item) => (
            <a key={item.href} href={item.href} className="ed-nav-link">
              {item.label}
            </a>
          ))}
        </nav>

        <div className="ed-header-actions">
          <button
            type="button"
            className="ed-icon-pill"
            onClick={toggleTheme}
            title={
              theme === 'dark'
                ? 'Switch to Paper Mode (Light)'
                : 'Switch to Night Mode (Obsidian)'
            }
            aria-label={theme === 'dark' ? 'Switch to Paper Mode' : 'Switch to Night Mode'}
          >
            <span aria-hidden="true">{theme === 'dark' ? '☀️' : '🌙'}</span>
            <span className="ed-pill-text">{theme === 'dark' ? 'PAPER MODE' : 'NIGHT MODE'}</span>
          </button>

          <button
            type="button"
            className="ed-icon-pill"
            onClick={() => openModal('SEASON_SELECT')}
            title="Configure Seasonal Weather"
            aria-label="Select Season"
          >
            <span aria-hidden="true">{currentIcon}</span>
            <span className="ed-pill-text hide-sm">{SEASON_PRESETS[activeSeason]?.tag?.toUpperCase() || 'SEASON'}</span>
          </button>

          <button
            type="button"
            className="ed-icon-pill ed-audio-btn"
            onClick={toggleAudio}
            title={audioEnabled ? 'Mute Audio' : 'Enable Audio'}
            aria-label={audioEnabled ? 'Mute Audio' : 'Enable Audio'}
          >
            {audioEnabled ? '🔊' : '🔇'}
          </button>

          <button
            type="button"
            className="ed-cta-btn"
            onClick={handleLaunchGame}
          >
            ▶ PLAY ARCADE
          </button>
        </div>
      </div>
    </header>
  );
}
