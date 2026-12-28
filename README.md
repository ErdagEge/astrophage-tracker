# 🌌 Astrophage Tracker

A sci-fi-inspired solar monitoring dashboard powered by real NASA data.

Inspired by *Project Hail Mary*, **Astrophage Tracker** visualizes solar irradiance data across Earth and simulates the fictional energy-draining effects of "Astrophage." The dashboard fetches daily irradiance metrics from the NASA POWER API, plots interactive charts, and displays warning levels based on changes between daily readings seven calendar days apart.

---

## 🚀 Features

- **Astrophage Mode** opens on Istanbul. Select a mission report to inspect the two readings behind a fictional alert.
- **Science Mode** shows range statistics and coverage. Switching modes preserves the station and selected date.
- Rotate Earth by dragging or using the arrow keys. Select a glowing marker to track it or compare it against the primary station. The nearby stations menu separates overlapping markers. Zoom in for detail or use the crosshair to recenter.
- Compare any two stations on the primary station’s calendar. The solid line is primary, the dashed line is secondary. The difference is secondary minus primary for that date. Blank days stay missing. Swap stations to switch the mission log and summary. The browser caches successful NASA responses for up to 15 minutes by coordinates and date range.
- **Mission replay** follows the selected chart range. Press Play to start at the selected day or restart from the beginning at the end. Use the date slider, rewind, next primary anomaly and 0.5× to 4× speed controls. The mission log follows the replay date.
- **Simulated waves** originate only from selected stations with a qualifying seven-day drop. Each ring starts at 6° of angular radius and expands by 25° per day for five days. Amber and red indicate fictional alerts. Science Mode hides the simulation. Reduced-motion settings disable continuous ring interpolation.
- **Share session** pauses playback and creates a URL fragment with station selections, the requested start and latest primary reading date, cursor, range, mode and speed. Custom coordinates require explicit opt-in. Anyone with the link can see included coordinates. Opening the link fetches historical data from NASA POWER, so later revisions may change the readings. No login or saved server session is required.
- Choose 7D, 30D or 3M, then tap the plot or use the arrow keys, Home and End. The outlined dot marks the comparison day when visible.
- Select the station to use a preset, enter coordinates or search by city with an OpenCage key.
- The globe uses Natural Earth coastlines from world-atlas and an orthographic D3 projection. The solar panorama is AI-generated artwork. Measurements come from NASA POWER.

---

## 🧪 Tech Stack

- **Frontend:** React + TypeScript
- **Charting:** Chart.js
- **Styling:** Custom CSS with terminal aesthetics
- **Data Source:** NASA POWER API

---

## 🧰 Getting Started

1. Clone the repo:
   ```bash
   git clone https://github.com/ErdagEge/astrophage-tracker.git
   cd astrophage-tracker
   ```
   
2. Install dependencies:
   ```bash
   npm ci
   ```

3. Optionally add `REACT_APP_OPENCAGE_KEY` to `.env.local` for free-text city search. Browser builds expose this value. Use presets and coordinates without a key. The NASA endpoint defaults to `https://power.larc.nasa.gov/api` and can be overridden with `REACT_APP_NASA_API`.

4. Run the app:
   ```bash
   npm start
   ```

5. Visit http://localhost:3000 in your browser.

## 🔧 Development Notes
- Press Track to submit coordinates. Selecting a preset or a city result applies it immediately.
- Requests cover three calendar months ending three days before the current UTC date. The last available reading may be older.
- The fictional simulation uses drops of 2%, 5% and 10%. A missing or zero baseline disables the comparison. Local surface readings cannot establish a change in the Sun’s output.
- Run `CI=true npm test -- --watchAll=false --runInBand` and `npm run build` before shipping.
- See the [design roadmap](ROADMAP.md).

---

## 📚 Credits
- [NASA POWER API](https://power.larc.nasa.gov/): Solar & meteorological data
- Andy Weir: Author of Project Hail Mary, the creative inspiration behind this project

---

## 📄 License
MIT License
