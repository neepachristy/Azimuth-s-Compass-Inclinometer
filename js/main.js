(() => {
  "use strict";

  /**
   * Core configuration for the 800x600 logical coordinate space.
   */
  const CONFIG = Object.freeze({
    LOGICAL_WIDTH: 800,
    LOGICAL_HEIGHT: 600,
    MAX_DT: 0.05,
    COLORS: {
      bgTop: "#061020",
      bgBottom: "#0a1930",
      gridLine: "rgba(96, 140, 196, 0.10)",
      compassRing: "#1f3b64",
      compassFill: "rgba(7, 18, 36, 0.88)",
      tickMinor: "rgba(160, 190, 224, 0.40)",
      tickMajor: "#cfe2f7",
      cardinal: "#e9f2fc",
      needleNorth: "#ff5c5c",
      needleSouth: "#8ba6c7",
      brass: "#d4a853",
      seafoam: "#4fd1c5",
      target: "#38e8b0",
      textPrimary: "#e6f0fa",
      textMuted: "#7f97b8",
    },
    COMPASS: {
      cx: 400,
      cy: 268,
      outerRadius: 175,
      innerRadius: 142,
    },
    INCLINOMETER: {
      cx: 400,
      cy: 470,
      radius: 92,
      maxAngleDeg: 45,
    },
  });

  /**
   * Utility helpers for angles and interpolation.
   */
  const MathUtils = {
    clamp(value, min, max) {
      return Math.max(min, Math.min(max, value));
    },
    normalizeDeg(deg) {
      return ((deg % 360) + 360) % 360;
    },
    shortestAngleDiffDeg(fromDeg, toDeg) {
      return ((toDeg - fromDeg + 540) % 360) - 180;
    },
    degToRad(deg) {
      return (deg * Math.PI) / 180;
    },
    radToDeg(rad) {
      return (rad * 180) / Math.PI;
    },
    formatDeg(deg, decimals = 1) {
      return `${deg.toFixed(decimals)}°`;
    },
  };

  /**
   * Manages responsive 800x600 aspect-locked sizing, devicePixelRatio scaling,
   * and coordinate conversion between screen pixels and logical game space.
   */
  class CanvasViewport {
    constructor(canvas, container, frame) {
      this.canvas = canvas;
      this.container = container;
      this.frame = frame;
      this.logicalWidth = CONFIG.LOGICAL_WIDTH;
      this.logicalHeight = CONFIG.LOGICAL_HEIGHT;
      this.aspectRatio = this.logicalWidth / this.logicalHeight;
      this.dpr = 1;
      this.displayWidth = this.logicalWidth;
      this.displayHeight = this.logicalHeight;
      this.scaleX = 1;
      this.scaleY = 1;
      this._dprMediaQuery = null;

      this.resize();
      this._bindResizeEvents();
    }

    _bindResizeEvents() {
      const onResize = () => this.resize();
      window.addEventListener("resize", onResize);
      window.addEventListener("orientationchange", onResize);

      if (typeof ResizeObserver !== "undefined" && this.container) {
        this._observer = new ResizeObserver(onResize);
        this._observer.observe(this.container);
      }

      this._watchDprChanges();
    }

    _watchDprChanges() {
      if (this._dprMediaQuery) {
        this._dprMediaQuery.removeEventListener("change", this._onDprChange);
      }
      this._onDprChange = () => {
        this.resize();
        this._watchDprChanges();
      };
      if (typeof window.matchMedia === "function") {
        this._dprMediaQuery = window.matchMedia(
          `(resolution: ${window.devicePixelRatio || 1}dppx)`
        );
        this._dprMediaQuery.addEventListener("change", this._onDprChange);
      }
    }

    resize() {
      const rawDpr = window.devicePixelRatio || 1;
      this.dpr = MathUtils.clamp(rawDpr, 1, 3);

      // Compute available inner space inside the full-window container
      let availW = window.innerWidth;
      let availH = window.innerHeight;

      if (this.container) {
        const style = window.getComputedStyle(this.container);
        const padX =
          parseFloat(style.paddingLeft) + parseFloat(style.paddingRight) || 0;
        const padY =
          parseFloat(style.paddingTop) + parseFloat(style.paddingBottom) || 0;
        availW = Math.max(1, this.container.clientWidth - padX);
        availH = Math.max(1, this.container.clientHeight - padY);
      }

      // Preserve exact 800x600 (4:3) proportions
      let targetW = availW;
      let targetH = targetW / this.aspectRatio;
      if (targetH > availH) {
        targetH = availH;
        targetW = targetH * this.aspectRatio;
      }

      this.displayWidth = Math.max(1, Math.floor(targetW));
      this.displayHeight = Math.max(1, Math.floor(targetH));

      if (this.frame) {
        this.frame.style.width = `${this.displayWidth}px`;
        this.frame.style.height = `${this.displayHeight}px`;
      }

      // Size physical backing buffer for crisp HiDPI rendering
      const backingWidth = Math.max(1, Math.round(this.displayWidth * this.dpr));
      const backingHeight = Math.max(
        1,
        Math.round(this.displayHeight * this.dpr)
      );

      if (
        this.canvas.width !== backingWidth ||
        this.canvas.height !== backingHeight
      ) {
        this.canvas.width = backingWidth;
        this.canvas.height = backingHeight;
      }

      this.scaleX = backingWidth / this.logicalWidth;
      this.scaleY = backingHeight / this.logicalHeight;
    }

    clientToLogical(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) {
        return { x: this.logicalWidth / 2, y: this.logicalHeight / 2 };
      }
      return {
        x: MathUtils.clamp(
          ((clientX - rect.left) / rect.width) * this.logicalWidth,
          0,
          this.logicalWidth
        ),
        y: MathUtils.clamp(
          ((clientY - rect.top) / rect.height) * this.logicalHeight,
          0,
          this.logicalHeight
        ),
      };
    }
  }

  /**
   * Tracks keyboard and pointer input mapped to logical canvas coordinates.
   */
  class InputManager {
    constructor(canvas, viewport) {
      this.canvas = canvas;
      this.viewport = viewport;
      this.keys = new Set();
      this.pointer = {
        active: false,
        x: CONFIG.COMPASS.cx,
        y: CONFIG.COMPASS.cy,
      };
      this._bindEvents();
    }

    _bindEvents() {
      window.addEventListener("keydown", (e) => {
        if (
          [
            "ArrowUp",
            "ArrowDown",
            "ArrowLeft",
            "ArrowRight",
            "Space",
          ].includes(e.code)
        ) {
          e.preventDefault();
        }
        this.keys.add(e.code);
      });

      window.addEventListener("keyup", (e) => {
        this.keys.delete(e.code);
      });

      window.addEventListener("blur", () => {
        this.keys.clear();
        this.pointer.active = false;
      });

      const updatePointerPos = (clientX, clientY) => {
        const pos = this.viewport.clientToLogical(clientX, clientY);
        this.pointer.x = pos.x;
        this.pointer.y = pos.y;
      };

      this.canvas.addEventListener("pointerdown", (e) => {
        this.pointer.active = true;
        updatePointerPos(e.clientX, e.clientY);
      });

      window.addEventListener("pointermove", (e) => {
        if (!this.pointer.active) return;
        updatePointerPos(e.clientX, e.clientY);
      });

      window.addEventListener("pointerup", () => {
        this.pointer.active = false;
      });

      window.addEventListener("pointercancel", () => {
        this.pointer.active = false;
      });
    }

    isDown(...codes) {
      return codes.some((code) => this.keys.has(code));
    }
  }

  /**
   * Holds the simulation state for the azimuth compass needle and inclinometer.
   */
  class NauticalState {
    constructor() {
      this.reset();
    }

    reset() {
      this.elapsed = 0;
      this.headingDeg = 0;
      this.headingVelocity = 0;
      this.targetBearingDeg = 42;
      this.heelDeg = 0;
      this.heelTrimDeg = 0;
      this.heelVelocity = 0;
      this.seaState = 1.0;
    }

    update(dt, input) {
      this.elapsed += dt;

      // Azimuth / heading control via keyboard
      let turnInput = 0;
      if (input.isDown("ArrowLeft", "KeyA")) turnInput -= 1;
      if (input.isDown("ArrowRight", "KeyD")) turnInput += 1;

      // Pointer drag aims the azimuth needle directly toward pointer
      if (input.pointer.active) {
        const dx = input.pointer.x - CONFIG.COMPASS.cx;
        const dy = input.pointer.y - CONFIG.COMPASS.cy;
        const pointerBearing = MathUtils.normalizeDeg(
          MathUtils.radToDeg(Math.atan2(dx, -dy))
        );
        const diff = MathUtils.shortestAngleDiffDeg(
          this.headingDeg,
          pointerBearing
        );
        this.headingVelocity += diff * 8.0 * dt;
      }

      // Apply rudder torque and water damping
      this.headingVelocity += turnInput * 165 * dt;
      this.headingVelocity *= Math.exp(-3.6 * dt);
      this.headingDeg = MathUtils.normalizeDeg(
        this.headingDeg + this.headingVelocity * dt
      );

      // Inclinometer trim control (W/S or Up/Down)
      let trimInput = 0;
      if (input.isDown("ArrowUp", "KeyW")) trimInput += 1;
      if (input.isDown("ArrowDown", "KeyS")) trimInput -= 1;

      this.heelTrimDeg = MathUtils.clamp(
        this.heelTrimDeg + trimInput * 28 * dt,
        -25,
        25
      );

      // Reset with R
      if (input.isDown("KeyR")) {
        this.reset();
        return;
      }

      // Gentle ocean swell + rudder-induced heel
      const swell =
        Math.sin(this.elapsed * 1.45) * 4.5 +
        Math.sin(this.elapsed * 0.62 + 1.1) * 2.5;
      const rudderHeel = MathUtils.clamp(this.headingVelocity * 0.12, -18, 18);
      const targetHeel = MathUtils.clamp(
        swell * this.seaState + rudderHeel + this.heelTrimDeg,
        -CONFIG.INCLINOMETER.maxAngleDeg,
        CONFIG.INCLINOMETER.maxAngleDeg
      );

      // Spring-damper response for the inclinometer needle
      const springForce = (targetHeel - this.heelDeg) * 14.0;
      this.heelVelocity += springForce * dt;
      this.heelVelocity *= Math.exp(-5.0 * dt);
      this.heelDeg = MathUtils.clamp(
        this.heelDeg + this.heelVelocity * dt,
        -CONFIG.INCLINOMETER.maxAngleDeg,
        CONFIG.INCLINOMETER.maxAngleDeg
      );
    }
  }

  /**
   * Renders the 800x600 nautical chart, azimuth compass, inclinometer, and HUD.
   */
  class Renderer {
    constructor(canvas, viewport) {
      this.canvas = canvas;
      this.viewport = viewport;
      this.ctx = canvas.getContext("2d", { alpha: false });
      if (!this.ctx) {
        throw new Error("Could not acquire 2D rendering context.");
      }
    }

    render(state) {
      const ctx = this.ctx;
      ctx.save();

      // Clear physical backing buffer and apply logical 800x600 transform
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      ctx.setTransform(this.viewport.scaleX, 0, 0, this.viewport.scaleY, 0, 0);

      this._drawBackground(ctx, state);
      this._drawAzimuthCompass(ctx, state);
      this._drawInclinometer(ctx, state);
      this._drawHUD(ctx, state);

      ctx.restore();
    }

    _drawBackground(ctx, state) {
      const { LOGICAL_WIDTH: w, LOGICAL_HEIGHT: h, COLORS } = CONFIG;

      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, COLORS.bgTop);
      grad.addColorStop(1, COLORS.bgBottom);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Subtle nautical chart grid
      ctx.strokeStyle = COLORS.gridLine;
      ctx.lineWidth = 1;
      const step = 40;
      ctx.beginPath();
      for (let x = step; x < w; x += step) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      for (let y = step; y < h; y += step) {
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();

      // Subtle animated horizon swell lines
      ctx.strokeStyle = "rgba(79, 209, 197, 0.06)";
      ctx.lineWidth = 1.5;
      for (let row = 0; row < 3; row++) {
        const baseY = 120 + row * 190;
        ctx.beginPath();
        for (let x = 0; x <= w; x += 20) {
          const y =
            baseY +
            Math.sin(x * 0.014 + state.elapsed * (0.7 + row * 0.15) + row) * 8;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }

    _drawAzimuthCompass(ctx, state) {
      const { cx, cy, outerRadius, innerRadius } = CONFIG.COMPASS;
      const { COLORS } = CONFIG;

      ctx.save();
      ctx.translate(cx, cy);

      // Outer instrument bezel
      ctx.beginPath();
      ctx.arc(0, 0, outerRadius, 0, Math.PI * 2);
      ctx.fillStyle = COLORS.compassFill;
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = COLORS.compassRing;
      ctx.stroke();

      // Inner decorative brass ring
      ctx.beginPath();
      ctx.arc(0, 0, innerRadius, 0, Math.PI * 2);
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(212, 168, 83, 0.35)";
      ctx.stroke();

      // Degree ticks (every 5 deg, major every 30 deg)
      for (let deg = 0; deg < 360; deg += 5) {
        const rad = MathUtils.degToRad(deg - 90);
        const isMajor = deg % 30 === 0;
        const isMedium = deg % 15 === 0;
        const rOuter = outerRadius - 6;
        const rInner = isMajor
          ? outerRadius - 20
          : isMedium
            ? outerRadius - 14
            : outerRadius - 10;

        ctx.beginPath();
        ctx.moveTo(Math.cos(rad) * rInner, Math.sin(rad) * rInner);
        ctx.lineTo(Math.cos(rad) * rOuter, Math.sin(rad) * rOuter);
        ctx.lineWidth = isMajor ? 2 : 1;
        ctx.strokeStyle = isMajor ? COLORS.tickMajor : COLORS.tickMinor;
        ctx.stroke();
      }

      // Cardinal & intercardinal labels
      const cardinals = [
        { label: "N", deg: 0, color: COLORS.needleNorth },
        { label: "NE", deg: 45, color: COLORS.textMuted },
        { label: "E", deg: 90, color: COLORS.cardinal },
        { label: "SE", deg: 135, color: COLORS.textMuted },
        { label: "S", deg: 180, color: COLORS.cardinal },
        { label: "SW", deg: 225, color: COLORS.textMuted },
        { label: "W", deg: 270, color: COLORS.cardinal },
        { label: "NW", deg: 315, color: COLORS.textMuted },
      ];

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const c of cardinals) {
        const rad = MathUtils.degToRad(c.deg - 90);
        const rLabel = innerRadius - 16;
        ctx.font =
          c.label.length === 1 ? "700 15px system-ui" : "600 11px system-ui";
        ctx.fillStyle = c.color;
        ctx.fillText(c.label, Math.cos(rad) * rLabel, Math.sin(rad) * rLabel);
      }

      // Target bearing bug on outer ring
      const targetRad = MathUtils.degToRad(state.targetBearingDeg - 90);
      const bx = Math.cos(targetRad) * (outerRadius + 4);
      const by = Math.sin(targetRad) * (outerRadius + 4);
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(targetRad + Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.lineTo(-6, -5);
      ctx.lineTo(6, -5);
      ctx.closePath();
      ctx.fillStyle = COLORS.target;
      ctx.fill();
      ctx.restore();

      // Azimuth Needle
      ctx.save();
      ctx.rotate(MathUtils.degToRad(state.headingDeg));

      // North-pointing tip
      ctx.beginPath();
      ctx.moveTo(0, -innerRadius + 24);
      ctx.lineTo(9, 0);
      ctx.lineTo(-9, 0);
      ctx.closePath();
      ctx.fillStyle = COLORS.needleNorth;
      ctx.fill();

      // South-pointing tail
      ctx.beginPath();
      ctx.moveTo(0, innerRadius - 30);
      ctx.lineTo(7, 0);
      ctx.lineTo(-7, 0);
      ctx.closePath();
      ctx.fillStyle = COLORS.needleSouth;
      ctx.fill();

      // Center pivot cap
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fillStyle = COLORS.brass;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fillStyle = COLORS.bgTop;
      ctx.fill();

      ctx.restore();
      ctx.restore();
    }

    _drawInclinometer(ctx, state) {
      const { cx, cy, radius, maxAngleDeg } = CONFIG.INCLINOMETER;
      const { COLORS } = CONFIG;

      ctx.save();
      ctx.translate(cx, cy);

      // Arc background
      const startAngle = MathUtils.degToRad(90 - maxAngleDeg - 12);
      const endAngle = MathUtils.degToRad(90 + maxAngleDeg + 12);

      ctx.beginPath();
      ctx.arc(0, 0, radius, startAngle, endAngle);
      ctx.lineWidth = 2;
      ctx.strokeStyle = COLORS.compassRing;
      ctx.stroke();

      // Inclinometer scale ticks (-45 to +45)
      for (let deg = -maxAngleDeg; deg <= maxAngleDeg; deg += 5) {
        const rad = MathUtils.degToRad(90 - deg);
        const isMajor = deg % 15 === 0;
        const r1 = radius - (isMajor ? 14 : 8);
        const r2 = radius;

        ctx.beginPath();
        ctx.moveTo(Math.cos(rad) * r1, Math.sin(rad) * r1);
        ctx.lineTo(Math.cos(rad) * r2, Math.sin(rad) * r2);
        ctx.lineWidth = isMajor ? 2 : 1;
        ctx.strokeStyle =
          deg === 0
            ? COLORS.seafoam
            : isMajor
              ? COLORS.tickMajor
              : COLORS.tickMinor;
        ctx.stroke();
      }

      // Port / Starboard labels
      ctx.font = "600 11px system-ui";
      ctx.fillStyle = COLORS.textMuted;
      ctx.textAlign = "right";
      ctx.fillText("PORT", -radius + 10, 34);
      ctx.textAlign = "left";
      ctx.fillText("STBD", radius - 10, 34);

      // Pendulum / Heel Needle
      ctx.save();
      ctx.rotate(MathUtils.degToRad(-state.heelDeg));
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, radius - 16);
      ctx.lineWidth = 3;
      ctx.strokeStyle = COLORS.brass;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, radius - 16, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = COLORS.seafoam;
      ctx.fill();
      ctx.restore();

      // Pivot
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fillStyle = COLORS.brass;
      ctx.fill();

      ctx.restore();
    }

    _drawHUD(ctx, state) {
      const { LOGICAL_WIDTH: w, LOGICAL_HEIGHT: h, COLORS } = CONFIG;

      // Top-left title & telemetry
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.font = "700 14px system-ui";
      ctx.fillStyle = COLORS.seafoam;
      ctx.fillText("AZIMUTH NEEDLE // INCLINOMETER", 24, 20);

      ctx.font = "600 13px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.fillStyle = COLORS.textPrimary;
      ctx.fillText(
        `HDG  ${MathUtils.formatDeg(state.headingDeg, 1).padStart(6, " ")}`,
        24,
        44
      );
      ctx.fillStyle = COLORS.target;
      ctx.fillText(
        `BRG  ${MathUtils.formatDeg(state.targetBearingDeg, 1).padStart(6, " ")}`,
        24,
        64
      );

      // Top-right inclinometer readout
      ctx.textAlign = "right";
      ctx.fillStyle = COLORS.brass;
      const side =
        Math.abs(state.heelDeg) < 0.2
          ? "LVL"
          : state.heelDeg < 0
            ? "PORT"
            : "STBD";
      ctx.fillText(
        `INC  ${Math.abs(state.heelDeg).toFixed(1)}° ${side}`,
        w - 24,
        44
      );

      // Bottom control hints
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.font = "500 12px system-ui";
      ctx.fillStyle = COLORS.textMuted;
      ctx.fillText(
        "A / D or ← / → : Steer Azimuth   •   W / S or ↑ / ↓ : Trim Heel   •   Drag : Aim Needle   •   R : Reset",
        w / 2,
        h - 14
      );
    }
  }

  /**
   * Application bootstrap and requestAnimationFrame loop.
   */
  function init() {
    const canvas = document.getElementById("game-canvas");
    const container = document.getElementById("game-viewport");
    const frameElement = document.querySelector(".canvas-frame");
    if (!canvas) {
      throw new Error("Could not find #game-canvas element.");
    }

    const viewport = new CanvasViewport(canvas, container, frameElement);
    const input = new InputManager(canvas, viewport);
    const state = new NauticalState();
    const renderer = new Renderer(canvas, viewport);

    let lastTime = performance.now();

    function frame(now) {
      const dt = Math.min((now - lastTime) / 1000, CONFIG.MAX_DT);
      lastTime = now;

      state.update(dt, input);
      renderer.render(state);

      requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
