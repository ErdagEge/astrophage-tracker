# 🌌 Astrophage Tracker

A sci-fi-inspired solar monitoring dashboard powered by real NASA data.

Inspired by *Project Hail Mary*, **Astrophage Tracker** visualizes solar irradiance data across Earth and simulates the fictional energy-draining effects of "Astrophage." The dashboard fetches daily irradiance metrics from the NASA POWER API, plots interactive charts, and displays warning levels based on changes between daily readings seven calendar days apart.

---

## 🚀 Features

- **Astrophage Mode** opens on Istanbul. Select a mission report to inspect the two readings behind a fictional alert.
- **Science Mode** shows range statistics and coverage. Switching modes preserves the station and selected date.
- Choose 7D, 30D or 3M, then tap the plot or use the arrow keys, Home and End. The outlined dot marks the comparison day when visible.
- Select the station to use a preset, enter coordinates or search by city with an OpenCage key.
- The solar panorama is AI-generated artwork. Measurements come from NASA POWER.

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
