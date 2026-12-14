/**
 * @fileoverview Central State Management Context Provider
 */
import { createContext, useReducer, useEffect, useCallback, useMemo } from 'react';
import { gameReducer, initialState, ACTION_TYPES, SCREENS } from './gameReducer.js';
import { storage } from '../utils/storage.js';
import { audioEngine } from '../game/audio/AudioEngine.js';
import { SEASONS, resolveActiveSeason } from '../config/season.config.js';

const STORAGE_KEY_HIGH_SCORE = 'swagat_cyberpulse_highscore';
const STORAGE_KEY_AUDIO_MUTED = 'swagat_cyberpulse_audiomuted';
const STORAGE_KEY_SEASON = 'swagat_cyberpulse_season';
const STORAGE_KEY_THEME = 'swagat_editorial_theme_v2';

export const GameContext = createContext(null);

export function GameProvider({ children }) {
  const [state, dispatch] = useReducer(gameReducer, initialState, (init) => {
    const savedHighScore = storage.get(STORAGE_KEY_HIGH_SCORE, 0);
    const audioMuted = storage.get(STORAGE_KEY_AUDIO_MUTED, false);
    const savedSeason = storage.get(STORAGE_KEY_SEASON, SEASONS.AUTO);
    const savedTheme = storage.get(STORAGE_KEY_THEME, 'light');
    return {
      ...init,
      highScore: savedHighScore,
      audioEnabled: !audioMuted,
      season: savedSeason,
      theme: savedTheme === 'dark' ? 'dark' : 'light',
    };
  });

  // Sync high score to local storage
  useEffect(() => {
    storage.set(STORAGE_KEY_HIGH_SCORE, state.highScore);
  }, [state.highScore]);

  // Sync audio enabled state with AudioEngine
  useEffect(() => {
    audioEngine.setEnabled(state.audioEnabled);
    storage.set(STORAGE_KEY_AUDIO_MUTED, !state.audioEnabled);
  }, [state.audioEnabled]);

  // Sync season preference to local storage
  useEffect(() => {
    storage.set(STORAGE_KEY_SEASON, state.season);
  }, [state.season]);

  // Sync visual theme polarity & active screen to DOM and storage
  useEffect(() => {
    storage.set(STORAGE_KEY_THEME, state.theme);
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.theme = state.theme;
      const metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme) {
        metaTheme.setAttribute('content', state.theme === 'light' ? '#f8f7f3' : '#070b14');
      }
    }
  }, [state.theme]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.screen = state.currentScreen;
    }
  }, [state.currentScreen]);

  // Navigation actions
  const navigateTo = useCallback((screen) => {
    dispatch({ type: ACTION_TYPES.SET_SCREEN, payload: screen });
  }, []);

  const openModal = useCallback((modalName) => {
    dispatch({ type: ACTION_TYPES.OPEN_MODAL, payload: modalName });
  }, []);

  const closeModal = useCallback(() => {
    dispatch({ type: ACTION_TYPES.CLOSE_MODAL });
  }, []);

  // In-Game state dispatches
  const updateScore = useCallback((score) => {
    dispatch({ type: ACTION_TYPES.UPDATE_SCORE, payload: score });
  }, []);

  const updateHealth = useCallback((hp) => {
    dispatch({ type: ACTION_TYPES.UPDATE_HEALTH, payload: hp });
  }, []);

  const updateBossHp = useCallback((hp) => {
    dispatch({ type: ACTION_TYPES.UPDATE_BOSS_HP, payload: hp });
  }, []);

  const updateFps = useCallback((fps) => {
    dispatch({ type: ACTION_TYPES.UPDATE_FPS, payload: fps });
  }, []);

  // Notifications
  const triggerToast = useCallback((title, message) => {
    dispatch({
      type: ACTION_TYPES.TRIGGER_TOAST,
      payload: { title, message },
    });
    audioEngine.trophy();
    setTimeout(() => {
      dispatch({ type: ACTION_TYPES.DISMISS_TOAST });
    }, 4000);
  }, []);

  const toggleAudio = useCallback(() => {
    dispatch({ type: ACTION_TYPES.TOGGLE_AUDIO });
  }, []);

  const setGamepadConnected = useCallback((connected) => {
    dispatch({ type: ACTION_TYPES.SET_GAMEPAD_STATUS, payload: connected });
  }, []);

  const triggerGameOver = useCallback((data) => {
    dispatch({ type: ACTION_TYPES.GAME_OVER, payload: data });
  }, []);

  const setSeason = useCallback((season) => {
    dispatch({ type: ACTION_TYPES.SET_SEASON, payload: season });
  }, []);

  const toggleTheme = useCallback(() => {
    dispatch({ type: ACTION_TYPES.TOGGLE_THEME });
  }, []);

  const setTheme = useCallback((theme) => {
    dispatch({ type: ACTION_TYPES.SET_THEME, payload: theme });
  }, []);

  const activeSeason = useMemo(
    () => resolveActiveSeason(state.season),
    [state.season]
  );

  const value = useMemo(
    () => ({
      ...state,
      activeSeason,
      setSeason,
      toggleTheme,
      setTheme,
      navigateTo,
      openModal,
      closeModal,
      updateScore,
      updateHealth,
      updateBossHp,
      updateFps,
      triggerToast,
      toggleAudio,
      setGamepadConnected,
      triggerGameOver,
    }),
    [
      state,
      activeSeason,
      setSeason,
      toggleTheme,
      setTheme,
      navigateTo,
      openModal,
      closeModal,
      updateScore,
      updateHealth,
      updateBossHp,
      updateFps,
      triggerToast,
      toggleAudio,
      setGamepadConnected,
      triggerGameOver,
    ]
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

