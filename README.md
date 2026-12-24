# Azimuth Needle — 2D Nautical Inclinometer

**Azimuth Needle** is a vanilla HTML5, CSS, and JavaScript 2D nautical navigation and vessel-balance game built on an **800×600** logical canvas with zero frameworks or external libraries. Navigate a cargo vessel through five increasingly treacherous sea charts, balancing hull inclination on a gold-bezel inclinometer while steering a 16-point azimuth compass through storms, currents, vortices, and timed sea gates.

---

## Project Structure

```text
.
├── index.html      # Full-screen viewport, 800x600 canvas, touch & audio UI overlays
├── style.css       # Dark navy responsive layout, 4:3 scaling, touch & audio styling
├── js/
│   ├── levels.js   # Five configurable sea charts (routes, hazards, storms, star rules)
│   ├── audio.js    # Procedural Web Audio API music themes, ducking & synthesized SFX
│   └── main.js     # Viewport/DPR, Catmull-Rom routes, CargoVessel physics & Renderer
└── README.md       # Project documentation
```

---

## Controls

### Keyboard
| Key(s) | Action |
| :--- | :--- |
| **`W` / `S`** | Sail **Forward** / **Reverse** along the route (releasing both decelerates smoothly to a stop) |
| **`↑` or `D`** / **`↓` or `A`** | **Increase** / **Decrease** inclinometer heel angle |
| **`←` / `→`** | Steer the **16-point Azimuth Compass** needle |
| **`Q` / `C` / `E`** | Select **Port** / **Center** / **Starboard** lane or forked route branch |
| **`C`** | **Center level** and **recover** from `TIPPING` or `CAPSIZED` failure |
| **`F`** | Toggle friction mode (**`HIGH`** decel `320` / **`ZERO`** decel `18`) |
| **`Space`** | Toggle engine **Hold / Sail** |
| **`M`** | Open / close the **Sea Chart Map** (5-level selector) |
| **`H`** | Open / close the **Control & Bridge Guide** |
| **`R`** | **Replay** current chart (preserves unlocked progression and best scores) |

### Mouse & Mobile Touch
- **Drag on Compass**: Aim the azimuth needle toward the pointer.
- **Drag on Inclinometer / Plumb Bob**: Directly adjust inclination angle and plumb-bob swing.
- **Mobile Touch Bar (`#touch-controls`)**: Automatically appears on touch devices or narrow screens (`<= 760px`), providing **`SAIL`**, **`REV`**, **`Q`**, **`C`**, **`E`**, and **`F`** buttons.

---

## Gameplay Mechanics

- **Inclinometer & Trigonometric Balance (`-60°` to `+60°`)**:
  - Live heel combines ocean swell, wind forces, cross-surges, rudder/turn rate, course misalignment, and manual trim.
  - Status zones: **`STABLE`** (green), **`CAUTION`** (amber), and **`CRITICAL`** (red).
  - A suspended **plumb bob** and trigonometric balance solver (`sin`/`cos` lateral and vertical G-loads) compute vessel **Stability (`0–100`)**.
- **Tipping, Collisions & Recovery**:
  - Colliding with rocks, shoals, reefs, drifting buoys/debris, or `SHUT` gates applies lateral heel impulses, speed loss, and stability penalties.
  - Sustained critical inclination triggers **`TIPPING`** and **`CAPSIZED`** (stability failure). Press **`C`** (or trim below `22°`) to right the vessel.
- **Friction Zones**:
  - Automatic **`HIGH`** (`deceleration: 320`) and **`ZERO`** (`deceleration: 18`) friction zones shift dynamically along route progress, or can be overridden manually with **`F`**.
- **Scoring, Combos & Sequential Unlocking**:
  - Sailing steadily in **`STABLE`** builds a **`x1` to `x5`** score combo. Mistakes (collisions, critical heel, capsizes) reset the combo and deduct points.
  - Reaching **FINISH** with **all target beacons collected** and **zero tipping/capsizing** counts as a genuine completion, unlocking the next chart and saving progress to `localStorage` under **`azimuth_inclinometer_progress_v1`**.

---

## Five Sea Charts (`js/levels.js`)

| Chart | Name | Difficulty | Width | Time Limit | Angle Limits (`Caution / Critical / Capsize`) | Key Features |
| :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| **01** | **Calm Harbor** | `CADET` | `44px` | `90s` | `±20° / ±38° / ±56°` | Wide channel, gentle swell, 3 hazards, 3 friction zones |
| **02** | **Divided Currents** | `ENSIGN` | `38px` | `80s` | `±18° / ±36° / ±54°` | Western Squall & Eastern Gale, cross-surges, 4 hazards |
| **03** | **Narrow Passages** | `NAVIGATOR` | `30px` | `75s` | `±16° / ±32° / ±48°` | Tight corridor, sharp switchbacks, 5 hazards |
| **04** | **Forked Tides** | `CAPTAIN` | `33px` | `70s` | `±15° / ±30° / ±45°` | Fork at `0.24`, merge at `0.74`, `Q`/`E` branches, 3 target beacons, 3 storms, 2 cross-surges |
| **05** | **Chart 05: Tempest Crown** | `ADMIRAL` | `28px` | `65s` | `±14° / ±28° / ±42°` | `Q` Outer Current / `C` Tempest Eye / `E` Reef Channel with branch locking, 2s warning + route reversal, Maelstrom Eddy vortex & reduced torque, max wind force `21`, 6-state West Reef & Crown Narrows gates, drifting buoys/debris, 5 friction zones, and Golden Dawn Victory screen |

---

## Audio Settings (`js/audio.js`)

- Powered by the **Web Audio API** (no external audio files) and initialized automatically on the **first user interaction**.
- Each of the 5 levels plays a distinct procedural nautical music theme (`84–128 BPM`).
- Entering **Tempest Eye** (`C` branch on Level 5) automatically ducks and low-pass filters the music.
- The bottom-right **Audio Panel** provides **`MUS`** and **`SFX`** toggles, independent volume sliders, and **`MUTE`**, persisted to `localStorage` under **`azimuth_inclinometer_audio_v1`**.

---

## Running the Project

Because the project uses standard vanilla HTML, CSS, and JavaScript with no build step or dependencies:

1. **Direct Browser Open:** Open `index.html` in any modern desktop or mobile browser.
2. **Local Static Server:**
   ```bash
   python -m http.server 8080
   ```
   Then open `http://localhost:8080` in your browser.
