/**
 * @fileoverview SeasonalParticles Master Engine
 * Hardware-accelerated 60fps Canvas 2D simulation with interactive cursor repulsion,
 * click shockwaves, dual dark/light themes, and 6-season aerodynamic botanical/crystalline physics.
 * Zero external dependencies.
 */

export const SEASONS = Object.freeze({
  AUTO: 'auto',
  // Classical Shada Ritu keys
  SHISHIRA: 'shishira',
  VASANTA: 'vasanta',
  GRISHMA: 'grishma',
  VARSHA: 'varsha',
  SHARAD: 'sharad',
  HEMANTA: 'hemanta',
  // Legacy / English aliases
  WINTER: 'winter',
  SPRING: 'spring',
  SUMMER: 'summer',
  RAIN: 'rain',
  AUTUMN: 'autumn',
  PREWINTER: 'prewinter',
  WAVES: 'waves',
});

const SEASON_ALIAS_MAP = {
  shishira: 'winter',
  winter: 'winter',
  vasanta: 'spring',
  spring: 'spring',
  grishma: 'summer',
  summer: 'summer',
  varsha: 'rain',
  rain: 'rain',
  sharad: 'autumn',
  autumn: 'autumn',
  hemanta: 'prewinter',
  prewinter: 'prewinter',
  waves: 'waves',
};

/**
 * Resolve current date to traditional Shada Ritu seasonal preset.
 * @param {Date} [date]
 * @returns {'winter'|'spring'|'summer'|'rain'|'autumn'|'prewinter'}
 */
export function detectCurrentSeason(date = new Date()) {
  const month = date.getMonth() + 1; // 1-12
  const day = date.getDate();
  const mmdd = month * 100 + day;

  if (mmdd >= 115 && mmdd <= 314) return 'winter';     // Shishira: Jan 15 - Mar 14
  if (mmdd >= 315 && mmdd <= 514) return 'spring';     // Vasanta: Mar 15 - May 14
  if (mmdd >= 515 && mmdd <= 630) return 'summer';     // Grishma: May 15 - Jun 30
  if (mmdd >= 701 && mmdd <= 831) return 'rain';       // Varsha: Jul 01 - Aug 31
  if (mmdd >= 901 && mmdd <= 1031) return 'autumn';    // Sharad: Sep 01 - Oct 31
  return 'prewinter';                                  // Hemanta: Nov 01 - Jan 14
}

function normalizeSeason(season) {
  if (!season || season === 'auto') {
    return detectCurrentSeason();
  }
  return SEASON_ALIAS_MAP[String(season).toLowerCase()] || 'winter';
}

export class SeasonalParticles {
  /**
   * Supports both ergonomic managed Canvas mode:
   *   new SeasonalParticles(canvasElement, options)
   * And manual dimensions mode:
   *   new SeasonalParticles(canvasWidth, canvasHeight, options)
   *
   * @param {HTMLCanvasElement | number} canvasOrWidth
   * @param {number | object} [heightOrOptions]
   * @param {string | object} [maybeOptions]
   */
  constructor(canvasOrWidth, heightOrOptions, maybeOptions) {
    const isCanvasElement =
      typeof canvasOrWidth === 'object' &&
      canvasOrWidth !== null &&
      typeof canvasOrWidth.getContext === 'function';

    let rawOptions;
    if (isCanvasElement) {
      this.canvas = canvasOrWidth;
      this.ctx = canvasOrWidth.getContext('2d');
      this.managed = true;
      rawOptions = typeof heightOrOptions === 'string'
        ? { season: heightOrOptions }
        : (heightOrOptions || {});

      const rect = this.canvas.getBoundingClientRect();
      this.width = rect.width || (typeof window !== 'undefined' ? window.innerWidth : 800);
      this.height = rect.height || (typeof window !== 'undefined' ? window.innerHeight : 600);
    } else {
      this.canvas = null;
      this.ctx = null;
      this.managed = false;
      this.width = Number(canvasOrWidth) || 800;
      this.height = Number(heightOrOptions) || 600;
      rawOptions = typeof maybeOptions === 'string'
        ? { season: maybeOptions }
        : (maybeOptions || {});
    }

    this.options = {
      season: rawOptions.season || SEASONS.AUTO,
      theme: rawOptions.theme === 'light' ? 'light' : 'dark',
      particleCount: typeof rawOptions.particleCount === 'number' ? rawOptions.particleCount : null,
      speed: typeof rawOptions.speed === 'number' ? rawOptions.speed : 1.0,
      wind: typeof rawOptions.wind === 'number' ? rawOptions.wind : null,
      interactive: rawOptions.interactive !== false,
      enableCursorRepulsion:
        rawOptions.enableCursorRepulsion !== undefined
          ? rawOptions.enableCursorRepulsion
          : rawOptions.interactive !== false,
      enableClickShockwave:
        rawOptions.enableClickShockwave !== undefined
          ? rawOptions.enableClickShockwave
          : rawOptions.interactive !== false,
      interactionRadius: rawOptions.interactionRadius || rawOptions.cursorRadius || 140,
      shockwaveStrength: rawOptions.shockwaveStrength || 10,
      cursorStrength: rawOptions.cursorStrength || 4.5,
      autoResize: rawOptions.autoResize !== false,
      colors: Array.isArray(rawOptions.colors) && rawOptions.colors.length > 0 ? rawOptions.colors : null,
    };

    this.theme = this.options.theme;
    this.rawSeason = this.options.season;
    this.season = normalizeSeason(this.options.season);
    this.enableCursorRepulsion = this.options.enableCursorRepulsion;
    this.enableClickShockwave = this.options.enableClickShockwave;

    this.particles = [];
    this.ripples = [];
    this.shockwaves = [];

    // Aerodynamic Atmospheric Wind
    this.windOverride = this.options.wind;
    this.wind = this.windOverride !== null ? this.windOverride : 0;
    this.windTarget = this.wind;
    this.windTimer = 0;

    // Interactive Cursor State
    this.cursor = {
      x: -1000,
      y: -1000,
      radius: this.options.interactionRadius,
      strength: this.options.cursorStrength,
      active: false,
    };

    this._rafId = 0;
    this._paused = false;
    this._destroyed = false;
    this._listeners = [];

    if (this.managed) {
      this._syncCanvasSize();
      this._bindEvents();
    }

    this.initPool();

    if (this.managed) {
      this._startLoop();
    }
  }

