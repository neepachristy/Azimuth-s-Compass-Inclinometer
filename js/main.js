(() => {
  "use strict";

  /**
   * Core configuration for the 800x600 logical coordinate space.
   */
  const CONFIG = Object.freeze({
    LOGICAL_WIDTH: 800,
    LOGICAL_HEIGHT: 600,
    MAX_DT: 0.05,
    PROGRESS_STORAGE_KEY: "azimuth_inclinometer_progress_v1",
    COLORS: {
      bgTop: "#040d1b",
      bgMid: "#07162c",
      bgBottom: "#091d38",
      gridLine: "rgba(96, 140, 196, 0.09)",
      gridMajor: "rgba(126, 174, 232, 0.16)",
      chartBorder: "rgba(79, 209, 197, 0.20)",
      bathymetryDeep: "rgba(44, 118, 178, 0.14)",
      bathymetryMid: "rgba(56, 152, 204, 0.18)",
      bathymetryShallow: "rgba(79, 209, 197, 0.22)",
      reefFill: "rgba(56, 189, 178, 0.13)",
      reefStroke: "rgba(79, 209, 197, 0.34)",
      coastHalo: "rgba(79, 209, 197, 0.16)",
      coastSand: "#b99e74",
      islandFill: "#1a332b",
      islandRidge: "#24473b",
      rockDark: "#243242",
      rockHighlight: "#475f7a",
      rockFoam: "rgba(196, 226, 245, 0.20)",
      buoyRed: "#e85a5a",
      buoyGreen: "#38e8b0",
      routeSurface: "rgba(24, 72, 88, 0.50)",
      routeGold: "rgba(212, 168, 83, 0.90)",
      routeCyan: "rgba(79, 209, 197, 0.90)",
      routeCenterline: "rgba(230, 240, 250, 0.28)",
      compassRing: "#1f3b64",
      compassFill: "rgba(7, 18, 36, 0.88)",
      tickMinor: "rgba(160, 190, 224, 0.40)",
      tickMajor: "#cfe2f7",
      cardinal: "#e9f2fc",
      needleNorth: "#ff5c5c",
      needleSouth: "#8ba6c7",
      brass: "#d4a853",
      goldLight: "#fae5a5",
      goldMid: "#d4a853",
      goldDark: "#9b7228",
      seafoam: "#4fd1c5",
      target: "#38e8b0",
      textPrimary: "#e6f0fa",
      textMuted: "#7f97b8",
    },
    MOTE_COUNT: 26,
    COMPASS: {
      cx: 400,
      cy: 280,
      outerRadius: 168,
      innerRadius: 136,
    },
    INCLINOMETER: {
      cx: 400,
      cy: 472,
      radius: 88,
      maxAngleDeg: 60,
      cautionThresholdDeg: 18,
      criticalThresholdDeg: 36,
    },
    FRICTION: {
      HIGH: {
        mode: "HIGH",
        label: "HIGH",
        deceleration: 320,
        cruiseSpeed: 76,
        heelDamping: 7.2,
        plumbDamping: 5.6,
        headingDamping: 3.6,
        color: "#f5b041",
      },
      ZERO: {
        mode: "ZERO",
        label: "ZERO",
        deceleration: 18,
        cruiseSpeed: 98,
        heelDamping: 0.65,
        plumbDamping: 0.50,
        headingDamping: 0.60,
        color: "#4fd1c5",
      },
    },
    LEVELS: Array.isArray(window.GAME_LEVELS) && window.GAME_LEVELS.length
      ? window.GAME_LEVELS
      : [
          {
            id: "calm-harbor",
            chartCode: "CHART 01",
            name: "Calm Harbor",
            subtitle: "Wide channel & gentle harbor swell",
            difficulty: { label: "CADET", seaState: 0.85, speedMult: 0.95, color: "#38e8b0" },
            routeHalfWidth: 22,
            laneSpacing: 14,
            waypoints: [
              [116, 530], [232, 496], [200, 368], [248, 240], [216, 130],
              [398, 98], [578, 130], [548, 250], [598, 368], [556, 490], [682, 530],
            ],
            targets: { targetScore: 900, hazards: [] },
            frictionZones: [{ start: 0.0, end: 1.01, mode: "HIGH" }],
            angleLimits: { cautionDeg: 20, criticalDeg: 38, capsizeDeg: 56 },
            timeLimitSec: 90,
            starRequirements: {
              oneStar: { minScore: 400, maxMistakes: 5 },
              twoStars: { minScore: 720, maxMistakes: 2, maxTimeSec: 75 },
              threeStars: { minScore: 950, maxMistakes: 0, maxTimeSec: 55 },
            },
          },
        ],
  });

  /**
   * Nautical chart geography kept strictly inside the safe 800x600 area.
   */
  const CHART_DATA = Object.freeze({
    bathymetry: [
      // Deep central channel basin
      {
        level: "deep",
        points: [
          [220, 65],
          [380, 46],
          [565, 68],
          [630, 190],
          [612, 355],
          [555, 515],
          [395, 548],
          [235, 512],
          [175, 360],
          [190, 185],
        ],
      },
      // Northwest shelf contour
      {
        level: "mid",
        points: [
          [28, 92],
          [140, 82],
          [214, 145],
          [206, 255],
          [130, 286],
          [38, 252],
        ],
      },
      // Northeast shelf contour
      {
        level: "mid",
        points: [
          [585, 76],
          [745, 72],
          [778, 175],
          [750, 274],
          [635, 280],
          [572, 185],
        ],
      },
      // Southwest shelf contour
      {
        level: "mid",
        points: [
          [26, 330],
          [165, 318],
          [226, 405],
          [210, 535],
          [90, 560],
          [24, 485],
        ],
      },
      // Southeast shelf contour
      {
        level: "mid",
        points: [
          [588, 326],
          [748, 320],
          [776, 430],
          [744, 546],
          [608, 542],
          [565, 435],
        ],
      },
    ],
    reefs: [
      // NW shallow reef
      [
        [44, 114],
        [135, 102],
        [182, 152],
        [176, 218],
        [118, 246],
        [52, 214],
      ],
      // NE shoal reef
      [
        [612, 112],
        [726, 98],
        [762, 172],
        [722, 236],
        [626, 244],
        [594, 182],
      ],
      // SW coral/rock reef
      [
        [48, 368],
        [146, 354],
        [192, 412],
        [172, 498],
        [82, 518],
        [42, 456],
      ],
      // SE lagoon reef
      [
        [612, 356],
        [724, 348],
        [758, 428],
        [720, 502],
        [622, 496],
        [592, 422],
      ],
    ],
    islands: [
      // NW main island
      {
        coast: [
          [60, 128],
          [116, 116],
          [154, 148],
          [148, 194],
          [104, 212],
          [62, 188],
        ],
        ridge: [
          [82, 146],
          [116, 140],
          [130, 166],
          [108, 186],
          [80, 174],
        ],
      },
      // NW small islet
      {
        coast: [
          [152, 216],
          [184, 212],
          [194, 236],
          [170, 250],
          [148, 234],
        ],
        ridge: [
          [164, 224],
          [178, 224],
          [176, 238],
          [162, 236],
        ],
      },
      // NE headland island
      {
        coast: [
          [644, 116],
          [718, 108],
          [748, 152],
          [732, 198],
          [672, 206],
          [636, 164],
        ],
        ridge: [
          [668, 134],
          [710, 132],
          [722, 164],
          [688, 180],
          [658, 160],
        ],
      },
      // SW rocky island
      {
        coast: [
          [68, 408],
          [124, 396],
          [150, 434],
          [132, 476],
          [80, 482],
          [56, 444],
        ],
        ridge: [
          [84, 422],
          [118, 418],
          [126, 446],
          [98, 460],
          [78, 442],
        ],
      },
      // SE main island
      {
        coast: [
          [634, 374],
          [706, 366],
          [740, 412],
          [724, 466],
          [660, 476],
          [624, 430],
        ],
        ridge: [
          [658, 394],
          [700, 392],
          [712, 428],
          [678, 448],
          [648, 424],
        ],
      },
    ],
    rocks: [
      { x: 184, y: 122, r: 9, foam: true },
      { x: 196, y: 132, r: 6, foam: false },
      { x: 604, y: 224, r: 8, foam: true },
      { x: 616, y: 236, r: 5, foam: false },
      { x: 174, y: 376, r: 8, foam: true },
      { x: 186, y: 388, r: 5, foam: false },
      { x: 158, y: 504, r: 7, foam: true },
      { x: 604, y: 472, r: 9, foam: true },
      { x: 744, y: 358, r: 6, foam: true },
    ],
    buoys: [
      { x: 214, y: 178, kind: "port", label: "P-1", phase: 0.2 },
      { x: 586, y: 162, kind: "stbd", label: "S-2", phase: 1.4 },
      { x: 212, y: 422, kind: "port", label: "P-3", phase: 2.3 },
      { x: 588, y: 404, kind: "stbd", label: "S-4", phase: 3.1 },
    ],
    routeHalfWidth: 18,
    routeWaypoints: [
      [118, 534],
      [238, 506],
      [196, 374],
      [252, 246],
      [212, 130],
      [398, 96],
      [576, 130],
      [548, 252],
      [602, 368],
      [556, 494],
      [682, 534],
    ],
    routeLabels: [
      { text: "WEST SOUND", x: 146, y: 318, angleDeg: -72 },
      { text: "NORTH PASS", x: 398, y: 78, angleDeg: 0 },
      { text: "EAST CHANNEL", x: 650, y: 316, angleDeg: 74 },
    ],
    routeHazards: [
      { fraction: 0.14, laneOffset: 0, radius: 8.5, label: "SHOAL" },
      { fraction: 0.31, laneOffset: -12, radius: 8.5, label: "ROCK" },
      { fraction: 0.48, laneOffset: 12, radius: 9.0, label: "REEF" },
      { fraction: 0.67, laneOffset: 0, radius: 8.5, label: "SHOAL" },
      { fraction: 0.84, laneOffset: -12, radius: 8.5, label: "ROCK" },
    ],
  });

  /**
   * Builds a smooth Catmull-Rom sailing route with centerline samples,
   * unit tangents, unit normals, and cumulative arc lengths.
   */
  class CatmullRomRoute {
    constructor(waypoints, halfWidth = 18, samplesPerSegment = 28) {
      this.waypoints = waypoints.map(([x, y]) => ({ x, y }));
      this.halfWidth = halfWidth;
      this.samplesPerSegment = samplesPerSegment;
      this.samples = [];
      this.leftBoundary = [];
      this.rightBoundary = [];
      this.totalLength = 0;

      this._build();
    }

    _catmullRomPointAndTangent(p0, p1, p2, p3, t) {
      const t2 = t * t;
      const t3 = t2 * t;

      const x =
        0.5 *
        (2 * p1.x +
          (-p0.x + p2.x) * t +
          (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
          (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3);

      const y =
        0.5 *
        (2 * p1.y +
          (-p0.y + p2.y) * t +
          (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
          (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3);

      const dx =
        0.5 *
        ((-p0.x + p2.x) +
          2 * (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t +
          3 * (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t2);

      const dy =
        0.5 *
        ((-p0.y + p2.y) +
          2 * (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t +
          3 * (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t2);

      const len = Math.hypot(dx, dy) || 1;
      const tx = dx / len;
      const ty = dy / len;
      const nx = -ty;
      const ny = tx;

      return { x, y, tx, ty, nx, ny };
    }

    _build() {
      const pts = this.waypoints;
      const n = pts.length;
      if (n < 2) return;

      // Extrapolate phantom endpoints for smooth entry and exit tangents
      const phantomStart = {
        x: 2 * pts[0].x - pts[1].x,
        y: 2 * pts[0].y - pts[1].y,
      };
      const phantomEnd = {
        x: 2 * pts[n - 1].x - pts[n - 2].x,
        y: 2 * pts[n - 1].y - pts[n - 2].y,
      };

      const extended = [phantomStart, ...pts, phantomEnd];
      let arcLength = 0;
      let prev = null;

      for (let seg = 0; seg < n - 1; seg++) {
        const p0 = extended[seg];
        const p1 = extended[seg + 1];
        const p2 = extended[seg + 2];
        const p3 = extended[seg + 3];

        const startStep = seg === 0 ? 0 : 1;
        for (let step = startStep; step <= this.samplesPerSegment; step++) {
          const t = step / this.samplesPerSegment;
          const pt = this._catmullRomPointAndTangent(p0, p1, p2, p3, t);

          if (prev) {
            arcLength += Math.hypot(pt.x - prev.x, pt.y - prev.y);
          }

          const sample = {
            x: pt.x,
            y: pt.y,
            tx: pt.tx,
            ty: pt.ty,
            nx: pt.nx,
            ny: pt.ny,
            arcLength,
          };

          this.samples.push(sample);
          this.leftBoundary.push([
            pt.x + pt.nx * this.halfWidth,
            pt.y + pt.ny * this.halfWidth,
          ]);
          this.rightBoundary.push([
            pt.x - pt.nx * this.halfWidth,
            pt.y - pt.ny * this.halfWidth,
          ]);

          prev = sample;
        }
      }

      this.totalLength = arcLength;
    }

    sampleAtDistance(distance) {
      const count = this.samples.length;
      if (count === 0) return null;
      const clamped = MathUtils.clamp(distance, 0, this.totalLength);

      let lo = 0;
      let hi = count - 1;
      while (lo < hi - 1) {
        const mid = (lo + hi) >> 1;
        if (this.samples[mid].arcLength <= clamped) {
          lo = mid;
        } else {
          hi = mid;
        }
      }

      const a = this.samples[lo];
      const b = this.samples[hi];
      const span = b.arcLength - a.arcLength;
      const u = span > 1e-6 ? (clamped - a.arcLength) / span : 0;

      const tx = a.tx + (b.tx - a.tx) * u;
      const ty = a.ty + (b.ty - a.ty) * u;
      const tLen = Math.hypot(tx, ty) || 1;
      const utx = tx / tLen;
      const uty = ty / tLen;

      return {
        x: a.x + (b.x - a.x) * u,
        y: a.y + (b.y - a.y) * u,
        tx: utx,
        ty: uty,
        nx: -uty,
        ny: utx,
        arcLength: clamped,
      };
    }
  }

  /**
   * Pure physics model for the cargo vessel following a Catmull-Rom route.
   * Completely independent from canvas rendering.
   */
  class CargoVessel {
    constructor(route, options = {}) {
      this.route = route;
      this.cruiseSpeed = options.cruiseSpeed ?? 76;
      this.maxSpeed = options.maxSpeed ?? 118;
      this.acceleration = options.acceleration ?? 95;
      this.deceleration = options.deceleration ?? 320;
      this.turnResponsiveness = options.turnResponsiveness ?? 6.5;
      this.laneSpacing = options.laneSpacing ?? 12;
      this.reset();
    }

    reset() {
      this.distance = 0;
      this.progress = 0;
      this.speed = 0;
      this.targetSpeed = this.cruiseSpeed;
      this.enginePaused = false;
      this.atStart = true;
      this.atFinish = false;
      this.turnRateDegPerSec = 0;
      this.laneIndex = 1; // 0: Port (-12), 1: Center (0), 2: Starboard (+12)
      this.laneOffset = 0;

      const initial = this.route.sampleAtDistance(0);
      this.position = initial ? { x: initial.x, y: initial.y } : { x: 0, y: 0 };
      this.tangent = initial ? { x: initial.tx, y: initial.ty } : { x: 0, y: -1 };
      this.normal = initial ? { x: initial.nx, y: initial.ny } : { x: 1, y: 0 };
      this.headingDeg = this._courseFromTangent(this.tangent);
    }

    selectLane(delta) {
      this.laneIndex = MathUtils.clamp(this.laneIndex + delta, 0, 2);
    }

    setLane(index) {
      this.laneIndex = MathUtils.clamp(index, 0, 2);
    }

    getLaneLabel() {
      return this.laneIndex === 0 ? "PORT" : this.laneIndex === 2 ? "STBD" : "CTR";
    }

    _courseFromTangent(tangent) {
      return MathUtils.normalizeDeg(
        MathUtils.radToDeg(Math.atan2(tangent.x, -tangent.y))
      );
    }

    toggleEngine() {
      if (this.atFinish) return;
      this.enginePaused = !this.enginePaused;
    }

    update(dt, frictionSpec = CONFIG.FRICTION.HIGH, throttleInput = 0, speedMult = 1.0) {
      const total = this.route.totalLength;
      if (total <= 0) return;

      this.deceleration = frictionSpec.deceleration;
      const activeCruise = (frictionSpec.cruiseSpeed ?? this.cruiseSpeed) * speedMult;
      const remainingToFinish = Math.max(0, total - this.distance);
      const remainingToStart = Math.max(0, this.distance);

      // Ship only moves under W (+1 forward) / S (-1 backward); releasing both decelerates to 0
      let desiredSpeed = 0;
      if (!this.enginePaused) {
        if (throttleInput > 0 && !this.atFinish) {
          desiredSpeed = activeCruise;
        } else if (throttleInput < 0 && !this.atStart) {
          desiredSpeed = -activeCruise * 0.85;
        }
      }

      // Smooth kinematic braking near route boundaries [0, total]
      if (desiredSpeed > 0) {
        const brakingDist = (this.speed * this.speed) / (2 * this.deceleration) + 4;
        if (remainingToFinish <= brakingDist) {
          desiredSpeed = Math.min(
            desiredSpeed,
            Math.max(4, Math.sqrt(2 * this.deceleration * remainingToFinish))
          );
        }
      } else if (desiredSpeed < 0) {
        const brakingDist = (this.speed * this.speed) / (2 * this.deceleration) + 4;
        if (remainingToStart <= brakingDist) {
          desiredSpeed = Math.max(
            desiredSpeed,
            -Math.max(4, Math.sqrt(2 * this.deceleration * remainingToStart))
          );
        }
      }

      this.targetSpeed = MathUtils.clamp(desiredSpeed, -this.maxSpeed, this.maxSpeed);

      // Fast forward/reverse acceleration (W/S) and friction-driven deceleration on release
      if (this.speed < this.targetSpeed) {
        const rate = throttleInput > 0 ? this.acceleration : this.deceleration;
        this.speed = Math.min(this.targetSpeed, this.speed + rate * dt);
      } else if (this.speed > this.targetSpeed) {
        const rate = throttleInput < 0 ? this.acceleration : this.deceleration;
        this.speed = Math.max(this.targetSpeed, this.speed - rate * dt);
      }

      // Snap tiny residual speed to zero when stopped
      if (this.targetSpeed === 0 && Math.abs(this.speed) < 0.15) {
        this.speed = 0;
      }

      // Advance along route and stop cleanly at route boundaries [0, total]
      const nextDistance = this.distance + this.speed * dt;
      if (nextDistance >= total) {
        this.distance = total;
        this.speed = 0;
        this.atFinish = true;
        this.atStart = false;
      } else if (nextDistance <= 0) {
        this.distance = 0;
        this.speed = 0;
        this.atStart = true;
        this.atFinish = false;
      } else {
        this.distance = nextDistance;
        this.atStart = false;
        this.atFinish = false;
      }

      this.progress = MathUtils.clamp(this.distance / total, 0, 1);

      const sample = this.route.sampleAtDistance(this.distance);
      if (!sample) return;

      // Smoothly transition lateral lane offset along route normal
      const targetLaneOffset = (this.laneIndex - 1) * this.laneSpacing;
      this.laneOffset +=
        (targetLaneOffset - this.laneOffset) * Math.min(1, 6.0 * dt);

      this.position.x = sample.x + sample.nx * this.laneOffset;
      this.position.y = sample.y + sample.ny * this.laneOffset;
      this.tangent.x = sample.tx;
      this.tangent.y = sample.ty;
      this.normal.x = sample.nx;
      this.normal.y = sample.ny;

      // Smoothly align vessel heading to route tangent and record turn rate
      const targetCourseDeg = this._courseFromTangent(this.tangent);
      const headingDiff = MathUtils.shortestAngleDiffDeg(
        this.headingDeg,
        targetCourseDeg
      );
      const stepDeg =
        headingDiff * Math.min(1, this.turnResponsiveness * dt);
      this.turnRateDegPerSec = dt > 1e-6 ? stepDeg / dt : 0;
      this.headingDeg = MathUtils.normalizeDeg(this.headingDeg + stepDeg);
    }
  }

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
    formatTime(seconds) {
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      const wholeSecs = Math.floor(secs);
      const tenths = Math.floor((secs - wholeSecs) * 10);
      return `${String(mins).padStart(2, "0")}:${String(wholeSecs).padStart(2, "0")}.${tenths}`;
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
      // Cap DPR at 2 for crisp HiDPI rendering with optimal mobile/desktop fill-rate
      this.dpr = MathUtils.clamp(rawDpr, 1, 2);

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
      this.justPressed = new Set();
      this.pendingClick = null;
      this.pointer = {
        active: false,
        target: null,
        x: CONFIG.COMPASS.cx,
        y: CONFIG.COMPASS.cy,
      };
      this._bindEvents();
    }

    _bindEvents() {
      const preventScrollCodes = new Set([
        "ArrowUp",
        "ArrowDown",
        "ArrowLeft",
        "ArrowRight",
        "Space",
        "PageUp",
        "PageDown",
        "Home",
        "End",
      ]);

      window.addEventListener("keydown", (e) => {
        if (window.nauticalAudio) window.nauticalAudio.unlock();
        if (preventScrollCodes.has(e.code)) {
          e.preventDefault();
        }
        if (!e.repeat && !this.keys.has(e.code)) {
          this.justPressed.add(e.code);
        }
        this.keys.add(e.code);
      });

      window.addEventListener("keyup", (e) => {
        this.keys.delete(e.code);
      });

      window.addEventListener("blur", () => {
        this.keys.clear();
        this.justPressed.clear();
        this.pointer.active = false;
        this.pointer.target = null;
      });

      // Prevent touch/wheel scrolling on the game canvas
      this.canvas.addEventListener(
        "touchstart",
        (e) => e.preventDefault(),
        { passive: false }
      );
      this.canvas.addEventListener(
        "touchmove",
        (e) => e.preventDefault(),
        { passive: false }
      );
      this.canvas.addEventListener(
        "wheel",
        (e) => e.preventDefault(),
        { passive: false }
      );

      const updatePointerPos = (clientX, clientY) => {
        const pos = this.viewport.clientToLogical(clientX, clientY);
        this.pointer.x = pos.x;
        this.pointer.y = pos.y;
      };

      const detectDragTarget = (x, y) => {
        const incDx = x - CONFIG.INCLINOMETER.cx;
        const incDy = y - CONFIG.INCLINOMETER.cy;
        const incDist = Math.hypot(incDx, incDy);
        if (incDy >= -20 && incDist <= CONFIG.INCLINOMETER.radius + 24) {
          return "inclinometer";
        }
        return "compass";
      };

      this.canvas.addEventListener("pointerdown", (e) => {
        if (window.nauticalAudio) window.nauticalAudio.unlock();
        e.preventDefault();
        updatePointerPos(e.clientX, e.clientY);
        this.pointer.active = true;
        this.pointer.target = detectDragTarget(this.pointer.x, this.pointer.y);
        this.pendingClick = { x: this.pointer.x, y: this.pointer.y };
        if (typeof this.canvas.setPointerCapture === "function") {
          try {
            this.canvas.setPointerCapture(e.pointerId);
          } catch (_) {
            // Ignore capture errors on synthetic events
          }
        }
      });

      window.addEventListener("pointermove", (e) => {
        if (!this.pointer.active) return;
        updatePointerPos(e.clientX, e.clientY);
      });

      const endPointer = () => {
        this.pointer.active = false;
        this.pointer.target = null;
      };

      window.addEventListener("pointerup", endPointer);
      window.addEventListener("pointercancel", endPointer);
    }

    isDown(...codes) {
      return codes.some((code) => this.keys.has(code));
    }

    consumePress(code) {
      if (this.justPressed.has(code)) {
        this.justPressed.delete(code);
        return true;
      }
      return false;
    }

    consumeClick() {
      const click = this.pendingClick;
      this.pendingClick = null;
      return click;
    }

    setVirtualKey(code, isPressed) {
      if (isPressed) {
        if (!this.keys.has(code)) this.justPressed.add(code);
        this.keys.add(code);
      } else {
        this.keys.delete(code);
      }
    }
  }

  /**
   * Holds the simulation state for the azimuth compass needle and inclinometer.
   */
  class NauticalState {
    constructor() {
      this._spaceWasDown = false;
      this.screen = "SAILING"; // SAILING | MAP
      this.currentLevelIndex = 0;
      this.levelRecords = this._loadProgress();
      this.reset();
    }

    _defaultRecords() {
      return CONFIG.LEVELS.map((_, idx) => ({
        unlocked: idx === 0,
        completed: false,
        bestScore: 0,
        bestStars: 0,
      }));
    }

    _loadProgress() {
      const defaults = this._defaultRecords();
      try {
        const raw = window.localStorage.getItem(CONFIG.PROGRESS_STORAGE_KEY);
        if (!raw) return defaults;
        const parsed = JSON.parse(raw);
        if (!parsed || !Array.isArray(parsed.records)) return defaults;

        return defaults.map((def, idx) => {
          const saved = parsed.records[idx];
          if (!saved) return def;
          const prevCompleted = idx === 0 ? true : Boolean(parsed.records[idx - 1]?.completed);
          return {
            unlocked: idx === 0 || Boolean(saved.unlocked) || prevCompleted,
            completed: Boolean(saved.completed),
            bestScore: Number.isFinite(saved.bestScore) ? saved.bestScore : 0,
            bestStars: Number.isFinite(saved.bestStars) ? saved.bestStars : 0,
          };
        });
      } catch (_) {
        return defaults;
      }
    }

    _saveProgress() {
      try {
        const payload = {
          version: 1,
          records: this.levelRecords.map((r, idx) => ({
            id: CONFIG.LEVELS[idx]?.id || `level-${idx + 1}`,
            unlocked: Boolean(r.unlocked),
            completed: Boolean(r.completed),
            bestScore: r.bestScore || 0,
            bestStars: r.bestStars || 0,
          })),
        };
        window.localStorage.setItem(
          CONFIG.PROGRESS_STORAGE_KEY,
          JSON.stringify(payload)
        );
      } catch (_) {
        // Ignore storage quota or private-mode errors
      }
    }

    isLevelUnlocked(index) {
      if (index === 0) return true;
      const rec = this.levelRecords[index];
      return Boolean(rec && rec.unlocked);
    }

    getCurrentLevel() {
      return CONFIG.LEVELS[this.currentLevelIndex] || CONFIG.LEVELS[0];
    }

    selectLevel(index) {
      const clamped = MathUtils.clamp(index, 0, CONFIG.LEVELS.length - 1);
      if (!this.isLevelUnlocked(clamped)) return false;
      this.currentLevelIndex = clamped;
      this.screen = "SAILING";
      this.reset();
      return true;
    }

    openMap() {
      this.screen = "MAP";
    }

    reset() {
      const level = this.getCurrentLevel();
      this.level = level;
      this.route = new CatmullRomRoute(
        level.waypoints,
        level.routeHalfWidth
      );
      this.vessel = new CargoVessel(this.route, {
        laneSpacing: level.laneSpacing,
      });

      this.elapsed = 0;
      this.headingDeg = 0;
      this.headingVelocity = 0;
      this.vessel.reset();
      this.targetBearingDeg = this.vessel.headingDeg;
      this.heelDeg = 0;
      this.targetHeelDeg = 0;
      this.heelTrimDeg = 0;
      this.heelVelocity = 0;
      this.cargoOffset = 0;
      this.frictionOverride = null; // null = automatic route-progress zones
      this.activeFriction = this.getActiveFriction();
      this.plumbAngleDeg = 0;
      this.plumbVelocity = 0;
      this.fork = level.fork || null;
      this.selectedBranch = this.fork ? this.fork.defaultBranch : null;
      this.branchLocked = false;
      this.branchOffset = 0;
      this.targetBeacons = this._buildTargetBeacons();
      this.targetsCollected = 0;
      this.reversalState = {
        triggered: false,
        warning: false,
        warningTimer: 0,
        active: false,
        timer: 0,
        duration: (level.reversal && level.reversal.durationSec) || 3.2,
      };
      this.torqueMult = 1.0;
      this.inVortexName = null;
      this.vortexHeelDeg = 0;
      this.vortexPullSpeed = 0;
      this.vortexZones = this._buildVortexZones();
      this.gates = this._buildGates();
      this.driftingObjects = this._buildDriftingObjects();
      this.hazards = this._buildRouteHazards();
      this.collisionMarkers = [];
      this.collisionPenalty = 0;
      this.collisionFlashTimer = 0;
      this.vesselStatus = "NORMAL"; // NORMAL | TIPPING | CAPSIZED | RECOVERING
      this.tippingTimer = 0;
      this.recoveryProgress = 0;
      this.runTimer = 0;
      this.timeRemaining = level.timeLimitSec;
      this.timeExpired = false;
      this.score = 0;
      this.combo = 1;
      this.maxCombo = 1;
      this.stableStreakTime = 0;
      this.mistakes = 0;
      this.collisions = 0;
      this.capsizes = 0;
      this._hadTipping = false;
      this._wasCritical = false;
      this.stabilitySum = 0;
      this.stabilitySamples = 0;
      this.routeCompleted = false;
      this.completionBonus = 0;
      this.finalStats = null;
      this.balance = {
        lateralG: 0,
        verticalG: 1,
        rightingMoment: 1,
        stability: 100,
        bobX: 0,
        bobY: 1,
      };
      this.angleLimits = level.angleLimits;
      this.inclineStatus = this.computeInclineStatus(0);
      this.seaState = level.difficulty.seaState;
      this.speedMult = level.difficulty.speedMult;
      if (window.nauticalAudio) {
        window.nauticalAudio.setLevel(this.currentLevelIndex);
        window.nauticalAudio.setTempestEyeDucking(false);
      }
      this.weatherState = {
        activeZoneName: null,
        windDeg: (level.weather && level.weather.baseWindDeg) || 260,
        windForce: (level.weather && level.weather.baseWindForce) || 3,
        rainIntensity: (level.weather && level.weather.stormIntensity) || 0.15,
        windHeelDeg: 0,
        crossSurgeDeg: 0,
        surgeActive: false,
        currentPushSpeed: 0,
        lightningAlpha: 0,
        lightningCooldown: 3.5,
      };
      this.rainDrops = this._createRainDrops(64);
      this.motes = this._createMotes(CONFIG.MOTE_COUNT);
    }

    _createRainDrops(count) {
      const drops = [];
      for (let i = 0; i < count; i++) {
        drops.push({
          x: ((i * 97) % CONFIG.LOGICAL_WIDTH),
          y: ((i * 73) % CONFIG.LOGICAL_HEIGHT),
          len: 10 + (i % 4) * 4,
          speed: 240 + (i % 5) * 45,
        });
      }
      return drops;
    }

    _updateEnvironmentAndStorms(dt) {
      const wCfg = this.level.weather || {
        stormIntensity: 0.15,
        baseWindDeg: 260,
        baseWindForce: 3.0,
        surgeIntervalSec: 18,
        surgeStrength: 3.0,
        currentVec: { x: 0.1, y: 0 },
        squallZones: [],
      };

      // Check active storm zone (Western Squall / Eastern Gale) by route progress
      const prog = this.vessel.progress;
      let activeZone = null;
      for (const z of wCfg.squallZones || []) {
        if (prog >= z.start && prog <= z.end) {
          activeZone = z;
          break;
        }
      }

      const targetWindDeg = activeZone ? activeZone.windDeg : wCfg.baseWindDeg;
      const gust = Math.sin(this.elapsed * 2.3) * 1.8 + Math.sin(this.elapsed * 4.1) * 1.1;
      const targetWindForce = (activeZone ? activeZone.force : wCfg.baseWindForce) + gust;
      const targetRain = activeZone
        ? activeZone.rain
        : wCfg.stormIntensity * 0.45;

      const ws = this.weatherState;
      ws.activeZoneName = activeZone ? activeZone.name : null;
      const windDiff = MathUtils.shortestAngleDiffDeg(ws.windDeg, targetWindDeg);
      ws.windDeg = MathUtils.normalizeDeg(ws.windDeg + windDiff * Math.min(1, 2.5 * dt));
      ws.windForce += (targetWindForce - ws.windForce) * Math.min(1, 3.0 * dt);
      ws.rainIntensity += (targetRain - ws.rainIntensity) * Math.min(1, 2.5 * dt);

      // Wind lateral force relative to vessel heading -> induces heel
      const windRelRad = MathUtils.degToRad(ws.windDeg - this.vessel.headingDeg);
      ws.windHeelDeg = Math.sin(windRelRad) * ws.windForce;

      // Cross-surge wave pulses: use explicit progress windows when defined (e.g. Level 4's 2 cross-surges), else periodic
      const surgeWindows = wCfg.crossSurgeWindows;
      if (Array.isArray(surgeWindows) && surgeWindows.length > 0) {
        let activeSurge = null;
        for (const sw of surgeWindows) {
          if (prog >= sw.start && prog <= sw.end) {
            activeSurge = sw;
            break;
          }
        }
        ws.surgeActive = Boolean(activeSurge);
        if (activeSurge) {
          const t = (prog - activeSurge.start) / Math.max(0.01, activeSurge.end - activeSurge.start);
          ws.crossSurgeDeg = Math.sin(t * Math.PI) * activeSurge.sign * activeSurge.strength;
        } else {
          ws.crossSurgeDeg = 0;
        }
      } else {
        const surgePeriod = wCfg.surgeIntervalSec || 12;
        const phaseInPeriod = this.elapsed % surgePeriod;
        ws.surgeActive = phaseInPeriod < 2.2 && this.elapsed > 1.5;
        const surgeEnv = ws.surgeActive
          ? Math.sin((phaseInPeriod / 2.2) * Math.PI)
          : 0;
        const surgeSign = Math.floor(this.elapsed / surgePeriod) % 2 === 0 ? 1 : -1;
        ws.crossSurgeDeg = surgeEnv * surgeSign * (wCfg.surgeStrength || 6);
      }

      // Sea current projection onto vessel tangent -> assists or resists vessel movement
      const cVec = wCfg.currentVec || { x: 0, y: 0 };
      const dotTangent =
        cVec.x * this.vessel.tangent.x + cVec.y * this.vessel.tangent.y;
      ws.currentPushSpeed = dotTangent * 16 + Math.cos(windRelRad) * (ws.windForce * 0.45);

      // Lightning flashes during heavy squalls/gales
      if (ws.lightningAlpha > 0) {
        ws.lightningAlpha = Math.max(0, ws.lightningAlpha - dt * 2.4);
      }
      ws.lightningCooldown -= dt;
      if (ws.lightningCooldown <= 0) {
        if (ws.rainIntensity >= 0.55) {
          ws.lightningAlpha = 0.35 + ws.rainIntensity * 0.25;
        }
        ws.lightningCooldown = 3.2 + (1 - Math.min(0.9, ws.rainIntensity)) * 4.5;
      }

      // Animate slanted rain streaks along live wind direction
      const windRad = MathUtils.degToRad(ws.windDeg);
      const vxWind = Math.sin(windRad) * (60 + ws.windForce * 10);
      const vyBase = 210 + ws.rainIntensity * 180;
      for (const d of this.rainDrops) {
        d.x += vxWind * dt;
        d.y += (d.speed + vyBase * 0.35) * dt;
        if (d.y > CONFIG.LOGICAL_HEIGHT + 20) {
          d.y = -20;
          d.x = (d.x + CONFIG.LOGICAL_WIDTH * 1.3) % CONFIG.LOGICAL_WIDTH;
        }
        if (d.x > CONFIG.LOGICAL_WIDTH + 20) d.x -= CONFIG.LOGICAL_WIDTH + 40;
        if (d.x < -20) d.x += CONFIG.LOGICAL_WIDTH + 40;
      }
    }

    _buildVortexZones() {
      const list = (this.level && this.level.vortexZones) || [];
      return list.map((v) => {
        const sample = this.route.sampleAtDistance(v.fraction * this.route.totalLength);
        return {
          name: v.name,
          x: sample ? sample.x + sample.nx * (v.branchOffset || 0) : 400,
          y: sample ? sample.y + sample.ny * (v.branchOffset || 0) : 280,
          radius: v.radius || 42,
          swirlStrength: v.swirlStrength || 15,
          pullSpeed: v.pullSpeed || 16,
          torqueMult: v.torqueMult ?? 0.45,
        };
      });
    }

    _buildGates() {
      const list = (this.level && this.level.gates) || [];
      return list.map((g) => {
        const sample = this.route.sampleAtDistance(g.fraction * this.route.totalLength);
        return {
          id: g.id,
          name: g.name,
          fraction: g.fraction,
          x: sample ? sample.x : 400,
          y: sample ? sample.y : 300,
          tx: sample ? sample.tx : 1,
          ty: sample ? sample.ty : 0,
          nx: sample ? sample.nx : 0,
          ny: sample ? sample.ny : 1,
          cycleSec: g.cycleSec || 9.0,
          phaseOffset: g.phaseOffset || 0,
          states: g.states || ["OPEN", "CLOSING", "NARROW", "SHUT", "OPENING", "CLEAR"],
          currentState: "OPEN",
          stateIndex: 0,
          openRatio: 1,
          cooldown: 0,
        };
      });
    }

    _buildDriftingObjects() {
      const list = (this.level && this.level.driftingObjects) || [];
      return list.map((d) => {
        const sample = this.route.sampleAtDistance(d.fraction * this.route.totalLength);
        const ax = sample ? sample.x : 400;
        const ay = sample ? sample.y : 300;
        return {
          kind: d.kind,
          label: d.label,
          anchorX: ax,
          anchorY: ay,
          x: ax,
          y: ay,
          ampX: d.ampX || 14,
          ampY: d.ampY || 9,
          freq: d.freq || 1.2,
          phase: d.phase || 0,
          radius: d.radius || 7,
          cooldown: 0,
        };
      });
    }

    _buildTargetBeacons() {
      const beacons = [];
      const list = (this.level && this.level.targets && this.level.targets.beacons) || [];
      for (const b of list) {
        const sample = this.route.sampleAtDistance(b.fraction * this.route.totalLength);
        if (!sample) continue;
        let offset = 0;
        if (this.fork && b.branch !== "ANY" && this.fork.branches[b.branch]) {
          offset = this.fork.branches[b.branch].offset;
        }
        beacons.push({
          x: sample.x + sample.nx * offset,
          y: sample.y + sample.ny * offset,
          radius: b.radius || 14,
          label: b.label,
          branch: b.branch,
          bonus: b.bonus || 100,
          collected: false,
        });
      }
      return beacons;
    }

    _buildRouteHazards() {
      const hazards = [];
      const list = (this.level && this.level.targets && this.level.targets.hazards) || [];
      for (const h of list) {
        const sample = this.route.sampleAtDistance(
          h.fraction * this.route.totalLength
        );
        if (!sample) continue;
        hazards.push({
          x: sample.x + sample.nx * h.laneOffset,
          y: sample.y + sample.ny * h.laneOffset,
          radius: h.radius,
          label: h.label,
          cooldown: 0,
          hitCount: 0,
        });
      }
      return hazards;
    }

    getAutoFrictionMode(progress) {
      const zones = (this.level && this.level.frictionZones) || [];
      for (const zone of zones) {
        if (progress >= zone.start && progress < zone.end) {
          return zone.mode;
        }
      }
      return "HIGH";
    }

    getActiveFriction() {
      const autoMode = this.getAutoFrictionMode(this.vessel ? this.vessel.progress : 0);
      const mode = this.frictionOverride ?? autoMode;
      return {
        ...CONFIG.FRICTION[mode],
        isAuto: this.frictionOverride === null,
      };
    }

    computeInclineStatus(heelDeg) {
      const absDeg = Math.abs(heelDeg);
      const limits = this.angleLimits || {
        cautionDeg: CONFIG.INCLINOMETER.cautionThresholdDeg,
        criticalDeg: CONFIG.INCLINOMETER.criticalThresholdDeg,
      };

      if (absDeg < limits.cautionDeg) {
        return {
          label: "STABLE",
          color: "#38e8b0",
          glow: "rgba(56, 232, 176, 0.32)",
          level: 0,
        };
      }
      if (absDeg < limits.criticalDeg) {
        return {
          label: "CAUTION",
          color: "#f5b041",
          glow: "rgba(245, 176, 65, 0.36)",
          level: 1,
        };
      }
      return {
        label: "CRITICAL",
        color: "#ff5c5c",
        glow: "rgba(255, 92, 92, 0.44)",
        level: 2,
      };
    }

    _createMotes(count) {
      const motes = [];
      for (let i = 0; i < count; i++) {
        // Deterministic golden-ratio distribution across the 800x600 chart
        const u = ((i * 0.61803398875) % 1);
        const v = (((i + 3) * 0.38196601125) % 1);
        motes.push({
          x: 24 + u * (CONFIG.LOGICAL_WIDTH - 48),
          y: 24 + v * (CONFIG.LOGICAL_HEIGHT - 48),
          radius: 1.0 + (i % 4) * 0.45,
          vx: 4 + (i % 5) * 1.8,
          vy: -2.2 + ((i % 3) - 1) * 1.4,
          phase: i * 0.85,
          alpha: 0.25 + (i % 5) * 0.11,
          warm: i % 3 === 0,
        });
      }
      return motes;
    }

    _updateMotes(dt) {
      const { LOGICAL_WIDTH: w, LOGICAL_HEIGHT: h } = CONFIG;
      for (const m of this.motes) {
        m.x += (m.vx + Math.sin(this.elapsed * 0.7 + m.phase) * 3.5) * dt;
        m.y += (m.vy + Math.cos(this.elapsed * 0.55 + m.phase) * 2.5) * dt;

        if (m.x > w + 12) m.x = -12;
        if (m.x < -12) m.x = w + 12;
        if (m.y > h + 12) m.y = -12;
        if (m.y < -12) m.y = h + 12;
      }
    }

    update(dt, input) {
      this.elapsed += dt;
      this._updateMotes(dt);

      const click = input.consumeClick();

      // Global UI overlay toggles: [M] Map, [H] Guide, [Escape] Return to Sailing
      if (input.consumePress("KeyM")) {
        this.screen = this.screen === "MAP" ? "SAILING" : "MAP";
        return;
      }
      if (input.consumePress("KeyH")) {
        this.screen = this.screen === "GUIDE" ? "SAILING" : "GUIDE";
        return;
      }
      if (input.consumePress("Escape") && this.screen !== "SAILING") {
        this.screen = "SAILING";
        return;
      }

      // Top-right HUD pill buttons: MAP [M] and GUIDE [H]
      if (click) {
        if (click.x >= 722 && click.x <= 776 && click.y >= 106 && click.y <= 124) {
          this.screen = this.screen === "MAP" ? "SAILING" : "MAP";
          return;
        }
        if (click.x >= 660 && click.x <= 716 && click.y >= 106 && click.y <= 124) {
          this.screen = this.screen === "GUIDE" ? "SAILING" : "GUIDE";
          return;
        }
      }

      // Instructions & Control Guide screen
      if (this.screen === "GUIDE") {
        if (input.consumePress("Enter") || input.consumePress("Space") || click) {
          this.screen = "SAILING";
        }
        return;
      }

      // Level Selection (MAP) screen interaction (5 configurable charts)
      if (this.screen === "MAP") {
        if (input.consumePress("Digit1")) this.selectLevel(0);
        if (input.consumePress("Digit2")) this.selectLevel(1);
        if (input.consumePress("Digit3")) this.selectLevel(2);
        if (input.consumePress("Digit4")) this.selectLevel(3);
        if (input.consumePress("Digit5")) this.selectLevel(4);
        if (input.consumePress("Enter") || input.consumePress("Space")) {
          this.selectLevel(this.currentLevelIndex);
        }
        if (click) {
          const cards = Renderer.getLevelCardRects(CONFIG.LOGICAL_WIDTH);
          for (let i = 0; i < cards.length && i < CONFIG.LEVELS.length; i++) {
            const c = cards[i];
            if (
              click.x >= c.x &&
              click.x <= c.x + c.w &&
              click.y >= c.y &&
              click.y <= c.y + c.h
            ) {
              this.selectLevel(i);
              return;
            }
          }
        }
        return;
      }

      // Completion / Final Victory modal buttons
      if (this.routeCompleted && click) {
        const isFinalVictory = this.currentLevelIndex === CONFIG.LEVELS.length - 1;
        if (isFinalVictory) {
          const mw = 408;
          const mh = 312;
          const mx = (CONFIG.LOGICAL_WIDTH - mw) * 0.5;
          const my = (CONFIG.LOGICAL_HEIGHT - mh) * 0.5 - 6;
          const btnY = my + mh - 42;
          const btnH = 28;
          const btnW = 172;
          const mapBtnX = mx + 22;
          const replayBtnX = mx + mw - 22 - btnW;

          if (
            click.x >= mapBtnX &&
            click.x <= mapBtnX + btnW &&
            click.y >= btnY &&
            click.y <= btnY + btnH
          ) {
            this.openMap();
            return;
          }
          if (
            click.x >= replayBtnX &&
            click.x <= replayBtnX + btnW &&
            click.y >= btnY &&
            click.y <= btnY + btnH
          ) {
            this.reset();
            return;
          }
        } else {
          const mw = 356;
          const mh = 276;
          const mx = (CONFIG.LOGICAL_WIDTH - mw) * 0.5;
          const my = (CONFIG.LOGICAL_HEIGHT - mh) * 0.5 - 10;
          const btnY = my + mh - 40;
          const btnH = 26;
          const mapBtnX = mx + 24;
          const replayBtnX = mx + mw - 166;
          const btnW = 142;

          if (
            click.x >= mapBtnX &&
            click.x <= mapBtnX + btnW &&
            click.y >= btnY &&
            click.y <= btnY + btnH
          ) {
            this.openMap();
            return;
          }
          if (
            click.x >= replayBtnX &&
            click.x <= replayBtnX + btnW &&
            click.y >= btnY &&
            click.y <= btnY + btnH
          ) {
            this.reset();
            return;
          }
        }
      }

      // Reset / Replay with R (preserves progression)
      if (input.isDown("KeyR")) {
        this.reset();
        return;
      }

      // Freeze voyage physics once route is completed (modal remains interactive)
      if (this.routeCompleted) {
        return;
      }

      // Edge-triggered actions: Space (Hold/Sail), Q/C/E (Lanes or Forked Branches), F (Friction)
      if (input.consumePress("Space")) {
        this.vessel.toggleEngine();
      }
      if (input.consumePress("KeyQ")) {
        if (this.fork && this.fork.branches.Q) {
          if (!this.branchLocked) {
            this.selectedBranch = "Q";
            if (window.nauticalAudio) window.nauticalAudio.playBranchSelect();
          }
        } else {
          this.vessel.selectLane(-1);
          if (window.nauticalAudio) window.nauticalAudio.playBranchSelect();
        }
      }
      if (input.consumePress("KeyE")) {
        if (this.fork && this.fork.branches.E) {
          if (!this.branchLocked) {
            this.selectedBranch = "E";
            if (window.nauticalAudio) window.nauticalAudio.playBranchSelect();
          }
        } else {
          this.vessel.selectLane(1);
          if (window.nauticalAudio) window.nauticalAudio.playBranchSelect();
        }
      }
      const centerPressed = input.consumePress("KeyC");
      if (centerPressed) {
        this.heelTrimDeg = 0;
        this.cargoOffset = 0;
        this.heelVelocity = 0;
        this.plumbVelocity = 0;
        if (this.fork && this.fork.branches.C && !this.branchLocked) {
          this.selectedBranch = "C";
          if (window.nauticalAudio) window.nauticalAudio.playBranchSelect();
        } else {
          this.vessel.setLane(1);
        }
        if (this.vesselStatus === "CAPSIZED" || this.vesselStatus === "TIPPING") {
          this.vesselStatus = "RECOVERING";
          this.recoveryProgress = 0;
          if (window.nauticalAudio) window.nauticalAudio.playRecover();
        }
      }
      if (input.consumePress("KeyF")) {
        const current = this.getActiveFriction().mode;
        this.frictionOverride = current === "HIGH" ? "ZERO" : "HIGH";
      }

      this.activeFriction = this.getActiveFriction();
      const headingDamping = this.activeFriction.headingDamping;
      const heelDamping = this.activeFriction.heelDamping;

      // Azimuth compass steering (ArrowLeft / ArrowRight)
      let turnInput = 0;
      if (input.isDown("ArrowLeft")) turnInput -= 1;
      if (input.isDown("ArrowRight")) turnInput += 1;

      // Pointer drag aims compass or inclinometer/plumb bob depending on drag target
      if (input.pointer.active && input.pointer.target === "compass") {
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

      this.headingVelocity += turnInput * 165 * this.torqueMult * dt;
      this.headingVelocity *= Math.exp(-headingDamping * dt);
      this.headingDeg = MathUtils.normalizeDeg(
        this.headingDeg + this.headingVelocity * dt
      );

      // Inclinometer angle control: ArrowUp / D increase angle, ArrowDown / A decrease angle
      let angleInput = 0;
      if (input.isDown("ArrowUp", "KeyD")) angleInput += 1;
      if (input.isDown("ArrowDown", "KeyA")) angleInput -= 1;

      this.heelTrimDeg = MathUtils.clamp(
        this.heelTrimDeg + angleInput * 36 * this.torqueMult * dt,
        -50,
        50
      );

      // W moves ship forward, S moves ship backward; releasing both decelerates to a stop
      let throttleInput = 0;
      if (input.isDown("KeyW")) throttleInput += 1;
      if (input.isDown("KeyS")) throttleInput -= 1;

      // Forked branch selection, branch locking, and reduced torque inside Tempest Eye
      const prog = this.vessel.progress;
      let branchSpeedMult = 1.0;
      let branchHeelBias = 0;
      let branchTorqueMult = 1.0;
      if (this.fork) {
        const inFork = prog >= this.fork.forkProgress && prog <= this.fork.mergeProgress;
        this.branchLocked = Boolean(this.fork.lockInFork && inFork);
        const branchSpec = this.fork.branches[this.selectedBranch] || null;
        const targetBranchOffset = inFork && branchSpec ? branchSpec.offset : 0;
        this.branchOffset += (targetBranchOffset - this.branchOffset) * Math.min(1, 5.5 * dt);
        if (inFork && branchSpec) {
          branchSpeedMult = branchSpec.speedMult || 1.0;
          branchHeelBias = branchSpec.heelBias || 0;
          branchTorqueMult = branchSpec.torqueMult ?? 1.0;
        }
      }

      // Level 5 two-second reversal warning followed by route reversal
      const revCfg = this.level.reversal;
      if (revCfg) {
        if (!this.reversalState.triggered && prog >= revCfg.triggerProgress) {
          this.reversalState.triggered = true;
          this.reversalState.warning = true;
          this.reversalState.warningTimer = revCfg.warningSec ?? 2.0;
          if (window.nauticalAudio) window.nauticalAudio.playWarning();
        }
        if (this.reversalState.warning) {
          this.reversalState.warningTimer = Math.max(0, this.reversalState.warningTimer - dt);
          if (this.reversalState.warningTimer <= 0) {
            this.reversalState.warning = false;
            this.reversalState.active = true;
            this.reversalState.timer = revCfg.durationSec;
          }
        } else if (this.reversalState.active) {
          this.reversalState.timer = Math.max(0, this.reversalState.timer - dt);
          if (this.reversalState.timer <= 0) {
            this.reversalState.active = false;
          }
        }
      }

      // Update vortex forces, 6-state gates, deterministic drifting objects, and storms
      this._updateVortexForces(branchTorqueMult);
      this._updateGates(dt);
      this._updateDriftingObjects(dt);
      this._updateEnvironmentAndStorms(dt);

      // Update cargo vessel physics along the Catmull-Rom route with active friction, currents & vortex pull
      if (this.vesselStatus === "CAPSIZED") {
        this.vessel.speed = 0;
      } else {
        const effectiveThrottle = this.reversalState.active ? -1 : throttleInput;
        this.vessel.update(
          dt,
          this.activeFriction,
          effectiveThrottle,
          this.speedMult * branchSpeedMult
        );
        // Apply environmental current drift & vortex pull
        if (!this.vessel.atFinish && !this.vessel.atStart && !this.vessel.enginePaused) {
          const driftFactor = this.activeFriction.mode === "ZERO" ? 0.55 : 0.22;
          const totalDrift = this.weatherState.currentPushSpeed * driftFactor + this.vortexPullSpeed;
          const nextDist = MathUtils.clamp(
            this.vessel.distance + totalDrift * dt,
            0,
            this.route.totalLength
          );
          this.vessel.distance = nextDist;
          this.vessel.progress = nextDist / (this.route.totalLength || 1);
        }
      }

      // Offset vessel position onto active forked branch
      if (this.fork && Math.abs(this.branchOffset) > 0.05) {
        this.vessel.position.x += this.vessel.normal.x * this.branchOffset;
        this.vessel.position.y += this.vessel.normal.y * this.branchOffset;
      }

      // Enforce 6-state gate barriers (West Reef Gate & Crown Narrows Gate)
      this._checkGateCollisions(dt);

      // Check target beacon collection
      if (this.targetBeacons && this.targetBeacons.length) {
        for (const b of this.targetBeacons) {
          if (b.collected) continue;
          const dist = Math.hypot(this.vessel.position.x - b.x, this.vessel.position.y - b.y);
          if (dist <= b.radius + 9) {
            b.collected = true;
            this.targetsCollected += 1;
            this.score += b.bonus;
            if (window.nauticalAudio) window.nauticalAudio.playTargetCollect();
          }
        }
      }

      // Tempest Eye music ducking when inside Tempest Eye (C branch on Level 5)
      if (window.nauticalAudio) {
        const inTempestEye =
          this.level.id === "tempest-crown" &&
          this.fork &&
          this.selectedBranch === "C" &&
          prog >= this.fork.forkProgress &&
          prog <= this.fork.mergeProgress;
        window.nauticalAudio.setTempestEyeDucking(inTempestEye);
      }

      this.activeFriction = this.getActiveFriction();
      const courseBearingDeg = this.vessel.headingDeg;
      this.targetBearingDeg = courseBearingDeg;

      // Connect cargo vessel movement, turn rate, wind forces, cross-surges & vortex swirl to heel angle
      const speedRatio = Math.abs(this.vessel.speed) / this.vessel.cruiseSpeed;
      const courseErrorDeg = MathUtils.shortestAngleDiffDeg(
        this.headingDeg,
        courseBearingDeg
      );
      const courseHeel =
        Math.sin(MathUtils.degToRad(courseErrorDeg)) * speedRatio * 9.5;
      const turnCentrifugalHeel = MathUtils.clamp(
        this.vessel.turnRateDegPerSec * 0.16 * speedRatio,
        -14,
        14
      );
      const cargoHeel = this.cargoOffset * 20;

      const swell =
        Math.sin(this.elapsed * 1.45) * 4.5 +
        Math.sin(this.elapsed * 0.62 + 1.1) * 2.5;
      const rudderHeel = MathUtils.clamp(this.headingVelocity * 0.14, -22, 22);

      this.targetHeelDeg = MathUtils.clamp(
        swell * this.seaState +
          rudderHeel +
          courseHeel +
          turnCentrifugalHeel +
          cargoHeel +
          branchHeelBias +
          this.weatherState.windHeelDeg +
          this.weatherState.crossSurgeDeg +
          this.vortexHeelDeg +
          this.heelTrimDeg,
        -CONFIG.INCLINOMETER.maxAngleDeg,
        CONFIG.INCLINOMETER.maxAngleDeg
      );

      // Mouse & touch dragging for the inclinometer and plumb bob
      if (input.pointer.active && input.pointer.target === "inclinometer") {
        const dx = input.pointer.x - CONFIG.INCLINOMETER.cx;
        const dy = input.pointer.y - CONFIG.INCLINOMETER.cy;
        const dragAngleDeg = MathUtils.clamp(
          MathUtils.radToDeg(Math.atan2(dx, dy)),
          -CONFIG.INCLINOMETER.maxAngleDeg,
          CONFIG.INCLINOMETER.maxAngleDeg
        );
        this.heelTrimDeg = MathUtils.clamp(dragAngleDeg, -55, 55);
        this.targetHeelDeg = dragAngleDeg;
        this.heelDeg += (dragAngleDeg - this.heelDeg) * Math.min(1, 18 * dt);
        this.heelVelocity *= 0.5;
        this.plumbAngleDeg +=
          (-dragAngleDeg - this.plumbAngleDeg) * Math.min(1, 14 * dt);
      } else {
        // Critically-damped spring-damper response for smooth needle motion
        const springForce = (this.targetHeelDeg - this.heelDeg) * 18.0;
        this.heelVelocity += springForce * dt;
        this.heelVelocity *= Math.exp(-heelDamping * dt);
        this.heelDeg = MathUtils.clamp(
          this.heelDeg + this.heelVelocity * dt,
          -CONFIG.INCLINOMETER.maxAngleDeg,
          CONFIG.INCLINOMETER.maxAngleDeg
        );
      }

      this._checkHazardCollisions(dt);
      this._updateBalanceSystem(dt);
      this._updateTippingAndRecovery(dt);
      this.inclineStatus = this.computeInclineStatus(this.heelDeg);
      this._updateScoringAndCompletion(dt);
    }

    _updateVortexForces(branchTorqueMult) {
      let torqueMult = branchTorqueMult;
      let vortexHeel = 0;
      let vortexPull = 0;
      let activeVortex = null;

      const vx = this.vessel.position.x;
      const vy = this.vessel.position.y;
      for (const v of this.vortexZones || []) {
        const dist = Math.hypot(vx - v.x, vy - v.y);
        if (dist <= v.radius) {
          const factor = 1 - dist / v.radius;
          activeVortex = v.name;
          torqueMult = Math.min(torqueMult, v.torqueMult);
          vortexHeel += Math.sin(this.elapsed * 5.2) * v.swirlStrength * factor;
          vortexPull -= v.pullSpeed * factor;
        }
      }

      this.torqueMult = torqueMult;
      this.inVortexName = activeVortex;
      this.vortexHeelDeg = vortexHeel;
      this.vortexPullSpeed = vortexPull;
    }

    _updateGates(dt) {
      for (const g of this.gates || []) {
        if (g.cooldown > 0) g.cooldown = Math.max(0, g.cooldown - dt);
        const t = ((this.elapsed + g.phaseOffset) % g.cycleSec) / g.cycleSec;
        const idx = Math.min(g.states.length - 1, Math.floor(t * g.states.length));
        g.stateIndex = idx;
        g.currentState = g.states[idx];
        // Openness ratio across the 6 states: OPEN(1), CLOSING(0.65), NARROW(0.35), SHUT(0), OPENING(0.45), CLEAR(1)
        const opennessMap = [1.0, 0.65, 0.35, 0.0, 0.45, 1.0];
        g.openRatio = opennessMap[idx] ?? 1.0;
      }
    }

    _checkGateCollisions(dt) {
      const vx = this.vessel.position.x;
      const vy = this.vessel.position.y;
      for (const g of this.gates || []) {
        if (g.currentState !== "SHUT" || g.cooldown > 0) continue;
        const dist = Math.hypot(vx - g.x, vy - g.y);
        if (dist < 14) {
          g.cooldown = 1.6;
          this.vessel.speed = -28;
          this.heelVelocity += 85;
          this.collisionPenalty = MathUtils.clamp(this.collisionPenalty + 18, 0, 65);
          this.collisionFlashTimer = 1.0;
          this.collisions += 1;
          this._registerMistake(90);
          this.collisionMarkers.push({
            x: g.x,
            y: g.y,
            life: 0,
            maxLife: 1.4,
          });
        }
      }
    }

    _updateDriftingObjects(dt) {
      const vx = this.vessel.position.x;
      const vy = this.vessel.position.y;
      for (const d of this.driftingObjects || []) {
        if (d.cooldown > 0) d.cooldown = Math.max(0, d.cooldown - dt);
        d.x = d.anchorX + Math.sin(this.elapsed * d.freq + d.phase) * d.ampX;
        d.y = d.anchorY + Math.cos(this.elapsed * d.freq * 0.8 + d.phase) * d.ampY;

        if (d.cooldown <= 0) {
          const dist = Math.hypot(vx - d.x, vy - d.y);
          if (dist < d.radius + 9) {
            d.cooldown = 1.8;
            this.vessel.speed *= 0.5;
            this.heelVelocity += (d.x >= vx ? -1 : 1) * 75;
            this.collisionPenalty = MathUtils.clamp(this.collisionPenalty + 20, 0, 65);
            this.collisionFlashTimer = 1.1;
            this.collisions += 1;
            this._registerMistake(100);
            this.collisionMarkers.push({
              x: (vx + d.x) * 0.5,
              y: (vy + d.y) * 0.5,
              life: 0,
              maxLife: 1.4,
            });
          }
        }
      }
    }

    _registerMistake(penaltyPoints) {
      this.mistakes += 1;
      this.combo = 1;
      this.stableStreakTime = 0;
      this.score = Math.max(0, this.score - penaltyPoints);
      if (window.nauticalAudio) {
        if (penaltyPoints >= 90) window.nauticalAudio.playCollision();
        else window.nauticalAudio.playWarning();
      }
    }

    _updateScoringAndCompletion(dt) {
      if (this.routeCompleted) return;

      this.runTimer += dt;
      this.timeRemaining = Math.max(0, this.level.timeLimitSec - this.runTimer);
      if (this.timeRemaining <= 0) {
        this.timeExpired = true;
      }
      this.stabilitySum += this.balance.stability;
      this.stabilitySamples += 1;

      const isCritical = this.inclineStatus.level === 2;
      if (isCritical && !this._wasCritical) {
        this._registerMistake(60);
      }
      this._wasCritical = isCritical;

      // Stable movement rewards & x1..x5 combo progression
      if (
        this.inclineStatus.level === 0 &&
        Math.abs(this.vessel.speed) > 2 &&
        this.vesselStatus === "NORMAL"
      ) {
        this.stableStreakTime += dt;
        const targetCombo = Math.min(
          5,
          1 + Math.floor(this.stableStreakTime / 2.5)
        );
        this.combo = Math.max(this.combo, targetCombo);
        this.maxCombo = Math.max(this.maxCombo, this.combo);
        this.score += 12 * this.combo * dt;
      } else if (this.inclineStatus.level >= 1) {
        this.stableStreakTime = Math.max(0, this.stableStreakTime - dt * 1.5);
      }

      // Route completion bonus & per-level star requirements
      if (this.vessel.atFinish) {
        this.routeCompleted = true;
        const timeBonus = Math.max(
          0,
          Math.round((this.level.timeLimitSec - this.runTimer) * 5)
        );
        const cleanBonus = this.mistakes === 0 ? 250 : 0;
        this.completionBonus = 500 + timeBonus + cleanBonus;
        this.score = Math.round(this.score + this.completionBonus);

        const avgStability =
          this.stabilitySamples > 0
            ? Math.round(this.stabilitySum / this.stabilitySamples)
            : Math.round(this.balance.stability);

        const req = this.level.starRequirements;
        let stars = 0;
        if (
          this.score >= req.threeStars.minScore &&
          this.mistakes <= req.threeStars.maxMistakes &&
          this.runTimer <= req.threeStars.maxTimeSec
        ) {
          stars = 3;
        } else if (
          this.score >= req.twoStars.minScore &&
          this.mistakes <= req.twoStars.maxMistakes &&
          this.runTimer <= req.twoStars.maxTimeSec
        ) {
          stars = 2;
        } else if (
          this.score >= req.oneStar.minScore &&
          this.mistakes <= req.oneStar.maxMistakes
        ) {
          stars = 1;
        }

        const allTargetsReached =
          this.targetsCollected >= (this.targetBeacons ? this.targetBeacons.length : 0);
        const noTipping = !this._hadTipping && this.capsizes === 0;
        const genuineCompletion = this.vessel.atFinish && allTargetsReached && noTipping;

        this.finalStats = {
          score: this.score,
          time: this.runTimer,
          timeLimit: this.level.timeLimitSec,
          avgStability,
          maxCombo: this.maxCombo,
          mistakes: this.mistakes,
          collisions: this.collisions,
          capsizes: this.capsizes,
          completionBonus: this.completionBonus,
          stars,
          allTargetsReached,
          noTipping,
          genuineCompletion,
        };

        const rec = this.levelRecords[this.currentLevelIndex];
        if (rec) {
          rec.bestScore = Math.max(rec.bestScore, this.score);
          rec.bestStars = Math.max(rec.bestStars, stars);
          if (genuineCompletion) {
            rec.completed = true;
            const nextRec = this.levelRecords[this.currentLevelIndex + 1];
            if (nextRec) {
              nextRec.unlocked = true;
            }
          }
          this._saveProgress();
        }
        if (window.nauticalAudio) window.nauticalAudio.playComplete();
      }
    }

    _checkHazardCollisions(dt) {
      if (this.collisionFlashTimer > 0) {
        this.collisionFlashTimer = Math.max(0, this.collisionFlashTimer - dt);
      }

      // Decay collision stability penalty when inclination is STABLE
      if (Math.abs(this.heelDeg) < this.angleLimits.cautionDeg) {
        this.collisionPenalty = Math.max(0, this.collisionPenalty - 6.5 * dt);
      } else {
        this.collisionPenalty = Math.max(0, this.collisionPenalty - 1.5 * dt);
      }

      // Update active pulsing collision markers
      for (let i = this.collisionMarkers.length - 1; i >= 0; i--) {
        const m = this.collisionMarkers[i];
        m.life += dt;
        if (m.life >= m.maxLife) {
          this.collisionMarkers.splice(i, 1);
        }
      }

      const hullRadius = 9.5;
      const vx = this.vessel.position.x;
      const vy = this.vessel.position.y;

      for (const h of this.hazards) {
        if (h.cooldown > 0) {
          h.cooldown = Math.max(0, h.cooldown - dt);
          continue;
        }
        const dx = vx - h.x;
        const dy = vy - h.y;
        const dist = Math.hypot(dx, dy);

        if (dist < hullRadius + h.radius) {
          h.cooldown = 1.8;
          h.hitCount += 1;

          // Determine lateral impact side relative to vessel normal
          const sideDot =
            dx * this.vessel.normal.x + dy * this.vessel.normal.y;
          const impactSign = sideDot >= 0 ? 1 : -1;

          // Collision impulse affects inclination, plumb bob, speed, and stability
          this.heelVelocity += impactSign * 95;
          this.heelTrimDeg = MathUtils.clamp(
            this.heelTrimDeg + impactSign * 14,
            -55,
            55
          );
          this.plumbVelocity -= impactSign * 110;
          this.vessel.speed *= 0.42;
          this.collisionPenalty = MathUtils.clamp(
            this.collisionPenalty + 24,
            0,
            65
          );
          this.collisionFlashTimer = 1.25;
          this.collisions += 1;
          this._registerMistake(120);

          this.collisionMarkers.push({
            x: (vx + h.x) * 0.5,
            y: (vy + h.y) * 0.5,
            life: 0,
            maxLife: 1.6,
          });
        }
      }
    }

    _updateTippingAndRecovery(dt) {
      const absHeel = Math.abs(this.heelDeg);

      if (this.vesselStatus === "CAPSIZED") {
        // Automatic gentle recovery if user trims back below 22°
        if (absHeel < 22) {
          this.vesselStatus = "RECOVERING";
          this.recoveryProgress = 0;
        }
        return;
      }

      if (this.vesselStatus === "RECOVERING") {
        this.recoveryProgress = Math.min(1, this.recoveryProgress + dt / 1.35);
        this.heelTrimDeg *= Math.exp(-4.0 * dt);
        this.collisionPenalty = Math.max(0, this.collisionPenalty - 28 * dt);
        this.tippingTimer = 0;

        if (this.recoveryProgress >= 1) {
          this.vesselStatus = "NORMAL";
          this.recoveryProgress = 0;
          this.vessel.enginePaused = false;
        }
        return;
      }

      // NORMAL or TIPPING state using per-level angle limits
      const limits = this.angleLimits;
      const isCritical =
        absHeel >= limits.criticalDeg ||
        this.balance.stability <= 22;

      if (isCritical) {
        this.tippingTimer += dt;
        this.vesselStatus = "TIPPING";
        this._hadTipping = true;

        if (absHeel >= limits.capsizeDeg || this.tippingTimer >= 2.2) {
          this.vesselStatus = "CAPSIZED";
          this.vessel.enginePaused = true;
          this.vessel.speed = 0;
          this.balance.stability = 0;
          this.capsizes += 1;
          this._registerMistake(200);
          if (window.nauticalAudio) window.nauticalAudio.playCapsize();
        }
      } else {
        this.tippingTimer = Math.max(0, this.tippingTimer - dt * 1.5);
        this.vesselStatus = "NORMAL";
      }
    }

    _updateBalanceSystem(dt) {
      const heelRad = MathUtils.degToRad(this.heelDeg);
      const lateralG = Math.sin(heelRad);
      const verticalG = Math.cos(heelRad);
      const plumbDamping = this.activeFriction.plumbDamping;

      // Plumb bob pendulum physics in vessel-local frame
      const targetPlumbDeg = -this.heelDeg;
      const plumbDiffRad = MathUtils.degToRad(targetPlumbDeg - this.plumbAngleDeg);
      const plumbTorque =
        26.0 * Math.sin(plumbDiffRad) * verticalG - this.heelVelocity * 0.22;
      this.plumbVelocity += MathUtils.radToDeg(plumbTorque) * dt;
      this.plumbVelocity *= Math.exp(-plumbDamping * dt);
      this.plumbAngleDeg = MathUtils.clamp(
        this.plumbAngleDeg + this.plumbVelocity * dt,
        -70,
        70
      );

      const plumbRad = MathUtils.degToRad(this.plumbAngleDeg);
      const bobX = Math.sin(plumbRad);
      const bobY = Math.cos(plumbRad);

      // Trigonometric stability score from 0 to 100
      const maxSin = Math.sin(MathUtils.degToRad(CONFIG.INCLINOMETER.maxAngleDeg));
      const sinImbalance = Math.abs(lateralG) / maxSin;
      const motionPenalty = MathUtils.clamp(
        Math.abs(this.heelVelocity) * 0.0035 + Math.abs(this.plumbVelocity) * 0.0015,
        0,
        0.2
      );
      const rawStability =
        100 * (0.45 * verticalG + 0.55 * (1 - sinImbalance) - motionPenalty) -
        this.collisionPenalty;

      this.balance = {
        lateralG,
        verticalG,
        rightingMoment: verticalG * (1 - sinImbalance * 0.5),
        stability:
          this.vesselStatus === "CAPSIZED"
            ? 0
            : MathUtils.clamp(rawStability, 0, 100),
        bobX,
        bobY,
      };
    }
  }

  /**
   * Reusable 2D canvas drawing primitives for nautical instruments and HUD.
   */
  const DrawHelpers = {
    drawLine(ctx, x1, y1, x2, y2, color, lineWidth = 1) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.lineWidth = lineWidth;
      ctx.strokeStyle = color;
      ctx.stroke();
    },

    drawCircle(ctx, x, y, radius, { fillStyle, strokeStyle, lineWidth = 1 } = {}) {
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      if (fillStyle) {
        ctx.fillStyle = fillStyle;
        ctx.fill();
      }
      if (strokeStyle) {
        ctx.lineWidth = lineWidth;
        ctx.strokeStyle = strokeStyle;
        ctx.stroke();
      }
    },

    drawArc(ctx, x, y, radius, startAngle, endAngle, { strokeStyle, lineWidth = 1 } = {}) {
      ctx.beginPath();
      ctx.arc(x, y, radius, startAngle, endAngle);
      if (strokeStyle) {
        ctx.lineWidth = lineWidth;
        ctx.strokeStyle = strokeStyle;
        ctx.stroke();
      }
    },

    drawRadialTick(ctx, radiusInner, radiusOuter, angleRad, color, lineWidth = 1) {
      const cos = Math.cos(angleRad);
      const sin = Math.sin(angleRad);
      this.drawLine(
        ctx,
        cos * radiusInner,
        sin * radiusInner,
        cos * radiusOuter,
        sin * radiusOuter,
        color,
        lineWidth
      );
    },

    drawPolygon(ctx, points, { fillStyle, strokeStyle, lineWidth = 1 } = {}) {
      if (!points.length) return;
      ctx.beginPath();
      ctx.moveTo(points[0][0], points[0][1]);
      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i][0], points[i][1]);
      }
      ctx.closePath();
      if (fillStyle) {
        ctx.fillStyle = fillStyle;
        ctx.fill();
      }
      if (strokeStyle) {
        ctx.lineWidth = lineWidth;
        ctx.strokeStyle = strokeStyle;
        ctx.stroke();
      }
    },

    drawSmoothClosedPath(
      ctx,
      points,
      { fillStyle, strokeStyle, lineWidth = 1, dash = null } = {}
    ) {
      const len = points.length;
      if (len < 3) return;

      ctx.save();
      ctx.beginPath();
      const startMidX = (points[len - 1][0] + points[0][0]) * 0.5;
      const startMidY = (points[len - 1][1] + points[0][1]) * 0.5;
      ctx.moveTo(startMidX, startMidY);

      for (let i = 0; i < len; i++) {
        const curr = points[i];
        const next = points[(i + 1) % len];
        const midX = (curr[0] + next[0]) * 0.5;
        const midY = (curr[1] + next[1]) * 0.5;
        ctx.quadraticCurveTo(curr[0], curr[1], midX, midY);
      }
      ctx.closePath();

      if (fillStyle) {
        ctx.fillStyle = fillStyle;
        ctx.fill();
      }
      if (strokeStyle) {
        if (dash) ctx.setLineDash(dash);
        ctx.lineWidth = lineWidth;
        ctx.strokeStyle = strokeStyle;
        ctx.stroke();
      }
      ctx.restore();
    },

    drawText(
      ctx,
      text,
      x,
      y,
      { font = "12px system-ui", color = "#ffffff", align = "left", baseline = "top" } = {}
    ) {
      ctx.font = font;
      ctx.fillStyle = color;
      ctx.textAlign = align;
      ctx.textBaseline = baseline;
      ctx.fillText(text, x, y);
    },

    drawRoundedRect(
      ctx,
      x,
      y,
      width,
      height,
      radius,
      { fillStyle, strokeStyle, lineWidth = 1 } = {}
    ) {
      const r = Math.min(radius, width * 0.5, height * 0.5);
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + width - r, y);
      ctx.quadraticCurveTo(x + width, y, x + width, y + r);
      ctx.lineTo(x + width, y + height - r);
      ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
      ctx.lineTo(x + r, y + height);
      ctx.quadraticCurveTo(x, y + height, x, y + height - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();

      if (fillStyle) {
        ctx.fillStyle = fillStyle;
        ctx.fill();
      }
      if (strokeStyle) {
        ctx.lineWidth = lineWidth;
        ctx.strokeStyle = strokeStyle;
        ctx.stroke();
      }
    },
  };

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
      this._staticBgCanvas = null;
      this._cachedScaleKey = "";
    }

    _ensureStaticBackdrop() {
      const scaleKey = `${this.canvas.width}x${this.canvas.height}`;
      if (this._staticBgCanvas && this._cachedScaleKey === scaleKey) {
        return;
      }

      if (!this._staticBgCanvas) {
        this._staticBgCanvas = document.createElement("canvas");
      }
      this._staticBgCanvas.width = this.canvas.width;
      this._staticBgCanvas.height = this.canvas.height;

      const bgCtx = this._staticBgCanvas.getContext("2d", { alpha: false });
      if (!bgCtx) return;

      bgCtx.setTransform(this.viewport.scaleX, 0, 0, this.viewport.scaleY, 0, 0);
      const { LOGICAL_WIDTH: w, LOGICAL_HEIGHT: h } = CONFIG;
      this._renderDeepWater(bgCtx, w, h);
      this._renderBathymetricContours(bgCtx);
      this._renderChartGrid(bgCtx, w, h);
      this._renderShallowReefs(bgCtx);

      this._cachedScaleKey = scaleKey;
    }

    render(state) {
      const ctx = this.ctx;
      ctx.save();

      this._beginFrame(ctx);
      this._renderBackground(ctx, state);
      this._renderAzimuthCompass(ctx, state);
      this._renderInclinometer(ctx, state);
      this._renderHUD(ctx, state);

      ctx.restore();
    }

    _beginFrame(ctx) {
      ctx.setTransform(this.viewport.scaleX, 0, 0, this.viewport.scaleY, 0, 0);
    }

    _renderBackground(ctx, state) {
      const { LOGICAL_WIDTH: w, LOGICAL_HEIGHT: h } = CONFIG;

      // Clip all chart artwork strictly inside the safe 800x600 logical area
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      ctx.clip();

      this._ensureStaticBackdrop();
      if (this._staticBgCanvas) {
        ctx.drawImage(this._staticBgCanvas, 0, 0, w, h);
      } else {
        this._renderDeepWater(ctx, w, h);
        this._renderBathymetricContours(ctx);
        this._renderChartGrid(ctx, w, h);
        this._renderShallowReefs(ctx);
      }

      this._renderCurrents(ctx, state, w, h);
      this._renderWaveSwells(ctx, w, state.elapsed);
      this._renderSailingRoute(ctx, state.route, state.elapsed, state.level, state);
      this._renderIslands(ctx);
      this._renderRocks(ctx);
      this._renderBuoys(ctx, state.elapsed);
      this._renderTargetBeacons(ctx, state);
      this._renderVortexZones(ctx, state);
      this._renderGates(ctx, state);
      this._renderDriftingObjects(ctx, state);
      this._renderRouteHazards(ctx, state);
      this._renderVesselOnRoute(ctx, state);
      this._renderCollisionMarkers(ctx, state);
      this._renderRouteLabels(ctx, state.route);
      this._renderFloatingMotes(ctx, state);
      this._renderAnimatedWeather(ctx, state, w, h);
      this._renderAtmosphericVignette(ctx, w, h);
      this._renderWarningEffects(ctx, state, w, h);

      ctx.restore();
    }

    _renderCurrents(ctx, state, width, height) {
      const cVec = (state.level.weather && state.level.weather.currentVec) || { x: 0.15, y: 0 };
      const mag = Math.hypot(cVec.x, cVec.y) || 0.1;
      const ux = cVec.x / mag;
      const uy = cVec.y / mag;
      const speed = 26 + mag * 34;

      ctx.save();
      ctx.lineCap = "round";
      ctx.lineWidth = 1.3;
      ctx.strokeStyle = "rgba(79, 209, 197, 0.13)";

      for (let i = 0; i < 14; i++) {
        const baseX = (i * 137) % width;
        const baseY = (i * 89) % height;
        const travel = (state.elapsed * speed + i * 29) % 160;
        const x = (baseX + ux * travel + width) % width;
        const y = (baseY + uy * travel + height) % height;

        ctx.beginPath();
        ctx.moveTo(x - ux * 12, y - uy * 12);
        ctx.lineTo(x + ux * 12, y + uy * 12);
        ctx.stroke();
      }
      ctx.restore();
    }

    _renderAnimatedWeather(ctx, state, width, height) {
      const ws = state.weatherState;
      if (!ws) return;

      // Storm cloud & mist veil during squalls/gales
      if (ws.rainIntensity > 0.25) {
        ctx.save();
        ctx.fillStyle = `rgba(10, 22, 40, ${(ws.rainIntensity * 0.24).toFixed(3)})`;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }

      // Slanted animated rain streaks driven by wind angle
      if (ws.rainIntensity > 0.18 && state.rainDrops) {
        const windRad = MathUtils.degToRad(ws.windDeg);
        const dx = Math.sin(windRad) * (6 + ws.windForce * 0.45);
        const count = Math.floor(state.rainDrops.length * Math.min(1, ws.rainIntensity + 0.15));

        ctx.save();
        ctx.strokeStyle = `rgba(182, 224, 248, ${(0.12 + ws.rainIntensity * 0.26).toFixed(3)})`;
        ctx.lineWidth = 1.05;
        ctx.beginPath();
        for (let i = 0; i < count; i++) {
          const d = state.rainDrops[i];
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(d.x + dx, d.y + d.len);
        }
        ctx.stroke();
        ctx.restore();
      }

      // Lightning flash overlay
      if (ws.lightningAlpha > 0.01) {
        ctx.save();
        ctx.fillStyle = `rgba(215, 236, 255, ${ws.lightningAlpha.toFixed(3)})`;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }
    }

    _renderDeepWater(ctx, width, height) {
      const { COLORS } = CONFIG;
      const grad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.45,
        40,
        width * 0.5,
        height * 0.5,
        width * 0.72
      );
      grad.addColorStop(0, COLORS.bgBottom);
      grad.addColorStop(0.55, COLORS.bgMid);
      grad.addColorStop(1, COLORS.bgTop);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    }

    _renderChartGrid(ctx, width, height) {
      const { COLORS } = CONFIG;
      const step = 40;

      // Minor grid lines
      ctx.strokeStyle = COLORS.gridLine;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = step; x < width; x += step) {
        if (x % 160 === 0) continue;
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = step; y < height; y += step) {
        if (y % 120 === 0) continue;
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      // Major chart graticule lines
      ctx.strokeStyle = COLORS.gridMajor;
      ctx.beginPath();
      for (let x = 160; x < width; x += 160) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = 120; y < height; y += 120) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      // Safe-area chart frame border
      const inset = 10;
      ctx.strokeStyle = COLORS.chartBorder;
      ctx.lineWidth = 1;
      ctx.strokeRect(inset, inset, width - inset * 2, height - inset * 2);
    }

    _renderBathymetricContours(ctx) {
      const { COLORS } = CONFIG;
      for (const contour of CHART_DATA.bathymetry) {
        const strokeStyle =
          contour.level === "deep"
            ? COLORS.bathymetryDeep
            : COLORS.bathymetryMid;
        DrawHelpers.drawSmoothClosedPath(ctx, contour.points, {
          strokeStyle,
          lineWidth: 1.25,
          dash: contour.level === "deep" ? [8, 6] : null,
        });
      }
    }

    _renderShallowReefs(ctx) {
      const { COLORS } = CONFIG;
      for (const reefPoints of CHART_DATA.reefs) {
        DrawHelpers.drawSmoothClosedPath(ctx, reefPoints, {
          fillStyle: COLORS.reefFill,
          strokeStyle: COLORS.reefStroke,
          lineWidth: 1.25,
          dash: [4, 4],
        });
      }
    }

    _renderSailingRoute(ctx, route, elapsed, level, state) {
      if (!route || route.samples.length < 2) return;
      const { COLORS } = CONFIG;
      const { samples, leftBoundary, rightBoundary } = route;

      ctx.save();
      ctx.lineJoin = "round";
      ctx.lineCap = "round";

      // Slate-teal path surface formed from left & right normal-offset boundaries
      ctx.beginPath();
      ctx.moveTo(leftBoundary[0][0], leftBoundary[0][1]);
      for (let i = 1; i < leftBoundary.length; i++) {
        ctx.lineTo(leftBoundary[i][0], leftBoundary[i][1]);
      }
      for (let i = rightBoundary.length - 1; i >= 0; i--) {
        ctx.lineTo(rightBoundary[i][0], rightBoundary[i][1]);
      }
      ctx.closePath();
      ctx.fillStyle = COLORS.routeSurface;
      ctx.fill();

      // Continuous gold route boundary (left bank)
      ctx.save();
      ctx.shadowColor = "rgba(212, 168, 83, 0.35)";
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.moveTo(leftBoundary[0][0], leftBoundary[0][1]);
      for (let i = 1; i < leftBoundary.length; i++) {
        ctx.lineTo(leftBoundary[i][0], leftBoundary[i][1]);
      }
      ctx.lineWidth = 2;
      ctx.strokeStyle = COLORS.routeGold;
      ctx.stroke();
      ctx.restore();

      // Continuous cyan route boundary (right bank)
      ctx.save();
      ctx.shadowColor = "rgba(79, 209, 197, 0.35)";
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.moveTo(rightBoundary[0][0], rightBoundary[0][1]);
      for (let i = 1; i < rightBoundary.length; i++) {
        ctx.lineTo(rightBoundary[i][0], rightBoundary[i][1]);
      }
      ctx.lineWidth = 2;
      ctx.strokeStyle = COLORS.routeCyan;
      ctx.stroke();
      ctx.restore();

      // Dashed route centerline
      ctx.beginPath();
      ctx.moveTo(samples[0].x, samples[0].y);
      for (let i = 1; i < samples.length; i++) {
        ctx.lineTo(samples[i].x, samples[i].y);
      }
      ctx.setLineDash([6, 8]);
      ctx.lineWidth = 1.25;
      ctx.strokeStyle = COLORS.routeCenterline;
      ctx.stroke();
      ctx.setLineDash([]);

      this._renderForkedBranches(ctx, route, state);
      this._renderFrictionZonesOnRoute(ctx, route, level);
      this._renderRouteChevrons(ctx, route, elapsed);
      this._renderRouteEndpoints(ctx, route, elapsed);

      ctx.restore();
    }

    _renderForkedBranches(ctx, route, state) {
      if (!state || !state.fork) return;
      const { forkProgress, mergeProgress, branches } = state.fork;
      const steps = 28;
      const startDist = forkProgress * route.totalLength;
      const endDist = mergeProgress * route.totalLength;

      for (const [key, b] of Object.entries(branches)) {
        const isSelected = key === state.selectedBranch;
        ctx.save();
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          const d = startDist + (endDist - startDist) * t;
          const pt = route.sampleAtDistance(d);
          if (!pt) continue;
          const taper = Math.sin(t * Math.PI);
          const off = b.offset * Math.min(1, taper * 2.2);
          const x = pt.x + pt.nx * off;
          const y = pt.y + pt.ny * off;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = b.color;
        ctx.globalAlpha = isSelected ? 0.92 : 0.30;
        ctx.lineWidth = isSelected ? 3.2 : 1.6;
        if (!isSelected) ctx.setLineDash([5, 5]);
        ctx.stroke();
        ctx.restore();
      }
    }

    _renderTargetBeacons(ctx, state) {
      if (!state.targetBeacons || !state.targetBeacons.length) return;
      const pulse = 0.5 + 0.5 * Math.sin(state.elapsed * 4.2);

      for (const b of state.targetBeacons) {
        if (b.collected) continue;
        DrawHelpers.drawCircle(ctx, b.x, b.y, b.radius + pulse * 3, {
          strokeStyle: "rgba(56, 232, 176, 0.55)",
          lineWidth: 1.4,
        });
        DrawHelpers.drawPolygon(
          ctx,
          [
            [b.x, b.y - 5],
            [b.x + 5, b.y],
            [b.x, b.y + 5],
            [b.x - 5, b.y],
          ],
          { fillStyle: "#38e8b0", strokeStyle: CONFIG.COLORS.bgTop, lineWidth: 1 }
        );
        DrawHelpers.drawText(ctx, b.label, b.x, b.y - 11, {
          font: "700 8.5px ui-monospace, SFMono-Regular, Menlo, monospace",
          color: "#38e8b0",
          align: "center",
          baseline: "bottom",
        });
      }
    }

    _renderFrictionZonesOnRoute(ctx, route, level) {
      const zones = (level && level.frictionZones) || [];
      for (const zone of zones) {
        if (zone.mode !== "ZERO") continue;
        const startDist = zone.start * route.totalLength;
        const endDist = Math.min(1, zone.end) * route.totalLength;
        const steps = 18;
        const leftPts = [];
        const rightPts = [];

        for (let i = 0; i <= steps; i++) {
          const d = startDist + ((endDist - startDist) * i) / steps;
          const pt = route.sampleAtDistance(d);
          if (!pt) continue;
          leftPts.push([pt.x + pt.nx * route.halfWidth, pt.y + pt.ny * route.halfWidth]);
          rightPts.push([pt.x - pt.nx * route.halfWidth, pt.y - pt.ny * route.halfWidth]);
        }

        if (leftPts.length < 2) continue;
        ctx.beginPath();
        ctx.moveTo(leftPts[0][0], leftPts[0][1]);
        for (let i = 1; i < leftPts.length; i++) {
          ctx.lineTo(leftPts[i][0], leftPts[i][1]);
        }
        for (let i = rightPts.length - 1; i >= 0; i--) {
          ctx.lineTo(rightPts[i][0], rightPts[i][1]);
        }
        ctx.closePath();
        ctx.fillStyle = "rgba(79, 209, 197, 0.16)";
        ctx.fill();
      }
    }

    _renderRouteChevrons(ctx, route, elapsed) {
      const spacing = 48;
      const startDist = 28;
      const endDist = route.totalLength - 28;

      for (let dist = startDist, idx = 0; dist <= endDist; dist += spacing, idx++) {
        const pt = route.sampleAtDistance(dist);
        if (!pt) continue;

        // Animated forward shimmer along the route
        const wave = 0.5 + 0.5 * Math.sin(elapsed * 3.0 - idx * 0.75);
        const alpha = 0.35 + wave * 0.45;
        const angle = Math.atan2(pt.ty, pt.tx);

        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.moveTo(-4, -5.5);
        ctx.lineTo(4.5, 0);
        ctx.lineTo(-4, 5.5);
        ctx.lineWidth = 1.8;
        ctx.strokeStyle = `rgba(250, 229, 165, ${alpha.toFixed(3)})`;
        ctx.stroke();
        ctx.restore();
      }
    }

    _renderRouteEndpoints(ctx, route, elapsed) {
      const { COLORS } = CONFIG;
      const startPt = route.samples[0];
      const endPt = route.samples[route.samples.length - 1];
      const pulse = 0.5 + 0.5 * Math.sin(elapsed * 2.6);

      const drawMarker = (pt, label, accentColor, glowRgba, badgeOffsetX, badgeOffsetY) => {
        // Outer beacon pulse ring
        DrawHelpers.drawCircle(ctx, pt.x, pt.y, 11 + pulse * 4, {
          strokeStyle: glowRgba,
          lineWidth: 1.5,
        });

        // Inner medallion
        DrawHelpers.drawCircle(ctx, pt.x, pt.y, 7.5, {
          fillStyle: COLORS.bgTop,
          strokeStyle: accentColor,
          lineWidth: 2,
        });

        // Center diamond pip
        DrawHelpers.drawPolygon(
          ctx,
          [
            [pt.x, pt.y - 3.5],
            [pt.x + 3.5, pt.y],
            [pt.x, pt.y + 3.5],
            [pt.x - 3.5, pt.y],
          ],
          { fillStyle: accentColor }
        );

        // Pill badge kept safely inside 800x600 bounds
        const badgeW = 54;
        const badgeH = 18;
        const bx = MathUtils.clamp(pt.x + badgeOffsetX - badgeW * 0.5, 18, CONFIG.LOGICAL_WIDTH - badgeW - 18);
        const by = MathUtils.clamp(pt.y + badgeOffsetY - badgeH * 0.5, 18, CONFIG.LOGICAL_HEIGHT - badgeH - 30);

        DrawHelpers.drawRoundedRect(ctx, bx, by, badgeW, badgeH, 5, {
          fillStyle: "rgba(5, 14, 28, 0.90)",
          strokeStyle: accentColor,
          lineWidth: 1.25,
        });

        DrawHelpers.drawText(ctx, label, bx + badgeW * 0.5, by + badgeH * 0.5 + 0.5, {
          font: "700 9.5px ui-monospace, SFMono-Regular, Menlo, monospace",
          color: accentColor,
          align: "center",
          baseline: "middle",
        });
      };

      drawMarker(
        startPt,
        "START",
        COLORS.seafoam,
        `rgba(79, 209, 197, ${(0.28 + pulse * 0.25).toFixed(3)})`,
        -34,
        24
      );

      drawMarker(
        endPt,
        "FINISH",
        COLORS.goldLight,
        `rgba(250, 229, 165, ${(0.28 + pulse * 0.25).toFixed(3)})`,
        34,
        24
      );
    }

    _renderRouteLabels(ctx, route) {
      const { COLORS } = CONFIG;

      // Waterway passage labels
      for (const item of CHART_DATA.routeLabels) {
        ctx.save();
        ctx.translate(item.x, item.y);
        ctx.rotate(MathUtils.degToRad(item.angleDeg));
        DrawHelpers.drawText(ctx, item.text, 0, 0, {
          font: "600 9.5px 'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif",
          color: "rgba(212, 168, 83, 0.62)",
          align: "center",
          baseline: "middle",
        });
        ctx.restore();
      }

      // Polished map scale bar & route distance legend in lower-left safe area
      const scaleX = 24;
      const scaleY = 556;
      DrawHelpers.drawLine(ctx, scaleX, scaleY, scaleX + 64, scaleY, "rgba(160, 190, 224, 0.45)", 1.5);
      DrawHelpers.drawLine(ctx, scaleX, scaleY - 3, scaleX, scaleY + 3, "rgba(160, 190, 224, 0.55)", 1.5);
      DrawHelpers.drawLine(ctx, scaleX + 32, scaleY - 2, scaleX + 32, scaleY + 2, "rgba(160, 190, 224, 0.45)", 1);
      DrawHelpers.drawLine(ctx, scaleX + 64, scaleY - 3, scaleX + 64, scaleY + 3, "rgba(160, 190, 224, 0.55)", 1.5);

      const nmLength = (route.totalLength / 160).toFixed(1);
      DrawHelpers.drawText(ctx, `0        1        2 NM  •  ROUTE ${nmLength} NM`, scaleX, scaleY - 12, {
        font: "600 9px ui-monospace, SFMono-Regular, Menlo, monospace",
        color: COLORS.textMuted,
        align: "left",
        baseline: "top",
      });
    }

    _renderIslands(ctx) {
      const { COLORS } = CONFIG;
      for (const island of CHART_DATA.islands) {
        // Shallow water coastline halo
        DrawHelpers.drawSmoothClosedPath(ctx, island.coast, {
          strokeStyle: COLORS.coastHalo,
          lineWidth: 8,
        });

        // Natural coastline & terrain fill
        DrawHelpers.drawSmoothClosedPath(ctx, island.coast, {
          fillStyle: COLORS.islandFill,
          strokeStyle: COLORS.coastSand,
          lineWidth: 2.2,
        });

        // Inner elevation contour
        DrawHelpers.drawSmoothClosedPath(ctx, island.ridge, {
          fillStyle: COLORS.islandRidge,
          strokeStyle: "rgba(185, 158, 116, 0.24)",
          lineWidth: 1,
        });
      }
    }

    _renderRocks(ctx) {
      const { COLORS } = CONFIG;
      for (const rock of CHART_DATA.rocks) {
        if (rock.foam) {
          DrawHelpers.drawCircle(ctx, rock.x, rock.y, rock.r + 4, {
            strokeStyle: COLORS.rockFoam,
            lineWidth: 1.2,
          });
        }

        const r = rock.r;
        const craggyPoints = [
          [rock.x - r * 0.9, rock.y - r * 0.2],
          [rock.x - r * 0.3, rock.y - r * 0.85],
          [rock.x + r * 0.6, rock.y - r * 0.7],
          [rock.x + r * 0.95, rock.y + r * 0.1],
          [rock.x + r * 0.35, rock.y + r * 0.85],
          [rock.x - r * 0.6, rock.y + r * 0.7],
        ];
        DrawHelpers.drawPolygon(ctx, craggyPoints, {
          fillStyle: COLORS.rockDark,
          strokeStyle: COLORS.rockHighlight,
          lineWidth: 1.2,
        });
      }
    }

    _renderVortexZones(ctx, state) {
      if (!state.vortexZones || !state.vortexZones.length) return;
      for (const v of state.vortexZones) {
        ctx.save();
        ctx.translate(v.x, v.y);
        for (let ring = 0; ring < 3; ring++) {
          const r = v.radius * (0.45 + ring * 0.26);
          ctx.save();
          ctx.rotate(state.elapsed * (2.4 - ring * 0.5) + ring);
          DrawHelpers.drawArc(ctx, 0, 0, r, 0, Math.PI * 1.35, {
            strokeStyle: `rgba(79, 209, 197, ${(0.45 - ring * 0.1).toFixed(2)})`,
            lineWidth: 2 - ring * 0.4,
          });
          ctx.restore();
        }
        DrawHelpers.drawText(ctx, v.name, 0, -v.radius - 8, {
          font: "700 8.5px ui-monospace, SFMono-Regular, Menlo, monospace",
          color: "#4fd1c5",
          align: "center",
          baseline: "bottom",
        });
        ctx.restore();
      }
    }

    _renderGates(ctx, state) {
      if (!state.gates || !state.gates.length) return;
      const halfSpan = (state.route.halfWidth || 14) + 6;

      for (const g of state.gates) {
        const isShut = g.currentState === "SHUT";
        const isWarn = g.currentState === "CLOSING" || g.currentState === "NARROW";
        const gateColor = isShut ? "#ff5c5c" : isWarn ? "#f5b041" : "#38e8b0";

        const pLeftX = g.x + g.nx * halfSpan;
        const pLeftY = g.y + g.ny * halfSpan;
        const pRightX = g.x - g.nx * halfSpan;
        const pRightY = g.y - g.ny * halfSpan;

        // Animated gate arms based on openRatio
        const armSpan = (1 - g.openRatio) * halfSpan;
        if (armSpan > 0.5) {
          DrawHelpers.drawLine(
            ctx,
            pLeftX,
            pLeftY,
            pLeftX - g.nx * armSpan,
            pLeftY - g.ny * armSpan,
            gateColor,
            3.2
          );
          DrawHelpers.drawLine(
            ctx,
            pRightX,
            pRightY,
            pRightX + g.nx * armSpan,
            pRightY + g.ny * armSpan,
            gateColor,
            3.2
          );
        }

        // Gate piers
        DrawHelpers.drawCircle(ctx, pLeftX, pLeftY, 4, { fillStyle: gateColor });
        DrawHelpers.drawCircle(ctx, pRightX, pRightY, 4, { fillStyle: gateColor });

        DrawHelpers.drawText(ctx, `${g.name}: ${g.currentState}`, g.x, g.y - halfSpan - 6, {
          font: "700 8px ui-monospace, SFMono-Regular, Menlo, monospace",
          color: gateColor,
          align: "center",
          baseline: "bottom",
        });
      }
    }

    _renderDriftingObjects(ctx, state) {
      if (!state.driftingObjects || !state.driftingObjects.length) return;
      for (const d of state.driftingObjects) {
        if (d.kind === "buoy") {
          DrawHelpers.drawCircle(ctx, d.x, d.y, d.radius, {
            fillStyle: "#e85a5a",
            strokeStyle: "#fae5a5",
            lineWidth: 1.2,
          });
        } else {
          DrawHelpers.drawRoundedRect(ctx, d.x - d.radius, d.y - 3, d.radius * 2, 6, 2, {
            fillStyle: "#8f5438",
            strokeStyle: "#d4a853",
            lineWidth: 1,
          });
        }
      }
    }

    _renderRouteHazards(ctx, state) {
      if (!state.hazards) return;
      const { COLORS } = CONFIG;
      const vx = state.vessel.position.x;
      const vy = state.vessel.position.y;

      for (const h of state.hazards) {
        const dist = Math.hypot(vx - h.x, vy - h.y);
        const near = dist < 68;
        const pulse = 0.5 + 0.5 * Math.sin(state.elapsed * (near ? 8 : 3.2));

        // Pulsing proximity / hazard ring
        DrawHelpers.drawCircle(
          ctx,
          h.x,
          h.y,
          h.radius + (near ? 4 + pulse * 4 : 2.5),
          {
            strokeStyle: near
              ? `rgba(255, 92, 92, ${(0.38 + pulse * 0.42).toFixed(3)})`
              : "rgba(245, 176, 65, 0.28)",
            lineWidth: near ? 1.6 : 1,
          }
        );

        // Craggy submerged rock / shoal hazard
        const r = h.radius;
        DrawHelpers.drawPolygon(
          ctx,
          [
            [h.x - r * 0.8, h.y - r * 0.15],
            [h.x - r * 0.2, h.y - r * 0.85],
            [h.x + r * 0.65, h.y - r * 0.6],
            [h.x + r * 0.85, h.y + r * 0.2],
            [h.x + r * 0.2, h.y + r * 0.8],
            [h.x - r * 0.6, h.y + r * 0.55],
          ],
          {
            fillStyle: "#283546",
            strokeStyle: near ? "#ff5c5c" : COLORS.rockHighlight,
            lineWidth: 1.2,
          }
        );
      }
    }

    _renderCollisionMarkers(ctx, state) {
      if (!state.collisionMarkers || !state.collisionMarkers.length) return;

      for (const m of state.collisionMarkers) {
        const t = m.life / m.maxLife;
        const alpha = 1 - t;
        const r1 = 8 + t * 26;
        const r2 = 4 + t * 15;

        DrawHelpers.drawCircle(ctx, m.x, m.y, r1, {
          strokeStyle: `rgba(255, 92, 92, ${(alpha * 0.85).toFixed(3)})`,
          lineWidth: 2.2,
        });
        DrawHelpers.drawCircle(ctx, m.x, m.y, r2, {
          strokeStyle: `rgba(245, 176, 65, ${(alpha * 0.90).toFixed(3)})`,
          lineWidth: 1.5,
        });

        // Impact cross marker
        const s = 5 * (1 - t * 0.4);
        const crossColor = `rgba(255, 120, 120, ${alpha.toFixed(3)})`;
        DrawHelpers.drawLine(ctx, m.x - s, m.y - s, m.x + s, m.y + s, crossColor, 1.8);
        DrawHelpers.drawLine(ctx, m.x + s, m.y - s, m.x - s, m.y + s, crossColor, 1.8);
      }
    }

    _renderWarningEffects(ctx, state, width, height) {
      const isCollision = state.collisionFlashTimer > 0;
      const isTipping = state.vesselStatus === "TIPPING";
      const isCapsized = state.vesselStatus === "CAPSIZED";
      const isRecovering = state.vesselStatus === "RECOVERING";

      if (isCollision || isTipping || isCapsized) {
        const pulse = 0.5 + 0.5 * Math.sin(state.elapsed * 9);
        const edgeAlpha = isCapsized
          ? 0.28 + pulse * 0.14
          : isCollision
            ? Math.min(0.32, state.collisionFlashTimer * 0.26)
            : 0.14 + pulse * 0.12;

        ctx.save();
        ctx.strokeStyle = `rgba(255, 72, 72, ${edgeAlpha.toFixed(3)})`;
        ctx.lineWidth = 10;
        ctx.strokeRect(5, 5, width - 10, height - 10);
        ctx.restore();
      }

      // Status alert banner positioned cleanly below the title (y = 82)
      let bannerText = null;
      let bannerColor = "#ff5c5c";

      if (isCapsized) {
        bannerText = "STABILITY FAILURE  —  PRESS [C] TO RECOVER OR [R] TO RESET";
        bannerColor = "#ff5c5c";
      } else if (state.reversalState && state.reversalState.warning) {
        bannerText = `WARNING: ROUTE REVERSAL IN ${state.reversalState.warningTimer.toFixed(1)}s!`;
        bannerColor = "#f5b041";
      } else if (state.reversalState && state.reversalState.active) {
        bannerText = `CROWN REVERSAL!  (${state.reversalState.timer.toFixed(1)}s)`;
        bannerColor = "#ff8c42";
      } else if (state.inVortexName) {
        bannerText = `${state.inVortexName}  —  TORQUE REDUCED (${Math.round(state.torqueMult * 100)}%)`;
        bannerColor = "#4fd1c5";
      } else if (isRecovering) {
        const pct = Math.round(state.recoveryProgress * 100);
        bannerText = `RIGHTING VESSEL  —  RECOVERING ${pct}%`;
        bannerColor = "#4fd1c5";
      } else if (isCollision) {
        bannerText = "HULL COLLISION  —  STABILITY IMPACTED";
        bannerColor = "#ff7878";
      } else if (isTipping) {
        bannerText = "TIPPING WARNING  —  STABILIZE INCLINATION!";
        bannerColor = "#f5b041";
      }

      if (bannerText) {
        const bw = Math.min(430, bannerText.length * 7.2 + 28);
        const bh = 22;
        const bx = width * 0.5 - bw * 0.5;
        const by = 82;

        DrawHelpers.drawRoundedRect(ctx, bx, by, bw, bh, 5, {
          fillStyle: "rgba(8, 14, 28, 0.90)",
          strokeStyle: bannerColor,
          lineWidth: 1.3,
        });
        DrawHelpers.drawText(ctx, bannerText, width * 0.5, by + bh * 0.5 + 0.5, {
          font: "700 10px ui-monospace, SFMono-Regular, Menlo, monospace",
          color: bannerColor,
          align: "center",
          baseline: "middle",
        });
      }
    }

    _renderVesselOnRoute(ctx, state) {
      const vessel = state.vessel;
      if (!vessel || !vessel.position) return;
      const { COLORS } = CONFIG;
      const speedRatio = Math.abs(vessel.speed) / vessel.cruiseSpeed;

      ctx.save();
      ctx.translate(vessel.position.x, vessel.position.y);
      ctx.rotate(MathUtils.degToRad(vessel.headingDeg));

      // Speed-proportional V-shaped wake behind stern (cyan in ZERO friction, amber-tinted in HIGH)
      if (speedRatio > 0.05) {
        const wakeLen = 10 + speedRatio * 12;
        const isZero = state.activeFriction && state.activeFriction.mode === "ZERO";
        ctx.strokeStyle = isZero
          ? `rgba(79, 209, 197, ${(0.48 * speedRatio).toFixed(3)})`
          : `rgba(245, 176, 65, ${(0.34 * speedRatio).toFixed(3)})`;
        ctx.lineWidth = isZero ? 1.6 : 1.3;
        ctx.beginPath();
        ctx.moveTo(-2.5, 9);
        ctx.lineTo(-4 - speedRatio * 4.5, wakeLen);
        ctx.moveTo(2.5, 9);
        ctx.lineTo(4 + speedRatio * 4.5, wakeLen);
        ctx.stroke();
      }

      // Cargo vessel hull silhouette
      DrawHelpers.drawPolygon(
        ctx,
        [
          [0, -13],
          [5.5, -5],
          [5.5, 9],
          [3.5, 11],
          [-3.5, 11],
          [-5.5, 9],
          [-5.5, -5],
        ],
        {
          fillStyle: "#1b2e47",
          strokeStyle: COLORS.goldLight,
          lineWidth: 1.3,
        }
      );

      // Cargo hold hatches (shift laterally with W/S cargo offset)
      const cargoShiftX = state.cargoOffset * 1.8;
      DrawHelpers.drawRoundedRect(ctx, -3 + cargoShiftX, -5.5, 6, 4.5, 1, {
        fillStyle: "#8f5438",
        strokeStyle: COLORS.goldMid,
        lineWidth: 0.7,
      });
      DrawHelpers.drawRoundedRect(ctx, -3 + cargoShiftX, 0.5, 6, 4.5, 1, {
        fillStyle: "#9e6344",
        strokeStyle: COLORS.goldMid,
        lineWidth: 0.7,
      });

      // Aft bridge superstructure
      DrawHelpers.drawRoundedRect(ctx, -3.5, 6, 7, 3.2, 0.8, {
        fillStyle: COLORS.textPrimary,
      });

      // Status bow light
      DrawHelpers.drawCircle(ctx, 0, -9, 1.5, {
        fillStyle: state.inclineStatus.color,
      });

      ctx.restore();
    }

    _renderBuoys(ctx, elapsed) {
      const { COLORS } = CONFIG;
      for (const buoy of CHART_DATA.buoys) {
        const bobY = Math.sin(elapsed * 2.1 + buoy.phase) * 1.6;
        const pulse = 0.5 + 0.5 * Math.sin(elapsed * 3.4 + buoy.phase);
        const color =
          buoy.kind === "port" ? COLORS.buoyRed : COLORS.buoyGreen;
        const bx = buoy.x;
        const by = buoy.y + bobY;

        // Waterline ring
        DrawHelpers.drawCircle(ctx, bx, by + 2, 10, {
          strokeStyle: "rgba(196, 226, 245, 0.22)",
          lineWidth: 1,
        });

        // Beacon glow
        DrawHelpers.drawCircle(ctx, bx, by - 5, 6 + pulse * 4, {
          fillStyle:
            buoy.kind === "port"
              ? `rgba(232, 90, 90, ${(0.12 + pulse * 0.18).toFixed(2)})`
              : `rgba(56, 232, 176, ${(0.12 + pulse * 0.18).toFixed(2)})`,
        });

        // Buoy body
        DrawHelpers.drawPolygon(
          ctx,
          [
            [bx, by - 9],
            [bx + 5, by + 3],
            [bx - 5, by + 3],
          ],
          {
            fillStyle: color,
            strokeStyle: COLORS.bgTop,
            lineWidth: 1,
          }
        );

        // Beacon light
        DrawHelpers.drawCircle(ctx, bx, by - 8, 2.2, {
          fillStyle: "#ffffff",
        });

        // Chart buoy label
        DrawHelpers.drawText(ctx, buoy.label, bx, by + 13, {
          font: "600 9px ui-monospace, SFMono-Regular, Menlo, monospace",
          color: COLORS.textMuted,
          align: "center",
          baseline: "top",
        });
      }
    }

    _renderWaveSwells(ctx, width, elapsed) {
      // Multi-layered ocean swell ribbons
      for (let row = 0; row < 5; row++) {
        const baseY = 78 + row * 116;
        const speed = 0.65 + row * 0.14;
        const amp = 6 + (row % 2) * 3;
        ctx.strokeStyle =
          row % 2 === 0
            ? "rgba(79, 209, 197, 0.075)"
            : "rgba(126, 174, 232, 0.055)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (let x = 0; x <= width; x += 18) {
          const y =
            baseY +
            Math.sin(x * 0.015 + elapsed * speed + row * 1.3) * amp +
            Math.cos(x * 0.008 - elapsed * 0.4 + row) * 2.5;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Drifting seafoam wave crests across open water
      ctx.lineCap = "round";
      for (let i = 0; i < 8; i++) {
        const crestX = ((i * 113 + elapsed * (14 + (i % 3) * 4)) % (width + 80)) - 40;
        const crestY = 105 + ((i * 71) % 410) + Math.sin(elapsed * 1.2 + i) * 3;
        const fade = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(elapsed * 1.6 + i * 1.7));
        ctx.strokeStyle = `rgba(182, 228, 245, ${(0.11 * fade).toFixed(3)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(crestX - 14, crestY + 1.5);
        ctx.quadraticCurveTo(crestX, crestY - 3, crestX + 14, crestY + 1.5);
        ctx.stroke();
      }
    }

    _renderFloatingMotes(ctx, state) {
      for (const m of state.motes) {
        const twinkle =
          0.55 + 0.45 * Math.sin(state.elapsed * 2.2 + m.phase);
        const alpha = m.alpha * twinkle;
        const glowColor = m.warm
          ? `rgba(247, 226, 166, ${(alpha * 0.32).toFixed(3)})`
          : `rgba(79, 209, 197, ${(alpha * 0.30).toFixed(3)})`;
        const coreColor = m.warm
          ? `rgba(250, 232, 180, ${alpha.toFixed(3)})`
          : `rgba(165, 243, 235, ${alpha.toFixed(3)})`;

        DrawHelpers.drawCircle(ctx, m.x, m.y, m.radius * 2.6, {
          fillStyle: glowColor,
        });
        DrawHelpers.drawCircle(ctx, m.x, m.y, m.radius, {
          fillStyle: coreColor,
        });
      }
    }

    _renderAtmosphericVignette(ctx, width, height) {
      const grad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.48,
        height * 0.32,
        width * 0.5,
        height * 0.5,
        width * 0.68
      );
      grad.addColorStop(0, "rgba(4, 10, 20, 0)");
      grad.addColorStop(1, "rgba(3, 8, 16, 0.48)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    }

    _renderAzimuthCompass(ctx, state) {
      const { cx, cy } = CONFIG.COMPASS;

      ctx.save();
      ctx.translate(cx, cy);

      this._renderCompassBezel(ctx);
      this._renderCompassTicks(ctx);
      this._renderCompassRose16Point(ctx);
      this._renderCompassCardinals(ctx);
      this._renderTargetBearingBug(ctx, state.targetBearingDeg);
      this._renderAzimuthNeedle(ctx, state.headingDeg);

      ctx.restore();
    }

    _renderCompassRose16Point(ctx) {
      const { innerRadius } = CONFIG.COMPASS;
      const { COLORS } = CONFIG;

      // Subtle inner filigree rings
      DrawHelpers.drawCircle(ctx, 0, 0, innerRadius - 30, {
        strokeStyle: "rgba(212, 168, 83, 0.16)",
        lineWidth: 1,
      });
      DrawHelpers.drawCircle(ctx, 0, 0, 46, {
        strokeStyle: "rgba(79, 209, 197, 0.16)",
        lineWidth: 1,
      });

      const drawRosePoint = (angleDeg, length, halfWidth, lightColor, darkColor) => {
        ctx.save();
        ctx.rotate(MathUtils.degToRad(angleDeg));
        // Left facet
        DrawHelpers.drawPolygon(
          ctx,
          [
            [0, -length],
            [0, 0],
            [-halfWidth, -length * 0.24],
          ],
          { fillStyle: lightColor }
        );
        // Right facet
        DrawHelpers.drawPolygon(
          ctx,
          [
            [0, -length],
            [halfWidth, -length * 0.24],
            [0, 0],
          ],
          { fillStyle: darkColor }
        );
        ctx.restore();
      };

      // 8 Secondary (half-wind) points: NNE, ENE, ESE, SSE, SSW, WSW, WNW, NNW
      for (let i = 0; i < 8; i++) {
        const deg = 22.5 + i * 45;
        drawRosePoint(
          deg,
          innerRadius - 46,
          5.5,
          "rgba(148, 178, 212, 0.26)",
          "rgba(72, 102, 138, 0.24)"
        );
      }

      // 4 Intercardinal points: NE, SE, SW, NW
      for (let i = 0; i < 4; i++) {
        const deg = 45 + i * 90;
        drawRosePoint(
          deg,
          innerRadius - 32,
          8.5,
          "rgba(212, 168, 83, 0.36)",
          "rgba(130, 96, 36, 0.32)"
        );
      }

      // 4 Cardinal points: N, E, S, W
      for (let i = 0; i < 4; i++) {
        const deg = i * 90;
        const isNorth = deg === 0;
        drawRosePoint(
          deg,
          innerRadius - 20,
          11,
          isNorth ? "rgba(250, 229, 165, 0.55)" : COLORS.goldMid,
          isNorth ? "rgba(196, 146, 56, 0.50)" : "rgba(122, 88, 30, 0.45)"
        );
      }
    }

    _renderCompassBezel(ctx) {
      const { outerRadius, innerRadius } = CONFIG.COMPASS;
      const { COLORS } = CONFIG;

      DrawHelpers.drawCircle(ctx, 0, 0, outerRadius, {
        fillStyle: COLORS.compassFill,
        strokeStyle: COLORS.compassRing,
        lineWidth: 2.5,
      });

      DrawHelpers.drawCircle(ctx, 0, 0, innerRadius, {
        strokeStyle: "rgba(212, 168, 83, 0.35)",
        lineWidth: 1,
      });
    }

    _renderCompassTicks(ctx) {
      const { outerRadius } = CONFIG.COMPASS;
      const { COLORS } = CONFIG;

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

        DrawHelpers.drawRadialTick(
          ctx,
          rInner,
          rOuter,
          rad,
          isMajor ? COLORS.tickMajor : COLORS.tickMinor,
          isMajor ? 2 : 1
        );
      }
    }

    _renderCompassCardinals(ctx) {
      const { innerRadius } = CONFIG.COMPASS;
      const { COLORS } = CONFIG;
      const points16 = [
        { label: "N", deg: 0, tier: 1, color: COLORS.needleNorth },
        { label: "NNE", deg: 22.5, tier: 3, color: "rgba(127, 151, 184, 0.65)" },
        { label: "NE", deg: 45, tier: 2, color: COLORS.brass },
        { label: "ENE", deg: 67.5, tier: 3, color: "rgba(127, 151, 184, 0.65)" },
        { label: "E", deg: 90, tier: 1, color: COLORS.cardinal },
        { label: "ESE", deg: 112.5, tier: 3, color: "rgba(127, 151, 184, 0.65)" },
        { label: "SE", deg: 135, tier: 2, color: COLORS.brass },
        { label: "SSE", deg: 157.5, tier: 3, color: "rgba(127, 151, 184, 0.65)" },
        { label: "S", deg: 180, tier: 1, color: COLORS.cardinal },
        { label: "SSW", deg: 202.5, tier: 3, color: "rgba(127, 151, 184, 0.65)" },
        { label: "SW", deg: 225, tier: 2, color: COLORS.brass },
        { label: "WSW", deg: 247.5, tier: 3, color: "rgba(127, 151, 184, 0.65)" },
        { label: "W", deg: 270, tier: 1, color: COLORS.cardinal },
        { label: "WNW", deg: 292.5, tier: 3, color: "rgba(127, 151, 184, 0.65)" },
        { label: "NW", deg: 315, tier: 2, color: COLORS.brass },
        { label: "NNW", deg: 337.5, tier: 3, color: "rgba(127, 151, 184, 0.65)" },
      ];

      const rLabel = innerRadius - 14;
      for (const p of points16) {
        const rad = MathUtils.degToRad(p.deg - 90);
        const font =
          p.tier === 1
            ? "700 14px 'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif"
            : p.tier === 2
              ? "600 10px system-ui"
              : "500 8.5px system-ui";

        DrawHelpers.drawText(
          ctx,
          p.label,
          Math.cos(rad) * rLabel,
          Math.sin(rad) * rLabel,
          {
            font,
            color: p.color,
            align: "center",
            baseline: "middle",
          }
        );
      }
    }

    _renderTargetBearingBug(ctx, targetBearingDeg) {
      const { outerRadius } = CONFIG.COMPASS;
      const targetRad = MathUtils.degToRad(targetBearingDeg - 90);
      const bx = Math.cos(targetRad) * (outerRadius + 4);
      const by = Math.sin(targetRad) * (outerRadius + 4);

      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(targetRad + Math.PI / 2);
      DrawHelpers.drawPolygon(
        ctx,
        [
          [0, 6],
          [-6, -5],
          [6, -5],
        ],
        { fillStyle: CONFIG.COLORS.target }
      );
      ctx.restore();
    }

    _renderAzimuthNeedle(ctx, headingDeg) {
      const { innerRadius } = CONFIG.COMPASS;
      const { COLORS } = CONFIG;

      ctx.save();
      ctx.rotate(MathUtils.degToRad(headingDeg));

      // North-pointing tip
      DrawHelpers.drawPolygon(
        ctx,
        [
          [0, -innerRadius + 24],
          [9, 0],
          [-9, 0],
        ],
        { fillStyle: COLORS.needleNorth }
      );

      // South-pointing tail
      DrawHelpers.drawPolygon(
        ctx,
        [
          [0, innerRadius - 30],
          [7, 0],
          [-7, 0],
        ],
        { fillStyle: COLORS.needleSouth }
      );

      // Center pivot cap
      DrawHelpers.drawCircle(ctx, 0, 0, 10, { fillStyle: COLORS.brass });
      DrawHelpers.drawCircle(ctx, 0, 0, 4, { fillStyle: COLORS.bgTop });

      ctx.restore();
    }

    _renderInclinometer(ctx, state) {
      const { cx, cy } = CONFIG.INCLINOMETER;

      ctx.save();
      ctx.translate(cx, cy);

      this._renderInclinometerBezel(ctx);
      this._renderInclinometerScale(ctx, state.angleLimits);
      this._renderPlumbBob(ctx, state.balance);
      this._renderInclinometerNeedle(ctx, state.heelDeg, state.inclineStatus);
      this._renderInclinometerStatus(ctx, state.inclineStatus, state.elapsed);

      ctx.restore();
    }

    _renderInclinometerBezel(ctx) {
      const { radius, maxAngleDeg } = CONFIG.INCLINOMETER;
      const { COLORS } = CONFIG;
      const outerR = radius + 12;
      const sweepDeg = maxAngleDeg + 14;
      const startAngle = MathUtils.degToRad(90 - sweepDeg);
      const endAngle = MathUtils.degToRad(90 + sweepDeg);

      // Soft drop shadow over the nautical chart
      ctx.save();
      ctx.shadowColor = "rgba(0, 0, 0, 0.72)";
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 4;

      // Sector housing background
      ctx.beginPath();
      ctx.arc(0, 0, outerR, startAngle, endAngle);
      ctx.arc(0, 0, 18, endAngle, startAngle, true);
      ctx.closePath();
      ctx.fillStyle = "rgba(6, 15, 30, 0.94)";
      ctx.fill();
      ctx.restore();

      // Metallic gold outer bezel ring
      const goldGrad = ctx.createLinearGradient(-outerR, 0, outerR, outerR);
      goldGrad.addColorStop(0, COLORS.goldDark);
      goldGrad.addColorStop(0.35, COLORS.goldLight);
      goldGrad.addColorStop(0.65, COLORS.goldMid);
      goldGrad.addColorStop(1, COLORS.goldDark);

      ctx.beginPath();
      ctx.arc(0, 0, outerR, startAngle, endAngle);
      ctx.arc(0, 0, 18, endAngle, startAngle, true);
      ctx.closePath();
      ctx.lineWidth = 3;
      ctx.strokeStyle = goldGrad;
      ctx.stroke();

      // Inner recessed gold hairline
      DrawHelpers.drawArc(ctx, 0, 0, radius + 5, startAngle, endAngle, {
        strokeStyle: "rgba(212, 168, 83, 0.40)",
        lineWidth: 1,
      });

      // Brass corner rivets on the bezel
      for (const ang of [startAngle, endAngle]) {
        const rx = Math.cos(ang) * (outerR - 6);
        const ry = Math.sin(ang) * (outerR - 6);
        DrawHelpers.drawCircle(ctx, rx, ry, 2.2, { fillStyle: COLORS.goldLight });
      }
    }

    _renderInclinometerScale(ctx, angleLimits) {
      const { radius, maxAngleDeg } = CONFIG.INCLINOMETER;
      const cautionThresholdDeg = angleLimits ? angleLimits.cautionDeg : CONFIG.INCLINOMETER.cautionThresholdDeg;
      const criticalThresholdDeg = angleLimits ? angleLimits.criticalDeg : CONFIG.INCLINOMETER.criticalThresholdDeg;
      const { COLORS } = CONFIG;
      const startAngle = MathUtils.degToRad(90 - maxAngleDeg);
      const endAngle = MathUtils.degToRad(90 + maxAngleDeg);

      // Color-coded status zone arcs: STABLE (<18°), CAUTION (18°-36°), CRITICAL (>=36°)
      DrawHelpers.drawArc(
        ctx,
        0,
        0,
        radius - 2,
        MathUtils.degToRad(90 - cautionThresholdDeg),
        MathUtils.degToRad(90 + cautionThresholdDeg),
        { strokeStyle: "rgba(56, 232, 176, 0.36)", lineWidth: 2.5 }
      );
      for (const sign of [-1, 1]) {
        const a1 = MathUtils.degToRad(90 + sign * cautionThresholdDeg);
        const a2 = MathUtils.degToRad(90 + sign * criticalThresholdDeg);
        DrawHelpers.drawArc(
          ctx,
          0,
          0,
          radius - 2,
          Math.min(a1, a2),
          Math.max(a1, a2),
          { strokeStyle: "rgba(245, 176, 65, 0.42)", lineWidth: 2.5 }
        );

        const c1 = MathUtils.degToRad(90 + sign * criticalThresholdDeg);
        const c2 = MathUtils.degToRad(90 + sign * maxAngleDeg);
        DrawHelpers.drawArc(
          ctx,
          0,
          0,
          radius - 2,
          Math.min(c1, c2),
          Math.max(c1, c2),
          { strokeStyle: "rgba(255, 92, 92, 0.50)", lineWidth: 2.5 }
        );
      }

      // Main scale arc (-60° to +60°)
      DrawHelpers.drawArc(ctx, 0, 0, radius, startAngle, endAngle, {
        strokeStyle: "rgba(160, 190, 224, 0.35)",
        lineWidth: 1.2,
      });

      // Scale ticks (-60° to +60° every 5°)
      for (let deg = -maxAngleDeg; deg <= maxAngleDeg; deg += 5) {
        const rad = MathUtils.degToRad(90 - deg);
        const absDeg = Math.abs(deg);
        const isMajor = deg % 15 === 0;
        const isLabelled = deg % 30 === 0;
        const r1 = radius - (isMajor ? 12 : 7);

        let tickColor = isMajor ? COLORS.tickMajor : COLORS.tickMinor;
        if (deg === 0) {
          tickColor = "#38e8b0";
        } else if (absDeg >= criticalThresholdDeg) {
          tickColor = "#ff5c5c";
        } else if (absDeg >= cautionThresholdDeg && isMajor) {
          tickColor = "#f5b041";
        }

        DrawHelpers.drawRadialTick(
          ctx,
          r1,
          radius,
          rad,
          tickColor,
          isMajor ? 1.8 : 1
        );

        if (isLabelled) {
          const rLabel = radius - 22;
          const labelText = deg === 0 ? "0°" : `${deg > 0 ? "+" : ""}${deg}`;
          DrawHelpers.drawText(
            ctx,
            labelText,
            Math.cos(rad) * rLabel,
            Math.sin(rad) * rLabel,
            {
              font: "600 9px ui-monospace, SFMono-Regular, Menlo, monospace",
              color: deg === 0 ? COLORS.seafoam : COLORS.textPrimary,
              align: "center",
              baseline: "middle",
            }
          );
        }
      }

      // Clear PORT and STBD labels flanking the scale
      DrawHelpers.drawText(ctx, "PORT", -radius + 14, 18, {
        font: "700 10.5px system-ui",
        color: "#e87878",
        align: "right",
        baseline: "middle",
      });
      DrawHelpers.drawText(ctx, "STBD", radius - 14, 18, {
        font: "700 10.5px system-ui",
        color: COLORS.seafoam,
        align: "left",
        baseline: "middle",
      });
    }

    _renderPlumbBob(ctx, balance) {
      if (!balance) return;
      const { radius } = CONFIG.INCLINOMETER;
      const { COLORS } = CONFIG;
      const lineLen = radius - 28;
      const bx = balance.bobX * lineLen;
      const by = balance.bobY * lineLen;

      // Plumb line from center pivot to suspended bob
      DrawHelpers.drawLine(
        ctx,
        0,
        0,
        bx,
        by,
        "rgba(230, 240, 250, 0.50)",
        1.1
      );

      // Conical brass plumb bob weight
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(-Math.atan2(balance.bobX, balance.bobY));
      DrawHelpers.drawPolygon(
        ctx,
        [
          [-3.5, -2],
          [3.5, -2],
          [0, 6],
        ],
        {
          fillStyle: COLORS.goldMid,
          strokeStyle: COLORS.goldLight,
          lineWidth: 0.9,
        }
      );
      ctx.restore();
    }

    _renderInclinometerNeedle(ctx, heelDeg, status) {
      const { radius } = CONFIG.INCLINOMETER;
      const { COLORS } = CONFIG;

      ctx.save();
      ctx.rotate(MathUtils.degToRad(-heelDeg));

      // Counterweight tail above pivot
      DrawHelpers.drawPolygon(
        ctx,
        [
          [-2.5, 0],
          [2.5, 0],
          [1.5, -13],
          [-1.5, -13],
        ],
        { fillStyle: COLORS.goldDark }
      );

      // Tapered central needle pointer
      DrawHelpers.drawPolygon(
        ctx,
        [
          [-3.2, 0],
          [3.2, 0],
          [0, radius - 10],
        ],
        { fillStyle: COLORS.goldLight, strokeStyle: COLORS.goldDark, lineWidth: 0.8 }
      );

      // Status-colored indicator tip
      DrawHelpers.drawCircle(ctx, 0, radius - 15, 3.2, {
        fillStyle: status.color,
      });

      ctx.restore();

      // Layered gold pivot cap with status ring
      DrawHelpers.drawCircle(ctx, 0, 0, 9.5, {
        fillStyle: status.glow,
      });
      DrawHelpers.drawCircle(ctx, 0, 0, 7.5, {
        fillStyle: COLORS.goldMid,
        strokeStyle: status.color,
        lineWidth: 1.4,
      });
      DrawHelpers.drawCircle(ctx, 0, 0, 3, { fillStyle: COLORS.bgTop });
    }

    _renderInclinometerStatus(ctx, status, elapsed) {
      const pulse =
        status.level === 2 ? 0.55 + 0.45 * Math.sin(elapsed * 7.5) : 1.0;

      ctx.save();
      ctx.globalAlpha = pulse;

      // Compact status badge centered inside the lower dial
      const badgeW = 68;
      const badgeH = 16;
      const bx = -badgeW * 0.5;
      const by = 24;

      DrawHelpers.drawRoundedRect(ctx, bx, by, badgeW, badgeH, 4, {
        fillStyle: "rgba(5, 13, 26, 0.88)",
        strokeStyle: status.color,
        lineWidth: 1.1,
      });

      // Status LED dot
      DrawHelpers.drawCircle(ctx, bx + 9, by + badgeH * 0.5, 2.5, {
        fillStyle: status.color,
      });

      // Status label
      DrawHelpers.drawText(ctx, status.label, bx + 16, by + badgeH * 0.5 + 0.5, {
        font: "700 8.5px ui-monospace, SFMono-Regular, Menlo, monospace",
        color: status.color,
        align: "left",
        baseline: "middle",
      });

      ctx.restore();
    }

    _renderHUD(ctx, state) {
      const { LOGICAL_WIDTH: w, LOGICAL_HEIGHT: h, COLORS } = CONFIG;
      const monoFont = "600 12px ui-monospace, SFMono-Regular, Menlo, monospace";

      this._renderNauticalTitle(ctx, w);

      // Top-left Score, Combo, Time, Progress, Lane & Friction
      const displayScore = Math.round(state.score);
      const targetScore = state.level.targets.targetScore;
      DrawHelpers.drawText(
        ctx,
        `SCORE ${String(displayScore).padStart(5, " ")} / ${targetScore}`,
        24,
        20,
        { font: "700 12px ui-monospace, SFMono-Regular, Menlo, monospace", color: COLORS.goldLight }
      );

      // Combo badge (x1 to x5)
      const comboColor = state.combo >= 4 ? COLORS.goldLight : state.combo >= 2 ? COLORS.seafoam : COLORS.textMuted;
      DrawHelpers.drawRoundedRect(ctx, 166, 18, 34, 16, 4, {
        fillStyle: "rgba(5, 13, 26, 0.88)",
        strokeStyle: comboColor,
        lineWidth: 1,
      });
      DrawHelpers.drawText(ctx, `x${state.combo}`, 183, 26.5, {
        font: "700 9.5px ui-monospace, SFMono-Regular, Menlo, monospace",
        color: comboColor,
        align: "center",
        baseline: "middle",
      });

      const timeColor = state.timeRemaining <= 12 ? "#ff7878" : COLORS.textPrimary;
      DrawHelpers.drawText(
        ctx,
        `TIME  ${MathUtils.formatTime(state.runTimer)}  (${Math.ceil(state.timeRemaining)}s)`,
        24,
        38,
        { font: monoFont, color: timeColor }
      );

      const pct = Math.round(state.vessel.progress * 100);
      const absSpd = Math.round(Math.abs(state.vessel.speed));
      const stateTag = state.vessel.atFinish
        ? "ARRIVED"
        : state.vessel.enginePaused
          ? "HOLD"
          : state.vessel.speed < -0.5
            ? `REV ${absSpd}kt`
            : `${absSpd}kt`;
      DrawHelpers.drawText(
        ctx,
        `PROG  ${String(pct).padStart(3, " ")}% ${stateTag}`,
        24,
        56,
        { font: monoFont, color: COLORS.target }
      );

      const fric = state.activeFriction;
      const fricSource = fric.isAuto ? "AUTO" : "MAN";
      const branchInfo = state.fork
        ? `${state.selectedBranch}:${state.branchLocked ? "LOCK" : "OPEN"}`
        : `LANE ${state.vessel.getLaneLabel()}`;
      const targetCount = state.targetBeacons ? state.targetBeacons.length : 0;
      const tgtText = targetCount > 0 ? ` • TGT ${state.targetsCollected}/${targetCount}` : "";
      DrawHelpers.drawText(
        ctx,
        `${branchInfo}${tgtText} • MIST ${state.mistakes}`,
        24,
        74,
        {
          font: "600 10px ui-monospace, SFMono-Regular, Menlo, monospace",
          color: state.mistakes > 0 ? "#ff8888" : COLORS.textMuted,
        }
      );

      // Clear friction mode & deceleration indicator badge
      DrawHelpers.drawRoundedRect(ctx, 24, 92, 132, 17, 4, {
        fillStyle: "rgba(5, 13, 26, 0.85)",
        strokeStyle: fric.color,
        lineWidth: 1,
      });
      DrawHelpers.drawCircle(ctx, 34, 100.5, 2.5, { fillStyle: fric.color });
      DrawHelpers.drawText(
        ctx,
        `FRIC ${fric.label} (${fric.deceleration}) ${fricSource}`,
        42,
        101,
        {
          font: "700 8.8px ui-monospace, SFMono-Regular, Menlo, monospace",
          color: fric.color,
          align: "left",
          baseline: "middle",
        }
      );

      // Active storm / wind / cross-surge telemetry badge
      const ws = state.weatherState;
      const weatherLabel = ws.surgeActive
        ? "CROSS-SURGE!"
        : ws.activeZoneName
          ? ws.activeZoneName
          : `WIND ${Math.round(ws.windDeg)}°`;
      const weatherColor = ws.surgeActive
        ? "#ff7878"
        : ws.activeZoneName
          ? "#f5b041"
          : COLORS.seafoam;
      DrawHelpers.drawRoundedRect(ctx, 24, 113, 132, 17, 4, {
        fillStyle: "rgba(5, 13, 26, 0.85)",
        strokeStyle: weatherColor,
        lineWidth: 1,
      });
      DrawHelpers.drawText(
        ctx,
        weatherLabel,
        90,
        122,
        {
          font: "700 8.8px ui-monospace, SFMono-Regular, Menlo, monospace",
          color: weatherColor,
          align: "center",
          baseline: "middle",
        }
      );

      // Top-right inclinometer telemetry, status, stability & compass headings
      const side =
        Math.abs(state.heelDeg) < 0.2
          ? "LVL"
          : state.heelDeg < 0
            ? "PORT"
            : "STBD";
      const status = state.inclineStatus;
      DrawHelpers.drawText(
        ctx,
        `INC  ${Math.abs(state.heelDeg).toFixed(1)}° ${side}`,
        w - 24,
        20,
        { font: monoFont, color: COLORS.brass, align: "right" }
      );

      DrawHelpers.drawRoundedRect(ctx, w - 98, 38, 74, 17, 4, {
        fillStyle: "rgba(5, 13, 26, 0.85)",
        strokeStyle: status.color,
        lineWidth: 1,
      });
      DrawHelpers.drawCircle(ctx, w - 88, 46.5, 2.5, {
        fillStyle: status.color,
      });
      DrawHelpers.drawText(ctx, status.label, w - 31, 47, {
        font: "700 9px ui-monospace, SFMono-Regular, Menlo, monospace",
        color: status.color,
        align: "right",
        baseline: "middle",
      });

      // Stability 0-100 readout and bar
      const stability = Math.round(state.balance ? state.balance.stability : 100);
      DrawHelpers.drawText(
        ctx,
        `STAB ${String(stability).padStart(3, " ")} / 100`,
        w - 24,
        62,
        {
          font: "600 10.5px ui-monospace, SFMono-Regular, Menlo, monospace",
          color: COLORS.textPrimary,
          align: "right",
        }
      );

      const barW = 74;
      const barH = 5;
      const barX = w - 24 - barW;
      const barY = 78;
      DrawHelpers.drawRoundedRect(ctx, barX, barY, barW, barH, 2.5, {
        fillStyle: "rgba(18, 36, 62, 0.9)",
        strokeStyle: "rgba(127, 151, 184, 0.35)",
        lineWidth: 0.8,
      });
      const fillW = Math.max(2, (barW - 2) * (stability / 100));
      DrawHelpers.drawRoundedRect(ctx, barX + 1, barY + 1, fillW, barH - 2, 2, {
        fillStyle: status.color,
      });

      DrawHelpers.drawText(
        ctx,
        `HDG ${MathUtils.formatDeg(state.headingDeg, 0).padStart(4, " ")} • BRG ${MathUtils.formatDeg(state.targetBearingDeg, 0).padStart(4, " ")}`,
        w - 24,
        91,
        {
          font: "600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace",
          color: COLORS.textMuted,
          align: "right",
        }
      );

      // Top-right quick buttons: GUIDE [H] & MAP [M]
      DrawHelpers.drawRoundedRect(ctx, 660, 106, 56, 18, 4, {
        fillStyle: state.screen === "GUIDE" ? "rgba(79, 209, 197, 0.20)" : "rgba(5, 13, 26, 0.86)",
        strokeStyle: COLORS.seafoam,
        lineWidth: 1,
      });
      DrawHelpers.drawText(ctx, "GUIDE [H]", 688, 115.5, {
        font: "700 8.5px ui-monospace, SFMono-Regular, Menlo, monospace",
        color: COLORS.seafoam,
        align: "center",
        baseline: "middle",
      });

      DrawHelpers.drawRoundedRect(ctx, 722, 106, 54, 18, 4, {
        fillStyle: state.screen === "MAP" ? "rgba(212, 168, 83, 0.22)" : "rgba(5, 13, 26, 0.86)",
        strokeStyle: COLORS.goldMid,
        lineWidth: 1,
      });
      DrawHelpers.drawText(ctx, "MAP [M]", 749, 115.5, {
        font: "700 8.5px ui-monospace, SFMono-Regular, Menlo, monospace",
        color: COLORS.goldLight,
        align: "center",
        baseline: "middle",
      });

      if (state.screen === "MAP") {
        this._renderLevelSelectOverlay(ctx, state, w, h);
      } else if (state.screen === "GUIDE") {
        this._renderInstructionsOverlay(ctx, w, h);
      } else if (state.routeCompleted && state.finalStats) {
        if (state.currentLevelIndex === CONFIG.LEVELS.length - 1) {
          this._renderFinalVictoryScreen(ctx, state, w, h);
        } else {
          this._renderCompletionModal(ctx, state.finalStats, w, h);
        }
      }

      // Bottom control hint bar
      DrawHelpers.drawText(
        ctx,
        "W/S : Move Ship  •  ↑/D ↓/A : Angle  •  Q/C/E : Branch  •  F : Friction  •  M : Map  •  H : Guide  •  R : Replay",
        w / 2,
        h - 14,
        {
          font: "500 11.5px system-ui",
          color: COLORS.textMuted,
          align: "center",
          baseline: "bottom",
        }
      );
    }

    _renderCompletionModal(ctx, stats, width, height) {
      const { COLORS } = CONFIG;
      const mw = 356;
      const mh = 276;
      const mx = (width - mw) * 0.5;
      const my = (height - mh) * 0.5 - 10;

      ctx.save();
      // Dim backdrop
      ctx.fillStyle = "rgba(4, 10, 20, 0.72)";
      ctx.fillRect(0, 0, width, height);

      // Modal card
      ctx.shadowColor = "rgba(0, 0, 0, 0.85)";
      ctx.shadowBlur = 24;
      DrawHelpers.drawRoundedRect(ctx, mx, my, mw, mh, 12, {
        fillStyle: "rgba(8, 20, 38, 0.96)",
        strokeStyle: COLORS.goldMid,
        lineWidth: 2,
      });
      ctx.restore();

      // Title
      DrawHelpers.drawText(ctx, "VOYAGE COMPLETE", width * 0.5, my + 22, {
        font: "700 18px 'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif",
        color: COLORS.goldLight,
        align: "center",
      });

      // 1 to 3 Star rating
      const starY = my + 56;
      for (let i = 0; i < 3; i++) {
        const sx = width * 0.5 + (i - 1) * 34;
        const earned = i < stats.stars;
        DrawHelpers.drawText(ctx, "★", sx, starY, {
          font: "700 24px system-ui",
          color: earned ? COLORS.goldLight : "rgba(127, 151, 184, 0.25)",
          align: "center",
          baseline: "middle",
        });
      }

      // Statistics rows
      const rows = [
        ["FINAL SCORE", `${stats.score}`, COLORS.goldLight],
        ["VOYAGE TIME", MathUtils.formatTime(stats.time), COLORS.textPrimary],
        ["AVG STABILITY", `${stats.avgStability} / 100`, COLORS.seafoam],
        ["MAX COMBO", `x${stats.maxCombo}`, COLORS.seafoam],
        ["MISTAKES", `${stats.mistakes}`, stats.mistakes === 0 ? COLORS.seafoam : "#ff7878"],
        ["ROUTE BONUS", `+${stats.completionBonus}`, COLORS.target],
      ];

      const rowFont = "600 11.5px ui-monospace, SFMono-Regular, Menlo, monospace";
      rows.forEach(([label, value, valColor], idx) => {
        const ry = my + 86 + idx * 23;
        DrawHelpers.drawText(ctx, label, mx + 28, ry, {
          font: rowFont,
          color: COLORS.textMuted,
        });
        DrawHelpers.drawText(ctx, value, mx + mw - 28, ry, {
          font: "700 12px ui-monospace, SFMono-Regular, Menlo, monospace",
          color: valColor,
          align: "right",
        });
      });

      // Action buttons: BACK TO MAP & REPLAY [R]
      const btnY = my + mh - 40;
      const btnH = 26;
      const btnW = 142;
      const mapBtnX = mx + 24;
      const replayBtnX = mx + mw - 166;

      DrawHelpers.drawRoundedRect(ctx, mapBtnX, btnY, btnW, btnH, 5, {
        fillStyle: "rgba(212, 168, 83, 0.14)",
        strokeStyle: COLORS.goldMid,
        lineWidth: 1.2,
      });
      DrawHelpers.drawText(ctx, "BACK TO MAP", mapBtnX + btnW * 0.5, btnY + btnH * 0.5 + 0.5, {
        font: "700 10.5px ui-monospace, SFMono-Regular, Menlo, monospace",
        color: COLORS.goldLight,
        align: "center",
        baseline: "middle",
      });

      DrawHelpers.drawRoundedRect(ctx, replayBtnX, btnY, btnW, btnH, 5, {
        fillStyle: "rgba(79, 209, 197, 0.14)",
        strokeStyle: COLORS.seafoam,
        lineWidth: 1.2,
      });
      DrawHelpers.drawText(ctx, "REPLAY [R]", replayBtnX + btnW * 0.5, btnY + btnH * 0.5 + 0.5, {
        font: "700 10.5px ui-monospace, SFMono-Regular, Menlo, monospace",
        color: COLORS.seafoam,
        align: "center",
        baseline: "middle",
      });
    }

    _renderFinalVictoryScreen(ctx, state, width, height) {
      const { COLORS } = CONFIG;
      const stats = state.finalStats;
      const t = state.elapsed;

      ctx.save();

      // Golden dawn ocean sky & water gradient
      const dawnGrad = ctx.createLinearGradient(0, 0, 0, height);
      dawnGrad.addColorStop(0, "#10203a");
      dawnGrad.addColorStop(0.32, "#2a3c58");
      dawnGrad.addColorStop(0.55, "#c2863c");
      dawnGrad.addColorStop(0.68, "#f3c76b");
      dawnGrad.addColorStop(1, "#0a1d36");
      ctx.fillStyle = dawnGrad;
      ctx.fillRect(0, 0, width, height);

      // Sunburst dawn glow on horizon
      const sunGrad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.56,
        12,
        width * 0.5,
        height * 0.56,
        240
      );
      sunGrad.addColorStop(0, "rgba(255, 244, 196, 0.85)");
      sunGrad.addColorStop(0.4, "rgba(250, 210, 118, 0.36)");
      sunGrad.addColorStop(1, "rgba(250, 210, 118, 0)");
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, width, height);

      // Cleared clouds parting left and right
      const drift = Math.min(110, 30 + Math.sin(t * 0.45) * 10);
      ctx.fillStyle = "rgba(218, 228, 242, 0.16)";
      for (const side of [-1, 1]) {
        const cx = width * 0.5 + side * (220 + drift);
        const cy = 115;
        DrawHelpers.drawCircle(ctx, cx, cy, 46, { fillStyle: "rgba(232, 238, 248, 0.14)" });
        DrawHelpers.drawCircle(ctx, cx + side * 42, cy + 8, 34, { fillStyle: "rgba(232, 238, 248, 0.12)" });
        DrawHelpers.drawCircle(ctx, cx - side * 38, cy + 12, 30, { fillStyle: "rgba(232, 238, 248, 0.10)" });
      }

      // Golden dawn ocean shimmer lines
      for (let row = 0; row < 6; row++) {
        const ry = height * 0.62 + row * 34;
        const waveShift = Math.sin(t * 1.3 + row) * 16;
        DrawHelpers.drawLine(
          ctx,
          width * 0.5 - (95 - row * 10) + waveShift,
          ry,
          width * 0.5 + (95 - row * 10) + waveShift,
          ry,
          `rgba(255, 232, 160, ${(0.34 - row * 0.04).toFixed(2)})`,
          2
        );
      }

      // Golden route overlay across the dawn sea
      if (state.route && state.route.samples.length > 1) {
        ctx.save();
        ctx.shadowColor = "rgba(250, 229, 165, 0.65)";
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(state.route.samples[0].x, state.route.samples[0].y);
        for (let i = 1; i < state.route.samples.length; i++) {
          ctx.lineTo(state.route.samples[i].x, state.route.samples[i].y);
        }
        ctx.strokeStyle = "rgba(250, 229, 165, 0.72)";
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.restore();
      }

      // Victory card
      const mw = 408;
      const mh = 312;
      const mx = (width - mw) * 0.5;
      const my = (height - mh) * 0.5 - 6;

      ctx.save();
      ctx.shadowColor = "rgba(0, 0, 0, 0.85)";
      ctx.shadowBlur = 28;
      DrawHelpers.drawRoundedRect(ctx, mx, my, mw, mh, 14, {
        fillStyle: "rgba(6, 16, 32, 0.92)",
        strokeStyle: COLORS.goldLight,
        lineWidth: 2.2,
      });
      ctx.restore();

      DrawHelpers.drawText(ctx, "TEMPEST CONQUERED", width * 0.5, my + 24, {
        font: "700 22px 'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif",
        color: COLORS.goldLight,
        align: "center",
      });
      DrawHelpers.drawText(ctx, "THE FINAL VOYAGE IS COMPLETE", width * 0.5, my + 52, {
        font: "700 10.5px ui-monospace, SFMono-Regular, Menlo, monospace",
        color: COLORS.seafoam,
        align: "center",
      });

      // Star rating
      const starY = my + 82;
      for (let i = 0; i < 3; i++) {
        const sx = width * 0.5 + (i - 1) * 38;
        const earned = i < stats.stars;
        DrawHelpers.drawText(ctx, "★", sx, starY, {
          font: "700 26px system-ui",
          color: earned ? COLORS.goldLight : "rgba(127, 151, 184, 0.24)",
          align: "center",
          baseline: "middle",
        });
      }

      // Final statistics
      const rows = [
        ["FINAL SCORE", `${stats.score}`, COLORS.goldLight],
        ["VOYAGE TIME", MathUtils.formatTime(stats.time), COLORS.textPrimary],
        ["AVG STABILITY", `${stats.avgStability} / 100`, COLORS.seafoam],
        ["MAX COMBO", `x${stats.maxCombo}`, COLORS.seafoam],
        ["MISTAKES", `${stats.mistakes}`, stats.mistakes === 0 ? COLORS.seafoam : "#ff7878"],
        ["ROUTE BONUS", `+${stats.completionBonus}`, COLORS.target],
      ];

      rows.forEach(([label, value, valColor], idx) => {
        const ry = my + 112 + idx * 24;
        DrawHelpers.drawText(ctx, label, mx + 32, ry, {
          font: "600 11.5px ui-monospace, SFMono-Regular, Menlo, monospace",
          color: COLORS.textMuted,
        });
        DrawHelpers.drawText(ctx, value, mx + mw - 32, ry, {
          font: "700 12px ui-monospace, SFMono-Regular, Menlo, monospace",
          color: valColor,
          align: "right",
        });
      });

      // Action buttons: WORLD MAP [M] & REPLAY FINAL CHART [R]
      const btnY = my + mh - 42;
      const btnH = 28;
      const btnW = 172;
      const mapBtnX = mx + 22;
      const replayBtnX = mx + mw - 22 - btnW;

      DrawHelpers.drawRoundedRect(ctx, mapBtnX, btnY, btnW, btnH, 5, {
        fillStyle: "rgba(212, 168, 83, 0.16)",
        strokeStyle: COLORS.goldLight,
        lineWidth: 1.3,
      });
      DrawHelpers.drawText(ctx, "WORLD MAP [M]", mapBtnX + btnW * 0.5, btnY + btnH * 0.5 + 0.5, {
        font: "700 10px ui-monospace, SFMono-Regular, Menlo, monospace",
        color: COLORS.goldLight,
        align: "center",
        baseline: "middle",
      });

      DrawHelpers.drawRoundedRect(ctx, replayBtnX, btnY, btnW, btnH, 5, {
        fillStyle: "rgba(79, 209, 197, 0.16)",
        strokeStyle: COLORS.seafoam,
        lineWidth: 1.3,
      });
      DrawHelpers.drawText(ctx, "REPLAY FINAL CHART", replayBtnX + btnW * 0.5, btnY + btnH * 0.5 + 0.5, {
        font: "700 10px ui-monospace, SFMono-Regular, Menlo, monospace",
        color: COLORS.seafoam,
        align: "center",
        baseline: "middle",
      });

      ctx.restore();
    }

    static getLevelCardRects(width) {
      const cardW = 136;
      const cardH = 192;
      const gap = 14;
      const count = CONFIG.LEVELS.length;
      const totalW = count * cardW + (count - 1) * gap;
      const startX = (width - totalW) * 0.5;
      const cardY = 204;

      return CONFIG.LEVELS.map((_, idx) => ({
        x: startX + idx * (cardW + gap),
        y: cardY,
        w: cardW,
        h: cardH,
      }));
    }

    _renderLevelSelectOverlay(ctx, state, width, height) {
      const { COLORS } = CONFIG;
      const cards = Renderer.getLevelCardRects(width);

      ctx.save();
      ctx.fillStyle = "rgba(4, 10, 20, 0.84)";
      ctx.fillRect(0, 0, width, height);

      DrawHelpers.drawText(ctx, "SELECT SEA CHART", width * 0.5, 134, {
        font: "700 20px 'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif",
        color: COLORS.goldLight,
        align: "center",
      });
      DrawHelpers.drawText(
        ctx,
        "Choose one of five charted passages to embark",
        width * 0.5,
        164,
        {
          font: "500 12px system-ui",
          color: COLORS.textMuted,
          align: "center",
        }
      );

      CONFIG.LEVELS.forEach((lvl, idx) => {
        const { x: cx, y: cardY, w: cardW, h: cardH } = cards[idx];
        const isCurrent = idx === state.currentLevelIndex;
        const rec = state.levelRecords[idx] || {
          unlocked: idx === 0,
          completed: false,
          bestScore: 0,
          bestStars: 0,
        };
        const unlocked = state.isLevelUnlocked(idx);

        DrawHelpers.drawRoundedRect(ctx, cx, cardY, cardW, cardH, 10, {
          fillStyle: !unlocked
            ? "rgba(5, 11, 22, 0.88)"
            : isCurrent
              ? "rgba(13, 31, 58, 0.96)"
              : "rgba(7, 18, 36, 0.92)",
          strokeStyle: !unlocked
            ? "rgba(127, 151, 184, 0.25)"
            : rec.completed
              ? "#38e8b0"
              : isCurrent
                ? COLORS.goldLight
                : COLORS.compassRing,
          lineWidth: isCurrent && unlocked ? 2 : 1.2,
        });

        DrawHelpers.drawText(ctx, lvl.chartCode || `CHART 0${idx + 1}`, cx + cardW * 0.5, cardY + 18, {
          font: "700 9.5px ui-monospace, SFMono-Regular, Menlo, monospace",
          color: unlocked ? COLORS.seafoam : COLORS.textMuted,
          align: "center",
        });

        if (rec.completed) {
          DrawHelpers.drawText(ctx, "✓", cx + cardW - 14, cardY + 18, {
            font: "700 12px system-ui",
            color: "#38e8b0",
            align: "center",
          });
        } else if (!unlocked) {
          DrawHelpers.drawText(ctx, "🔒", cx + cardW - 14, cardY + 18, {
            font: "700 10px system-ui",
            color: COLORS.textMuted,
            align: "center",
          });
        }

        DrawHelpers.drawText(ctx, lvl.name.replace(/^Chart 05:\s*/i, ""), cx + cardW * 0.5, cardY + 38, {
          font: "700 11.5px 'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif",
          color: unlocked ? COLORS.goldLight : COLORS.textMuted,
          align: "center",
        });

        DrawHelpers.drawText(ctx, lvl.difficulty.label, cx + cardW * 0.5, cardY + 58, {
          font: "700 9px ui-monospace, SFMono-Regular, Menlo, monospace",
          color: unlocked ? lvl.difficulty.color : "rgba(127, 151, 184, 0.5)",
          align: "center",
        });

        DrawHelpers.drawText(
          ctx,
          `W ${lvl.routeHalfWidth * 2}px • ${lvl.timeLimitSec}s • ±${lvl.angleLimits.criticalDeg}°`,
          cx + cardW * 0.5,
          cardY + 78,
          {
            font: "600 8.5px ui-monospace, SFMono-Regular, Menlo, monospace",
            color: COLORS.textMuted,
            align: "center",
          }
        );

        // Earned stars
        for (let s = 0; s < 3; s++) {
          const sx = cx + cardW * 0.5 + (s - 1) * 20;
          DrawHelpers.drawText(ctx, "★", sx, cardY + 108, {
            font: "700 17px system-ui",
            color:
              s < rec.bestStars
                ? COLORS.goldLight
                : "rgba(127, 151, 184, 0.24)",
            align: "center",
            baseline: "middle",
          });
        }

        DrawHelpers.drawText(
          ctx,
          !unlocked
            ? "COMPLETE PREV"
            : rec.bestScore > 0
              ? `BEST ${rec.bestScore}`
              : `TARGET ${lvl.targets.targetScore}`,
          cx + cardW * 0.5,
          cardY + 134,
          {
            font: "600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace",
            color: rec.bestScore > 0 && unlocked ? COLORS.textPrimary : COLORS.textMuted,
            align: "center",
          }
        );

        const btnLabel = !unlocked
          ? "LOCKED"
          : rec.completed
            ? `REPLAY [${idx + 1}]`
            : `SAIL [${idx + 1}]`;
        const btnColor = !unlocked ? COLORS.textMuted : rec.completed ? "#38e8b0" : COLORS.seafoam;
        DrawHelpers.drawRoundedRect(ctx, cx + 18, cardY + 154, cardW - 36, 22, 4, {
          fillStyle: !unlocked ? "rgba(24, 38, 62, 0.35)" : "rgba(79, 209, 197, 0.14)",
          strokeStyle: !unlocked ? "rgba(127, 151, 184, 0.3)" : btnColor,
          lineWidth: 1,
        });
        DrawHelpers.drawText(ctx, btnLabel, cx + cardW * 0.5, cardY + 165.5, {
          font: "700 9.5px ui-monospace, SFMono-Regular, Menlo, monospace",
          color: btnColor,
          align: "center",
          baseline: "middle",
        });
      });

      ctx.restore();
    }

    _renderInstructionsOverlay(ctx, width, height) {
      const { COLORS } = CONFIG;
      const mw = 540;
      const mh = 356;
      const mx = (width - mw) * 0.5;
      const my = (height - mh) * 0.5 - 6;

      ctx.save();
      ctx.fillStyle = "rgba(4, 10, 20, 0.84)";
      ctx.fillRect(0, 0, width, height);

      ctx.shadowColor = "rgba(0, 0, 0, 0.85)";
      ctx.shadowBlur = 24;
      DrawHelpers.drawRoundedRect(ctx, mx, my, mw, mh, 12, {
        fillStyle: "rgba(8, 20, 38, 0.97)",
        strokeStyle: COLORS.goldMid,
        lineWidth: 2,
      });
      ctx.restore();

      DrawHelpers.drawText(ctx, "NAUTICAL BRIDGE & CONTROL GUIDE", width * 0.5, my + 24, {
        font: "700 17px 'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif",
        color: COLORS.goldLight,
        align: "center",
      });

      const sections = [
        {
          title: "VESSEL & INSTRUMENT CONTROLS",
          color: COLORS.seafoam,
          lines: [
            "W / S            : Sail Forward / Reverse (release to decelerate)",
            "↑ / D  &  ↓ / A  : Adjust Inclinometer Heel Angle",
            "← / →  or  Drag  : Steer Azimuth Compass / Drag Needle & Plumb Bob",
            "Q / C / E        : Select Route Lane or Forked Tide Branch",
            "C                : Center Level & Recover from Tipping/Capsize",
            "F  |  M  |  R    : Toggle Friction (HIGH/ZERO)  |  Sea Chart Map  |  Replay",
          ],
        },
        {
          title: "VOYAGE RULES, HAZARDS & UNLOCKING",
          color: COLORS.goldLight,
          lines: [
            "• Keep heel in STABLE (<18°) to build x1–x5 combos; avoid CRITICAL tipping.",
            "• Collect all Target Beacons, avoid rocks/drifting debris & time SHUT gates.",
            "• Reach FINISH with all targets and zero tipping to unlock the next chart.",
          ],
        },
      ];

      let y = my + 56;
      for (const sec of sections) {
        DrawHelpers.drawText(ctx, sec.title, mx + 26, y, {
          font: "700 10.5px ui-monospace, SFMono-Regular, Menlo, monospace",
          color: sec.color,
        });
        y += 20;
        for (const line of sec.lines) {
          DrawHelpers.drawText(ctx, line, mx + 26, y, {
            font: "500 11px ui-monospace, SFMono-Regular, Menlo, monospace",
            color: COLORS.textPrimary,
          });
          y += 20;
        }
        y += 12;
      }

      DrawHelpers.drawRoundedRect(ctx, width * 0.5 - 104, my + mh - 40, 208, 26, 5, {
        fillStyle: "rgba(79, 209, 197, 0.14)",
        strokeStyle: COLORS.seafoam,
        lineWidth: 1.2,
      });
      DrawHelpers.drawText(ctx, "CLICK OR PRESS [H] TO SAIL", width * 0.5, my + mh - 26.5, {
        font: "700 10px ui-monospace, SFMono-Regular, Menlo, monospace",
        color: COLORS.seafoam,
        align: "center",
        baseline: "middle",
      });
    }

    _renderNauticalTitle(ctx, width) {
      const { COLORS } = CONFIG;
      const cx = width * 0.5;

      ctx.save();
      const titleGrad = ctx.createLinearGradient(cx - 140, 20, cx + 140, 52);
      titleGrad.addColorStop(0, COLORS.goldDark);
      titleGrad.addColorStop(0.35, COLORS.goldLight);
      titleGrad.addColorStop(0.65, COLORS.goldMid);
      titleGrad.addColorStop(1, COLORS.goldDark);

      ctx.shadowColor = "rgba(0, 0, 0, 0.75)";
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 2;

      DrawHelpers.drawText(ctx, "A Z I M U T H   N E E D L E", cx, 22, {
        font: "700 21px 'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif",
        color: titleGrad,
        align: "center",
        baseline: "top",
      });
      ctx.restore();

      // Ornamental gold divider with central diamond star
      DrawHelpers.drawLine(ctx, cx - 128, 52, cx - 12, 52, "rgba(212, 168, 83, 0.45)", 1);
      DrawHelpers.drawLine(ctx, cx + 12, 52, cx + 128, 52, "rgba(212, 168, 83, 0.45)", 1);
      DrawHelpers.drawPolygon(
        ctx,
        [
          [cx, 48],
          [cx + 4.5, 52],
          [cx, 56],
          [cx - 4.5, 52],
        ],
        { fillStyle: COLORS.goldLight }
      );

      DrawHelpers.drawText(
        ctx,
        "NAUTICAL INCLINOMETER & BEARING CHART",
        cx,
        62,
        {
          font: "600 9.5px system-ui",
          color: "rgba(212, 168, 83, 0.78)",
          align: "center",
          baseline: "top",
        }
      );
    }
  }

  /**
   * Single-instance requestAnimationFrame loop with clamped delta time.
   */
  class AnimationLoop {
    constructor({ onUpdate, onRender }) {
      this.onUpdate = onUpdate;
      this.onRender = onRender;
      this.rafId = null;
      this.running = false;
      this.lastTime = 0;

      this._tick = (now) => {
        if (!this.running) return;

        const rawDt = (now - this.lastTime) / 1000;
        const clampedDt = MathUtils.clamp(rawDt, 0, CONFIG.MAX_DT);
        this.lastTime = now;

        // Fixed-cap sub-stepping keeps spring-damper and collision physics stable at any refresh rate
        const maxSubStep = 1 / 60;
        let remaining = clampedDt;
        while (remaining > 1e-5) {
          const step = Math.min(remaining, maxSubStep);
          this.onUpdate(step);
          remaining -= step;
        }
        this.onRender();

        if (this.running) {
          this.rafId = requestAnimationFrame(this._tick);
        }
      };

      document.addEventListener("visibilitychange", () => {
        if (!document.hidden && this.running) {
          this.lastTime = performance.now();
        }
      });
    }

    start() {
      if (this.running) return;
      this.running = true;
      this.lastTime = performance.now();
      this.rafId = requestAnimationFrame(this._tick);
    }

    stop() {
      if (!this.running) return;
      this.running = false;
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }
  }

  let activeLoop = null;

  /**
   * Application bootstrap ensuring only one animation loop runs.
   */
  function init() {
    if (activeLoop) return;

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

    // Bind audio UI controls & sync persisted settings
    const audio = window.nauticalAudio;
    const btnMusic = document.getElementById("btn-music");
    const btnSfx = document.getElementById("btn-sfx");
    const btnMute = document.getElementById("btn-mute");
    const volMusic = document.getElementById("vol-music");
    const volSfx = document.getElementById("vol-sfx");

    if (audio && btnMusic && btnSfx && btnMute && volMusic && volSfx) {
      const syncAudioUI = () => {
        btnMusic.classList.toggle("active", audio.settings.musicEnabled);
        btnSfx.classList.toggle("active", audio.settings.sfxEnabled);
        btnMute.classList.toggle("muted", audio.settings.muted);
        volMusic.value = String(Math.round(audio.settings.musicVolume * 100));
        volSfx.value = String(Math.round(audio.settings.sfxVolume * 100));
      };
      syncAudioUI();

      btnMusic.addEventListener("click", () => {
        audio.unlock();
        audio.setMusicEnabled(!audio.settings.musicEnabled);
        syncAudioUI();
      });
      btnSfx.addEventListener("click", () => {
        audio.unlock();
        audio.setSfxEnabled(!audio.settings.sfxEnabled);
        syncAudioUI();
      });
      btnMute.addEventListener("click", () => {
        audio.unlock();
        audio.setMuted(!audio.settings.muted);
        syncAudioUI();
      });
      volMusic.addEventListener("input", (e) => {
        audio.unlock();
        audio.setMusicVolume(Number(e.target.value) / 100);
      });
      volSfx.addEventListener("input", (e) => {
        audio.unlock();
        audio.setSfxVolume(Number(e.target.value) / 100);
      });
    }

    // Bind responsive mobile touch controls
    const touchBtns = document.querySelectorAll("#touch-controls .touch-btn");
    touchBtns.forEach((btn) => {
      const holdKey = btn.getAttribute("data-key");
      const pressKey = btn.getAttribute("data-press");

      const onDown = (e) => {
        e.preventDefault();
        if (window.nauticalAudio) window.nauticalAudio.unlock();
        btn.classList.add("pressed");
        if (holdKey) input.setVirtualKey(holdKey, true);
        if (pressKey) input.setVirtualKey(pressKey, true);
      };

      const onUp = (e) => {
        e.preventDefault();
        btn.classList.remove("pressed");
        if (holdKey) input.setVirtualKey(holdKey, false);
        if (pressKey) input.setVirtualKey(pressKey, false);
      };

      btn.addEventListener("pointerdown", onDown);
      btn.addEventListener("pointerup", onUp);
      btn.addEventListener("pointercancel", onUp);
      btn.addEventListener("pointerleave", onUp);
    });

    activeLoop = new AnimationLoop({
      onUpdate: (dt) => state.update(dt, input),
      onRender: () => renderer.render(state),
    });
    activeLoop.start();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
