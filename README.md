# Azimuth Needle — 2D Nautical Inclinometer

A vanilla HTML5, CSS, and JavaScript foundation for a 2D nautical azimuth compass and inclinometer game. Built with zero frameworks or external dependencies on an **800×600** logical canvas inside a full-screen dark navy layout.

## Project Structure

```text
.
├── index.html      # Entry point and 800x600 canvas container
├── style.css       # Full-screen dark navy layout & responsive 4:3 scaling
├── js/
│   └── main.js     # Modular input, nautical state simulation, and canvas renderer
└── README.md       # Project documentation
```

## Running the Project

Because the project uses standard vanilla HTML/CSS/JS with no external dependencies, you can run it in either of two ways:

1. **Direct Browser Open:** Open `index.html` directly in any modern web browser.
2. **Local Static Server (Recommended):**
   ```bash
   python -m http.server 8080
   ```
   Then visit `http://localhost:8080`.

## Controls

- **`A` / `D`** or **`←` / `→`**: Steer the azimuth compass needle
- **`W` / `S`** or **`↑` / `↓`**: Trim vessel heel on the inclinometer
- **Click & Drag** on canvas: Aim the azimuth needle toward the pointer
- **`R`**: Reset heading, trim, and simulation state

## Architecture Notes

- **Logical Canvas (`800×600`):** All rendering and pointer coordinates map to a fixed `800×600` logical coordinate space while scaling cleanly to fit any viewport and supporting HiDPI (`devicePixelRatio`) displays.
- **Modular `js/main.js`:** Separated into `CONFIG`, `MathUtils`, `InputManager`, `NauticalState`, `Renderer`, and the `requestAnimationFrame` loop in `init()`.