  _syncCanvasSize() {
    if (!this.canvas || !this.ctx) return;
    const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1;
    const rect = this.canvas.getBoundingClientRect();
    const cssWidth = rect.width || (typeof window !== 'undefined' ? window.innerWidth : this.width);
    const cssHeight = rect.height || (typeof window !== 'undefined' ? window.innerHeight : this.height);

    this.canvas.width = Math.max(1, Math.floor(cssWidth * dpr));
    this.canvas.height = Math.max(1, Math.floor(cssHeight * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.resize(cssWidth, cssHeight);
  }

  _bindEvents() {
    if (typeof window === 'undefined') return;

    const addListener = (target, event, handler, opts) => {
      target.addEventListener(event, handler, opts);
      this._listeners.push({ target, event, handler, opts });
    };

    if (this.options.autoResize) {
      addListener(window, 'resize', () => this._syncCanvasSize(), { passive: true });
    }

    if (this.options.interactive) {
      addListener(
        window,
        'mousemove',
        (e) => {
          const rect = this.canvas.getBoundingClientRect();
          this.onMouseMove(e.clientX - rect.left, e.clientY - rect.top);
        },
        { passive: true }
      );

      addListener(
        window,
        'touchmove',
        (e) => {
          if (!e.touches || !e.touches[0]) return;
          const rect = this.canvas.getBoundingClientRect();
          this.onMouseMove(e.touches[0].clientX - rect.left, e.touches[0].clientY - rect.top);
        },
        { passive: true }
      );

      addListener(window, 'mouseleave', () => this.onPointerLeave(), { passive: true });
      addListener(window, 'touchend', () => this.onPointerLeave(), { passive: true });

      addListener(
        window,
        'click',
        (e) => {
          // Ignore clicks directly inside control panels/inputs so UI interactions remain clean
          if (e.target && e.target.closest && e.target.closest('button, input, select, a, .hud')) {
            return;
          }
          const rect = this.canvas.getBoundingClientRect();
          this.triggerShockwave(
            e.clientX - rect.left,
            e.clientY - rect.top,
            this.options.shockwaveStrength
          );
        },
        { passive: true }
      );
    }
  }

  _startLoop() {
    if (this._rafId || this._paused || this._destroyed || !this.ctx) return;
    const tick = () => {
      if (this._paused || this._destroyed) return;
      this.ctx.clearRect(0, 0, this.width, this.height);
      this.update();
      this.draw(this.ctx);
      this._rafId = requestAnimationFrame(tick);
    };
    this._rafId = requestAnimationFrame(tick);
  }

  pause() {
    this._paused = true;
    if (this._rafId) {
      cancelAnimationFrame(this._rafId);
      this._rafId = 0;
    }
  }

  resume() {
    if (this._destroyed) return;
    if (!this._paused) return;
    this._paused = false;
    if (this.managed) {
      this._startLoop();
    }
  }

  destroy() {
    this._destroyed = true;
    this.pause();
    for (const { target, event, handler, opts } of this._listeners) {
      target.removeEventListener(event, handler, opts);
    }
    this._listeners = [];
    this.particles = [];
    this.ripples = [];
    this.shockwaves = [];
  }

  setSeason(newSeason) {
    const normalized = normalizeSeason(newSeason);
    this.rawSeason = newSeason;
    if (this.season === normalized && this.particles.length > 0) return;
    this.season = normalized;
    this.initPool();
  }

  setTheme(theme) {
    const nextTheme = theme === 'light' ? 'light' : 'dark';
    if (this.theme === nextTheme) return;
    this.theme = nextTheme;
    this.options.theme = nextTheme;
    // Refresh pool colors smoothly
    this.initPool();
  }

  setWind(windConfig) {
    if (typeof windConfig === 'number') {
      this.windOverride = windConfig;
      this.wind = windConfig;
      this.windTarget = windConfig;
      return;
    }
    if (windConfig && typeof windConfig.x === 'number') {
      this.windOverride = windConfig.x;
      this.wind = windConfig.x;
      this.windTarget = windConfig.x;
    }
  }

  triggerShockwave(x, y, strength) {
    if (!this.enableClickShockwave) return;
    this.shockwaves.push({
      x,
      y,
      radius: 5,
      maxRadius: 170,
      speed: 6.5,
      strength: typeof strength === 'number' ? strength : this.options.shockwaveStrength,
      alpha: 0.7,
    });
  }

  initParticles() {
    this.initPool();
  }

  resize(width, height) {
    this.width = width;
    this.height = height;
    for (const p of this.particles) {
      if (p.x > width) p.x = Math.random() * width;
      if (p.y > height) p.y = Math.random() * height;
    }
  }

  onMouseMove(x, y) {
    if (!this.enableCursorRepulsion) return;
    this.cursor.x = x;
    this.cursor.y = y;
    this.cursor.active = true;
  }

  onPointerLeave() {
    this.cursor.active = false;
    this.cursor.x = -1000;
    this.cursor.y = -1000;
  }

  onClick(x, y) {
    this.triggerShockwave(x, y);
  }

  _getCount(defaultCount) {
    const base = typeof this.options.particleCount === 'number' && this.options.particleCount > 0
      ? this.options.particleCount
      : defaultCount;
    // Scale gracefully on narrow viewports unless explicitly sized small
    if (this.width < 520 && base > 50) {
      return Math.max(30, Math.round(base * 0.72));
    }
    return base;
  }

  initPool() {
    this.particles = [];
    this.ripples = [];
    this.shockwaves = [];

    switch (this.season) {
      case 'winter':
        this.createSnowPool(this._getCount(75));
        break;
      case 'autumn':
        this.createAutumnPool(this._getCount(42));
        break;
      case 'rain':
        this.createRainPool(this._getCount(90));
        break;
      case 'spring':
        this.createSakuraPool(this._getCount(46));
        break;
      case 'summer':
        this.createSummerPool(this._getCount(38));
        break;
      case 'prewinter':
        this.createPrewinterPool(this._getCount(46));
        break;
      case 'waves':
      default:
        break;
    }
  }

  /* ==========================================================================
     Physics: Interactive Repulsion & Shockwave Dispersion
     ========================================================================== */
  applyInteractiveForces(p) {
    if (this.cursor.active) {
      const dx = p.x - this.cursor.x;
      const dy = p.y - this.cursor.y;
      const radiusSq = this.cursor.radius * this.cursor.radius;
      const distSq = dx * dx + dy * dy;

      if (distSq < radiusSq && distSq > 1) {
        const dist = Math.sqrt(distSq);
        const force = (1 - dist / this.cursor.radius) * this.cursor.strength;
        p.vx = (p.vx || 0) + (dx / dist) * force;
        p.vy = (p.vy || 0) + (dy / dist) * force;
      }
    }

    for (const sw of this.shockwaves) {
      const dx = p.x - sw.x;
      const dy = p.y - sw.y;
      const dist = Math.hypot(dx, dy);
      const ringDist = Math.abs(dist - sw.radius);

      if (ringDist < 34 && dist > 1) {
        const force = (1 - ringDist / 34) * sw.strength * (1 - sw.radius / sw.maxRadius);
        p.vx = (p.vx || 0) + (dx / dist) * force;
        p.vy = (p.vy || 0) + (dy / dist) * force;
      }
    }

    if (p.vx !== undefined) {
      p.x += p.vx;
      p.vx *= 0.91;
    }
    if (p.vy !== undefined) {
      p.y += p.vy;
      p.vy *= 0.91;
    }
  }

  updateShockwaves() {
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.radius += sw.speed;
      sw.alpha = (1 - sw.radius / sw.maxRadius) * 0.6;
      if (sw.radius >= sw.maxRadius) {
        this.shockwaves.splice(i, 1);
      }
    }
  }

  _stepWind(defaultOscillationFn) {
    if (this.windOverride !== null) {
      this.wind += (this.windOverride - this.wind) * 0.08;
      return;
    }
    defaultOscillationFn();
  }

  /* ==========================================================================
     1. WINTER / SHISHIRA: Dendritic Fractal Snowflakes
     ========================================================================== */
  createSnowPool(count) {
    const colors = this.options.colors || (
      this.theme === 'light'
        ? ['#0284c7', '#0369a1', '#38bdf8', '#475569', '#0ea5e9']
        : ['#ffffff', '#e0f4ff', '#bae6fd']
    );

    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        radius: Math.random() * 2.8 + 1.1,
        speedY: Math.random() * 1.5 + 0.8,
        speedX: Math.random() * 0.6 - 0.3,
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: Math.random() * 0.03 + 0.015,
        alpha: this.theme === 'light' ? Math.random() * 0.35 + 0.55 : Math.random() * 0.5 + 0.45,
        isCrystal: Math.random() > 0.78,
        color: colors[Math.floor(Math.random() * colors.length)],
        vx: 0,
        vy: 0,
      });
    }
  }

  updateSnow() {
    const spd = this.options.speed;
    this._stepWind(() => {
      this.windTimer++;
      if (this.windTimer > 180) {
        this.windTarget = (Math.random() - 0.45) * 1.2;
        this.windTimer = 0;
      }
      this.wind += (this.windTarget - this.wind) * 0.02;
    });

    for (const p of this.particles) {
      p.wobble += p.wobbleSpeed * spd;
      p.y += p.speedY * spd;
      p.x += (Math.sin(p.wobble) * 0.7 + this.wind + p.speedX) * spd;

      this.applyInteractiveForces(p);

      if (p.y > this.height + 15) {
        p.y = -15;
        p.x = Math.random() * this.width;
      }
      if (p.x < -20) p.x = this.width + 20;
      else if (p.x > this.width + 20) p.x = -20;
    }
  }

  drawSnow(ctx) {
    const isLight = this.theme === 'light';
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);

      if (p.isCrystal && p.radius > 2) {
        ctx.strokeStyle = p.color;
        ctx.fillStyle = p.color;
        ctx.lineWidth = 1.3;
        ctx.shadowColor = isLight ? 'rgba(2, 132, 199, 0.35)' : '#00f0ff';
        ctx.shadowBlur = isLight ? 4 : 8;
        ctx.rotate(p.wobble);

        const armLen = p.radius * 3.5;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius * 0.7, 0, Math.PI * 2);
        ctx.fill();

        for (let b = 0; b < 6; b++) {
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(0, -armLen);
          ctx.moveTo(0, -armLen * 0.45);
          ctx.lineTo(-armLen * 0.3, -armLen * 0.65);
          ctx.moveTo(0, -armLen * 0.45);
          ctx.lineTo(armLen * 0.3, -armLen * 0.65);
          ctx.moveTo(0, -armLen * 0.75);
          ctx.lineTo(-armLen * 0.25, -armLen * 0.95);
          ctx.moveTo(0, -armLen * 0.75);
          ctx.lineTo(armLen * 0.25, -armLen * 0.95);
          ctx.stroke();

          ctx.rotate(Math.PI / 3);
        }
      } else {
        ctx.fillStyle = p.color;
        ctx.shadowColor = isLight ? 'rgba(2, 132, 199, 0.25)' : '#00f0ff';
        ctx.shadowBlur = isLight ? 3 : 6;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  /* ==========================================================================
     2. AUTUMN / SHARAD: Botanical Sugar Maple & Oak Leaves with 3D Tumbling
     ========================================================================== */
  createAutumnPool(count) {
    const leafPalettes = this.options.colors || (
      this.theme === 'light'
        ? ['#c2410c', '#b91c1c', '#d97706', '#9a3412', '#b45309', '#ea580c']
        : ['#d84315', '#ff8f00', '#ef6c00', '#c25920', '#ffd54f', '#b45309']
    );

    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        size: Math.random() * 10 + 10,
        speedY: Math.random() * 1.6 + 1.0,
        speedX: Math.random() * 1.2 + 0.6,
        angle: Math.random() * Math.PI * 2,
        angularSpeed: (Math.random() - 0.5) * 0.04,
        tilt: Math.random() * Math.PI * 2,
        tiltSpeed: Math.random() * 0.04 + 0.02,
        color: leafPalettes[Math.floor(Math.random() * leafPalettes.length)],
        alpha: this.theme === 'light' ? Math.random() * 0.25 + 0.75 : Math.random() * 0.4 + 0.6,
        type: Math.random() > 0.5 ? 'maple' : 'oak',
        vx: 0,
        vy: 0,
      });
    }
  }

  updateAutumn() {
    const spd = this.options.speed;
    this._stepWind(() => {
      this.windTimer++;
      if (this.windTimer > 150) {
        this.windTarget = Math.random() * 1.5 + 0.5;
        this.windTimer = 0;
      }
      this.wind += (this.windTarget - this.wind) * 0.03;
    });

    for (const p of this.particles) {
      p.angle += p.angularSpeed * spd;
      p.tilt += p.tiltSpeed * spd;
      p.y += (p.speedY + Math.sin(p.tilt) * 0.4) * spd;
      p.x += (Math.sin(p.angle) * 1.2 + this.wind) * spd;

      this.applyInteractiveForces(p);

      if (p.y > this.height + 25) {
        p.y = -25;
        p.x = Math.random() * this.width;
      }
      if (p.x > this.width + 30) p.x = -30;
      if (p.x < -30) p.x = this.width + 30;
    }
  }

  drawAutumn(ctx) {
    const isLight = this.theme === 'light';
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.scale(Math.cos(p.tilt), 1);

      ctx.fillStyle = p.color;
      ctx.shadowColor = isLight ? 'rgba(15, 23, 42, 0.22)' : 'rgba(0, 0, 0, 0.45)';
      ctx.shadowBlur = 5;

      const s = p.size;
      if (p.type === 'maple') {
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.bezierCurveTo(s * 0.1, -s * 0.8, s * 0.3, -s * 0.7, s * 0.35, -s * 0.65);
        ctx.bezierCurveTo(s * 0.45, -s * 0.5, s * 0.75, -s * 0.35, s * 0.8, -s * 0.2);
        ctx.bezierCurveTo(s * 0.7, -s * 0.05, s * 0.85, s * 0.15, s * 0.75, s * 0.3);
        ctx.bezierCurveTo(s * 0.55, s * 0.25, s * 0.5, s * 0.45, s * 0.4, s * 0.6);
        ctx.bezierCurveTo(s * 0.25, s * 0.5, s * 0.15, s * 0.65, 0, s * 0.75);
        ctx.bezierCurveTo(-s * 0.15, s * 0.65, -s * 0.25, s * 0.5, -s * 0.4, s * 0.6);
        ctx.bezierCurveTo(-s * 0.5, s * 0.45, -s * 0.55, s * 0.25, -s * 0.75, s * 0.3);
        ctx.bezierCurveTo(-s * 0.85, s * 0.15, -s * 0.7, -s * 0.05, -s * 0.8, -s * 0.2);
        ctx.bezierCurveTo(-s * 0.75, -s * 0.35, -s * 0.45, -s * 0.5, -s * 0.35, -s * 0.65);
        ctx.bezierCurveTo(-s * 0.3, -s * 0.7, -s * 0.1, -s * 0.8, 0, -s);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = isLight ? 'rgba(255, 255, 255, 0.55)' : 'rgba(255, 255, 255, 0.45)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, s * 0.95);
        ctx.lineTo(0, -s * 0.75);
        ctx.moveTo(0, s * 0.2);
        ctx.lineTo(s * 0.55, -s * 0.15);
        ctx.moveTo(0, s * 0.2);
        ctx.lineTo(-s * 0.55, -s * 0.15);
        ctx.moveTo(0, s * 0.4);
        ctx.lineTo(s * 0.3, s * 0.4);
        ctx.moveTo(0, s * 0.4);
        ctx.lineTo(-s * 0.3, s * 0.4);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.bezierCurveTo(s * 0.25, -s * 0.9, s * 0.45, -s * 0.75, s * 0.4, -s * 0.6);
        ctx.bezierCurveTo(s * 0.6, -s * 0.5, s * 0.6, -s * 0.25, s * 0.45, -s * 0.15);
        ctx.bezierCurveTo(s * 0.65, -s * 0.05, s * 0.65, s * 0.25, s * 0.45, s * 0.35);
        ctx.bezierCurveTo(s * 0.55, s * 0.45, s * 0.45, s * 0.65, s * 0.25, s * 0.75);
        ctx.lineTo(0, s * 0.85);
        ctx.lineTo(-s * 0.25, s * 0.75);
        ctx.bezierCurveTo(-s * 0.45, s * 0.65, -s * 0.55, s * 0.45, -s * 0.45, s * 0.35);
        ctx.bezierCurveTo(-s * 0.65, s * 0.25, -s * 0.65, -s * 0.05, -s * 0.45, -s * 0.15);
        ctx.bezierCurveTo(-s * 0.6, -s * 0.25, -s * 0.6, -s * 0.5, -s * 0.4, -s * 0.6);
        ctx.bezierCurveTo(-s * 0.45, -s * 0.75, -s * 0.25, -s * 0.9, 0, -s);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = isLight ? 'rgba(255, 255, 255, 0.5)' : 'rgba(255, 255, 255, 0.4)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, s * 0.95);
        ctx.lineTo(0, -s * 0.8);
        ctx.moveTo(0, -s * 0.35);
        ctx.lineTo(s * 0.35, -s * 0.45);
        ctx.moveTo(0, -s * 0.15);
        ctx.lineTo(-s * 0.35, -s * 0.25);
        ctx.moveTo(0, s * 0.1);
        ctx.lineTo(s * 0.35, 0);
        ctx.moveTo(0, s * 0.3);
        ctx.lineTo(-s * 0.35, s * 0.2);
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  /* ==========================================================================
     3. RAIN / VARSHA: Water Droplets & Surface Splash Ripples
     ========================================================================== */
  createRainPool(count) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: Math.random() * (this.width + 100),
        y: Math.random() * this.height,
        length: Math.random() * 16 + 14,
        speedY: Math.random() * 8 + 14,
        speedX: -2.2,
        alpha: this.theme === 'light' ? Math.random() * 0.35 + 0.45 : Math.random() * 0.4 + 0.3,
        thickness: Math.random() > 0.8 ? 1.6 : 1.0,
        vx: 0,
        vy: 0,
      });
    }
  }

  createSplash(x, y) {
    if (this.ripples.length > 25) return;
    this.ripples.push({
      x,
      y,
      radius: 2,
      maxRadius: Math.random() * 16 + 10,
      alpha: 0.7,
      speed: Math.random() * 0.6 + 0.5,
    });
  }

  updateRain() {
    const spd = this.options.speed;
    const windShift = this.windOverride !== null ? this.windOverride * 1.4 : 0;

    for (const p of this.particles) {
      p.y += p.speedY * spd;
      p.x += (p.speedX + windShift) * spd;

      this.applyInteractiveForces(p);

      if (p.y > this.height) {
        if (Math.random() > 0.65) {
          this.createSplash(p.x, this.height - Math.random() * 30);
        }
        p.y = -p.length;
        p.x = Math.random() * (this.width + 100);
      }
    }

    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.radius += r.speed * spd;
      r.alpha -= 0.025 * spd;
      if (r.alpha <= 0 || r.radius >= r.maxRadius) {
        this.ripples.splice(i, 1);
      }
    }
  }

  drawRain(ctx) {
    const isLight = this.theme === 'light';
    const windShift = this.windOverride !== null ? this.windOverride * 1.4 : 0;
    ctx.strokeStyle = isLight ? '#0284c7' : '#00f0ff';
    ctx.lineCap = 'round';

    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.lineWidth = p.thickness;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + (p.speedX + windShift) * 1.5, p.y + p.length);
      ctx.stroke();
      ctx.restore();
    }

    for (const r of this.ripples) {
      ctx.save();
      ctx.globalAlpha = r.alpha;
      ctx.strokeStyle = isLight ? '#0369a1' : '#90e0ef';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, r.radius, r.radius * 0.35, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  /* ==========================================================================
     4. SPRING / VASANTA: Cherry Blossom Sakura Petals
     ========================================================================== */
  createSakuraPool(count) {
    const sakuraColors = this.options.colors || (
      this.theme === 'light'
        ? ['#ec4899', '#db2777', '#f43f5e', '#be185d', '#fb7185']
        : ['#ffb3c6', '#ff70a6', '#ffccd5', '#ff4d6d', '#ffaec9']
    );
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        size: Math.random() * 6 + 6,
        speedY: Math.random() * 1.2 + 0.7,
        speedX: Math.random() * 0.8 + 0.4,
        angle: Math.random() * Math.PI * 2,
        angularSpeed: (Math.random() - 0.5) * 0.035,
        tilt: Math.random() * Math.PI * 2,
        tiltSpeed: Math.random() * 0.03 + 0.015,
        color: sakuraColors[Math.floor(Math.random() * sakuraColors.length)],
        alpha: this.theme === 'light' ? Math.random() * 0.25 + 0.65 : Math.random() * 0.35 + 0.55,
        vx: 0,
        vy: 0,
      });
    }
  }

  updateSakura() {
    const spd = this.options.speed;
    this._stepWind(() => {
      this.windTimer++;
      if (this.windTimer > 160) {
        this.windTarget = Math.random() * 1.2 + 0.3;
        this.windTimer = 0;
      }
      this.wind += (this.windTarget - this.wind) * 0.025;
    });

    for (const p of this.particles) {
      p.angle += p.angularSpeed * spd;
      p.tilt += p.tiltSpeed * spd;
      p.y += (p.speedY + Math.sin(p.tilt) * 0.3) * spd;
      p.x += (Math.sin(p.angle) * 1.0 + this.wind) * spd;

      this.applyInteractiveForces(p);

      if (p.y > this.height + 20) {
        p.y = -20;
        p.x = Math.random() * this.width;
      }
      if (p.x > this.width + 25) p.x = -25;
      if (p.x < -25) p.x = this.width + 25;
    }
  }

  drawSakura(ctx) {
    const isLight = this.theme === 'light';
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.scale(Math.cos(p.tilt), 1);

      ctx.fillStyle = p.color;
      ctx.shadowColor = isLight ? 'rgba(219, 39, 119, 0.25)' : 'rgba(255, 112, 166, 0.45)';
      ctx.shadowBlur = 6;

      const s = p.size;
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.bezierCurveTo(s * 0.6, -s * 0.8, s * 0.9, -s * 0.3, s * 0.7, s * 0.4);
      ctx.bezierCurveTo(s * 0.5, s * 0.8, s * 0.2, s, 0, s * 1.15);
      ctx.bezierCurveTo(-s * 0.2, s, -s * 0.5, s * 0.8, -s * 0.7, s * 0.4);
      ctx.bezierCurveTo(-s * 0.9, -s * 0.3, -s * 0.6, -s * 0.8, 0, -s);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }
  }

  /* ==========================================================================
     5. SUMMER / GRISHMA: Bioluminescent Solar Fireflies
     ========================================================================== */
  createSummerPool(count) {
    const fireflyGlows = this.options.colors || (
      this.theme === 'light'
        ? ['#d97706', '#ea580c', '#0284c7', '#16a34a', '#ca8a04']
        : ['#fde047', '#facc15', '#fbbf24', '#00f0ff', '#70e000']
    );
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        radius: Math.random() * 2.2 + 1.6,
        baseAlpha: this.theme === 'light' ? Math.random() * 0.3 + 0.55 : Math.random() * 0.4 + 0.4,
        pulseSpeed: Math.random() * 0.04 + 0.02,
        pulsePhase: Math.random() * Math.PI * 2,
        speedY: -(Math.random() * 0.7 + 0.3),
        speedX: (Math.random() - 0.5) * 0.5,
        color: fireflyGlows[Math.floor(Math.random() * fireflyGlows.length)],
        vx: 0,
        vy: 0,
      });
    }
  }

  updateSummer() {
    const spd = this.options.speed;
    const windDrift = this.windOverride !== null ? this.windOverride * 0.5 : 0;
    for (const p of this.particles) {
      p.pulsePhase += p.pulseSpeed * spd;
      p.y += p.speedY * spd;
      p.x += (p.speedX + windDrift + Math.sin(p.pulsePhase) * 0.6) * spd;

      this.applyInteractiveForces(p);

      if (p.y < -20) {
        p.y = this.height + 20;
        p.x = Math.random() * this.width;
      }
      if (p.x < -20) p.x = this.width + 20;
      else if (p.x > this.width + 20) p.x = -20;
    }
  }

  drawSummer(ctx) {
    const isLight = this.theme === 'light';
    for (const p of this.particles) {
      const currentAlpha = p.baseAlpha + Math.sin(p.pulsePhase) * 0.35;
      if (currentAlpha <= 0.05) continue;

      ctx.save();
      ctx.translate(p.x, p.y);

      ctx.beginPath();
      ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = isLight ? p.color : '#ffffff';
      ctx.globalAlpha = Math.min(1, currentAlpha * 1.2);
      ctx.shadowColor = p.color;
      ctx.shadowBlur = isLight ? 8 : 12;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, 0, p.radius * 2.5, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = currentAlpha * (isLight ? 0.22 : 0.3);
      ctx.fill();

      ctx.restore();
    }
  }

  /* ==========================================================================
     6. PRE-WINTER / HEMANTA: Frosted Botanical Amber Leaves & Twilight Aurora Stars
     ========================================================================== */
  createPrewinterPool(count) {
    const frostedPalettes = this.options.colors || (
      this.theme === 'light'
        ? ['#b45309', '#9a3412', '#c2410c', '#0284c7', '#0369a1', '#d97706']
        : ['#f59e0b', '#d97706', '#b45309', '#ea580c', '#38bdf8', '#00f0ff']
    );

    for (let i = 0; i < count; i++) {
      const isStar = Math.random() > 0.6;
      this.particles.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        size: isStar ? Math.random() * 3 + 2.2 : Math.random() * 8 + 8,
        speedY: isStar ? Math.random() * 0.9 + 0.4 : Math.random() * 1.4 + 0.8,
        speedX: Math.random() * 0.8 - 0.4,
        angle: Math.random() * Math.PI * 2,
        angularSpeed: (Math.random() - 0.5) * 0.03,
        tilt: Math.random() * Math.PI * 2,
        tiltSpeed: Math.random() * 0.03 + 0.015,
        color: frostedPalettes[Math.floor(Math.random() * frostedPalettes.length)],
        alpha: this.theme === 'light' ? Math.random() * 0.25 + 0.7 : Math.random() * 0.4 + 0.5,
        isStar,
        vx: 0,
        vy: 0,
      });
    }
  }

  updatePrewinter() {
    const spd = this.options.speed;
    this._stepWind(() => {
      this.windTimer++;
      if (this.windTimer > 180) {
        this.windTarget = (Math.random() - 0.4) * 1.0;
        this.windTimer = 0;
      }
      this.wind += (this.windTarget - this.wind) * 0.02;
    });

    for (const p of this.particles) {
      p.angle += p.angularSpeed * spd;
      p.tilt += p.tiltSpeed * spd;
      p.y += (p.speedY + Math.sin(p.tilt) * 0.3) * spd;
      p.x += (Math.sin(p.angle) * 0.8 + this.wind) * spd;

      this.applyInteractiveForces(p);

      if (p.y > this.height + 25) {
        p.y = -25;
        p.x = Math.random() * this.width;
      }
      if (p.x > this.width + 30) p.x = -30;
      if (p.x < -30) p.x = this.width + 30;
    }
  }

  drawPrewinter(ctx) {
    const isLight = this.theme === 'light';
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);

      if (p.isStar) {
        ctx.fillStyle = p.color;
        ctx.shadowColor = isLight ? 'rgba(2, 132, 199, 0.4)' : 'rgba(0, 240, 255, 0.75)';
        ctx.shadowBlur = isLight ? 4 : 8;
        ctx.beginPath();
        for (let j = 0; j < 8; j++) {
          ctx.rotate(Math.PI / 4);
          ctx.lineTo(p.size, 0);
          ctx.lineTo(p.size * 0.28, p.size * 0.28);
        }
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = isLight ? '#e0f2fe' : '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.35, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.rotate(p.angle);
        ctx.scale(Math.cos(p.tilt), 1);
        ctx.fillStyle = p.color;
        ctx.shadowColor = isLight ? 'rgba(15, 23, 42, 0.2)' : 'rgba(0, 0, 0, 0.45)';
        ctx.shadowBlur = 5;

        const s = p.size;
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.bezierCurveTo(s * 0.1, -s * 0.8, s * 0.3, -s * 0.7, s * 0.35, -s * 0.65);
        ctx.bezierCurveTo(s * 0.45, -s * 0.5, s * 0.75, -s * 0.35, s * 0.8, -s * 0.2);
        ctx.bezierCurveTo(s * 0.7, -s * 0.05, s * 0.85, s * 0.15, s * 0.75, s * 0.3);
        ctx.bezierCurveTo(s * 0.55, s * 0.25, s * 0.5, s * 0.45, s * 0.4, s * 0.6);
        ctx.bezierCurveTo(s * 0.25, s * 0.5, s * 0.15, s * 0.65, 0, s * 0.75);
        ctx.bezierCurveTo(-s * 0.15, s * 0.65, -s * 0.25, s * 0.5, -s * 0.4, s * 0.6);
        ctx.bezierCurveTo(-s * 0.5, s * 0.45, -s * 0.55, s * 0.25, -s * 0.75, s * 0.3);
        ctx.bezierCurveTo(-s * 0.85, s * 0.15, -s * 0.7, -s * 0.05, -s * 0.8, -s * 0.2);
        ctx.bezierCurveTo(-s * 0.75, -s * 0.35, -s * 0.45, -s * 0.5, -s * 0.35, -s * 0.65);
        ctx.bezierCurveTo(-s * 0.3, -s * 0.7, -s * 0.1, -s * 0.8, 0, -s);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = isLight ? 'rgba(255, 255, 255, 0.65)' : 'rgba(255, 255, 255, 0.55)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, s * 0.95);
        ctx.lineTo(0, -s * 0.75);
        ctx.moveTo(0, s * 0.2);
        ctx.lineTo(s * 0.55, -s * 0.15);
        ctx.moveTo(0, s * 0.2);
        ctx.lineTo(-s * 0.55, -s * 0.15);
        ctx.moveTo(0, s * 0.4);
        ctx.lineTo(s * 0.3, s * 0.4);
        ctx.moveTo(0, s * 0.4);
        ctx.lineTo(-s * 0.3, s * 0.4);
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  /* ==========================================================================
     Master Update & Render
     ========================================================================== */
  update() {
    this.updateShockwaves();

    switch (this.season) {
      case 'winter':
        this.updateSnow();
        break;
      case 'autumn':
        this.updateAutumn();
        break;
      case 'rain':
        this.updateRain();
        break;
      case 'spring':
        this.updateSakura();
        break;
      case 'summer':
        this.updateSummer();
        break;
      case 'prewinter':
        this.updatePrewinter();
        break;
      case 'waves':
      default:
        break;
    }
  }

  draw(ctx) {
    const isLight = this.theme === 'light';
    for (const sw of this.shockwaves) {
      ctx.save();
      ctx.globalAlpha = sw.alpha;
      ctx.strokeStyle = isLight ? 'rgba(2, 132, 199, 0.55)' : 'rgba(0, 240, 255, 0.6)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    switch (this.season) {
      case 'winter':
        this.drawSnow(ctx);
        break;
      case 'autumn':
        this.drawAutumn(ctx);
        break;
      case 'rain':
        this.drawRain(ctx);
        break;
      case 'spring':
        this.drawSakura(ctx);
        break;
      case 'summer':
        this.drawSummer(ctx);
        break;
      case 'prewinter':
        this.drawPrewinter(ctx);
        break;
      case 'waves':
      default:
        break;
    }
  }
}

export function createSeasonalParticles(canvasOrWidth, heightOrOptions, maybeOptions) {
  return new SeasonalParticles(canvasOrWidth, heightOrOptions, maybeOptions);
}
