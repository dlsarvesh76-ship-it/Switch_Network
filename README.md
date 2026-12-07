# SWITCH NETWORK – PUZZLE G0020

A futuristic 2D logic-based puzzle game built with **HTML5 Canvas**, **CSS3**, and **Vanilla JavaScript** (ES Modules).

## Project Structure

```text
d:\Network switch\
├── index.html
├── style.css
├── README.md
├── assets/
│   ├── images/
│   │   └── logo.svg
│   ├── sprites/
│   └── audio/
└── js/
    ├── main.js            # Entrypoint & DOMContentLoaded bootstrap
    ├── game.js            # State machine, delta-time loop & Canvas renderer
    ├── player.js          # Pointer & arrow-key switch navigation
    ├── switches.js        # SwitchNode entity & SwitchManager
    ├── network.js         # Graph adjacency list & signal pulse animations
    ├── puzzleLogic.js     # Toggle rules, move counting, target comparison
    ├── puzzleGenerator.js # Deterministic target derivation & validation
    ├── solver.js          # GF(2) Gaussian elimination solver
    ├── hazards.js         # Timed danger zones & switch lockout scheduler
    ├── collision.js       # Hit-testing & hazard collision detection
    ├── levels.js          # 6 progressively challenging level definitions
    ├── levelManager.js    # Level unlocking & session progression
    ├── hud.js             # HUD metrics, state grids & overlay screens
    ├── scoring.js         # Score breakdown & cumulative total
    ├── input.js           # Mouse & keyboard event handling
    └── audio.js           # Web Audio API sci-fi sound effects
```

## How to Run in VS Code

Because the project uses native ES Modules (`<script type="module">`), serve the folder over a local HTTP server rather than opening `index.html` directly via `file://`:

1. **VS Code Live Server (Recommended):**
   - Open `d:\Network switch` in VS Code.
   - Install/use the **Live Server** extension (`ritwickdey.LiveServer`).
   - Right-click `index.html` and select **Open with Live Server**.
2. **Python Built-in Server:**
   ```powershell
   python -m http.server 8080
   ```
   Then open `http://localhost:8080` in your browser.

## Controls

- **Mouse Left-Click:** Toggle clicked switch (and its linked neighbors).
- **Arrow Keys (`↑` `↓` `←` `→`):** Navigate between switches.
- **Enter / Space:** Activate the currently selected switch.
- **R:** Restart current level.
- **ESC:** Pause / Resume game.
- **M:** Mute / Unmute synthesized SFX.

## Six-Level Progression

1. **Level 1 – SWITCH BASICS (Easy):** 5 switches, simple links, interactive 4-step tutorial, 10 moves, 120s.
2. **Level 2 – CONNECTED CIRCUITS (Easy-Medium):** 6 switches, overlapping circuits, 7 moves, 90s.
3. **Level 3 – NETWORK COMPLEXITY (Medium):** 8 switches, two interconnected relay clusters, 8 moves, 85s.
4. **Level 4 – HAZARD ZONE (Medium-Hard):** 9 switches, 3×3 matrix, introduces timed danger zones and switch lockouts, 9 moves, 80s.
5. **Level 5 – CIRCUIT OVERLOAD (Hard):** 10 switches, dual-ring topology, two simultaneous hazard patterns, 8 moves, 75s.
6. **Level 6 – FINAL NETWORK CHALLENGE (Very Hard):** 12 switches, highly interconnected lattice, 3 hazard zones/lockouts, 9 moves, 65s.
