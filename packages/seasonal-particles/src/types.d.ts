/**
 * TypeScript Type Definitions for @swagat10241/seasonal-particles
 */

export type SeasonType =
  | 'auto'
  | 'shishira'
  | 'vasanta'
  | 'grishma'
  | 'varsha'
  | 'sharad'
  | 'hemanta'
  | 'winter'
  | 'spring'
  | 'summer'
  | 'rain'
  | 'autumn'
  | 'prewinter'
  | 'waves';

export type ThemeMode = 'dark' | 'light';

export interface ParticleEngineOptions {
  /** Active season preset (default: 'auto') */
  season?: SeasonType;
  /** Color theme polarity: 'dark' or 'light' (default: 'dark') */
  theme?: ThemeMode;
  /** Number of active particles (auto-scaled on mobile if > 50) */
  particleCount?: number;
  /** Global simulation velocity multiplier (default: 1.0) */
  speed?: number;
  /** Base horizontal wind velocity override */
  wind?: number;
  /** Enables cursor repulsion and click shockwaves (default: true) */
  interactive?: boolean;
  /** Cursor interaction radius in pixels (default: 140) */
  interactionRadius?: number;
  /** Alias for interactionRadius */
  cursorRadius?: number;
  /** Cursor repulsion force strength (default: 4.5) */
  cursorStrength?: number;
  /** Click shockwave burst strength (default: 10) */
  shockwaveStrength?: number;
  /** Whether mouse hover repulsion is enabled (default: true) */
  enableCursorRepulsion?: boolean;
  /** Whether click shockwave scattering is enabled (default: true) */
  enableClickShockwave?: boolean;
  /** Automatically sync canvas dimensions and Retina DPR on resize (default: true) */
  autoResize?: boolean;
  /** Optional custom hex/rgba color palette override */
  colors?: string[];
}

export declare const SEASONS: {
  readonly AUTO: 'auto';
  readonly SHISHIRA: 'shishira';
  readonly VASANTA: 'vasanta';
  readonly GRISHMA: 'grishma';
  readonly VARSHA: 'varsha';
  readonly SHARAD: 'sharad';
  readonly HEMANTA: 'hemanta';
  readonly WINTER: 'winter';
  readonly SPRING: 'spring';
  readonly SUMMER: 'summer';
  readonly RAIN: 'rain';
  readonly AUTUMN: 'autumn';
  readonly PREWINTER: 'prewinter';
  readonly WAVES: 'waves';
};

export declare function detectCurrentSeason(date?: Date): SeasonType;

export declare class SeasonalParticles {
  constructor(canvas: HTMLCanvasElement, options?: SeasonType | ParticleEngineOptions);
  constructor(canvasWidth: number, canvasHeight: number, options?: SeasonType | ParticleEngineOptions);

  /** Canonical active season key */
  season: SeasonType;
  theme: ThemeMode;
  width: number;
  height: number;
  options: ParticleEngineOptions;

  /** Set new season and smoothly re-pool particles */
  setSeason(season: SeasonType): void;

  /** Switch palette between dark and high-contrast light mode */
  setTheme(theme: ThemeMode): void;

  /** Dynamically adjust horizontal wind speed */
  setWind(wind: number | { x?: number; y?: number }): void;

  /** Trigger localized radial shockwave burst at canvas coordinates */
  triggerShockwave(x: number, y: number, strength?: number): void;

  /** Re-initialize particle pool */
  initParticles(): void;

  /** Resize simulation bounds */
  resize(width: number, height: number): void;

  /** Feed mouse coordinates for real-time repulsion */
  onMouseMove(x: number, y: number): void;

  /** Notify engine when mouse leaves canvas/window */
  onPointerLeave(): void;

  /** Alias for triggerShockwave(x, y) */
  onClick(x: number, y: number): void;

  /** Advance physics simulation by 1 frame */
  update(): void;

  /** Render all particles to Canvas 2D context */
  draw(ctx: CanvasRenderingContext2D): void;

  /** Pause managed requestAnimationFrame loop */
  pause(): void;

  /** Resume managed requestAnimationFrame loop */
  resume(): void;

  /** Clean up listeners and release particle pool */
  destroy(): void;
}

export declare function createSeasonalParticles(
  canvas: HTMLCanvasElement,
  options?: SeasonType | ParticleEngineOptions
): SeasonalParticles;
export declare function createSeasonalParticles(
  canvasWidth: number,
  canvasHeight: number,
  options?: SeasonType | ParticleEngineOptions
): SeasonalParticles;
