/**
 * @fileoverview Ambient Seasonal Atmosphere Canvas
 * Renders zero-dependency @swagat10241/seasonal-particles cleanly over the watercolor
 * editorial canvas; keeps PlayStation sine ribbons for Arcade gameplay mode.
 */
import React, { useEffect, useRef } from 'react';
import { useGame } from '../../hooks/useGame.js';
import { SeasonalParticles } from '@swagat10241/seasonal-particles';
import { SEASON_PRESETS, SEASONS } from '../../config/season.config.js';
import { SCREENS } from '../../context/gameReducer.js';

export function BackgroundWaves() {
  const canvasRef = useRef(null);
  const particleEngineRef = useRef(null);
  const { activeSeason, theme, currentScreen } = useGame();
  const seasonRef = useRef(activeSeason);
  const themeRef = useRef(theme);
  const screenRef = useRef(currentScreen);

  useEffect(() => {
    seasonRef.current = activeSeason;
    if (particleEngineRef.current) {
      particleEngineRef.current.setSeason(activeSeason);
    }
  }, [activeSeason]);

  useEffect(() => {
    themeRef.current = theme;
    if (particleEngineRef.current) {
      particleEngineRef.current.setTheme(theme);
    }
  }, [theme]);

  useEffect(() => {
    screenRef.current = currentScreen;
  }, [currentScreen]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let step = 0;
    let rafId = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      if (particleEngineRef.current) {
        particleEngineRef.current.resize(canvas.width, canvas.height);
      }
    };

    resize();
    window.addEventListener('resize', resize);

    const particles = new SeasonalParticles(canvas.width, canvas.height, {
      season: seasonRef.current,
      theme: themeRef.current,
    });
    particleEngineRef.current = particles;

    const onMouseMove = (e) => {
      particles.onMouseMove(e.clientX, e.clientY);
    };
    const onMouseLeave = () => {
      particles.onPointerLeave();
    };
    const onClick = (e) => {
      if (e.target && e.target.closest && e.target.closest('button, a, input, select, textarea, summary')) {
        return;
      }
      particles.onClick(e.clientX, e.clientY);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mouseleave', onMouseLeave, { passive: true });
    window.addEventListener('click', onClick, { passive: true });

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      step += 0.015;

      // Render PlayStation sine ribbons strictly in Arcade mode so the watercolor
      // editorial paper background remains calm, crisp, and museum-grade.
      if (screenRef.current === SCREENS.GAME) {
        const currentSeason = seasonRef.current;
        const currentPreset = SEASON_PRESETS[currentSeason] || SEASON_PRESETS[SEASONS.WINTER];
        const colors = currentPreset.waveColors;

        for (let layer = 0; layer < 4; layer++) {
          ctx.beginPath();
          const freq = 0.0025 + layer * 0.001;
          const amp = 28 + layer * 12;
          const offset = canvas.height * 0.68 + layer * 26;

          for (let x = 0; x <= canvas.width; x += 18) {
            const y = offset + Math.sin(x * freq + step + layer * 1.45) * amp;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }

          ctx.strokeStyle = colors[layer] || colors[0];
          ctx.lineWidth = 2.4;
          ctx.stroke();
        }
      }

      particles.update();
      particles.draw(ctx);

      rafId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseleave', onMouseLeave);
      window.removeEventListener('click', onClick);
    };
  }, []);

  return <canvas ref={canvasRef} className="bg-canvas" aria-hidden="true" />;
}
