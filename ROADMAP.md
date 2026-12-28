# Astrophage Tracker · Design roadmap

## Start with the signal

Make it feel like a solar observatory with a fictional mission running alongside it. The first screen should answer three questions. Where am I looking? How recent is this reading? What changed?

The cleaned build still gives eight bright city buttons more emphasis than the data. At 390 px wide the plot starts about 810 px down. The live check on December 28 returned December 23 as the latest usable reading at 40° N, 29° E. Make that date prominent and avoid a blinking “live” badge.

## First release · 3–5 developer days

### 1. Put the reading first · 1–2 days

In App.tsx and App.css, replace the permanent form with an active location button. Open a keyboard-accessible picker with search, presets and a disclosure for exact coordinates. Keep the chosen city name alongside its coordinates. Offer presets first when OpenCage is unavailable.

On desktop, give the plot two thirds of the width and use the remaining third for a fictional mission log. On phones, stack the reading, plot, simulation and expandable history. Aim to show the first 180 px of the plot at 390 × 844 without scrolling. Verify focus returns to the location button after selection.

### 2. Make the chart the signature · 1–2 days

In IrradianceGraph.tsx, replace the single-series legend with a unit label, use sparse month/day ticks and hide routine point markers. Highlight only the selected date and its comparison point. Offer 7-day, 30-day and full-range views over the same fetched data. Compute comparisons before slicing the window. Make the selected date operable by arrow keys and touch. Provide a “Latest” action.

Use midnight navy (#080F1B), off-white readings (#EDF5FA), muted blue-gray labels (#9AAFC3) and one mint trace (#49EAC6). Reserve amber for fictional events. Use a sans serif for navigation and monospace with tabular digits for readings. Draw a small solar limb with calibration ticks as the brand mark. Replace the stock React icons. Keep glow away from text and respect reduced motion.

Done when the chart, daily list and selected value agree, gaps stay visible, and changing the range causes no network request.

### 3. Give the fiction a switch · 1 day

Use a clearly labelled “Astrophage simulation” toggle. With it off, remove story text and markers while keeping measurements unchanged. With it on, selecting an event reveals both readings, the percentage and the game rule that triggered it. Explain that local surface energy varies with weather and season. Never imply that a city reading proves the Sun is dimming.

Test with a missing day, a zero baseline and the three threshold boundaries. Ask five first-time visitors to identify the date, read the change and distinguish the fictional status. Target four correct answers out of five for each task.

## Second release · 3–5 developer days

- Compare two stations on one shared date axis. Fetch the second city on demand, cache by coordinates and range, and keep each location’s failures independent. Use line styles as well as color. Show missing values explicitly.
- Add a small station map only after comparison works. Each marker selects a location. Leave unmeasured areas blank. Keep the text picker fully functional.
- Add a replayable mission log. Selecting a log entry moves the chart cursor to that date. Support a shareable URL with station, date, range and simulation state. Exclude credentials and make sharing precise coordinates deliberate.

## Engineering follow-up

Before public release, move any private geocoder credential behind a rate-limited endpoint. Add continuous integration for tests and production builds. Evaluate replacing react-scripts in a separate change because installation emitted deprecation warnings. Test route reloads, environment variables and chart rendering before switching. Defer a 3D globe, audio and particle effects until visitors can reliably read and compare the measurements.

## References and decisions

- [NASA DSN Now](https://eyes.nasa.gov/apps/dsn-now/) opens technical details when a dish is selected. Use that interaction for station selection and keep the overview compact.
- [NOAA Space Weather Prediction Center](https://www.spaceweather.gov/) separates latest observations, 24-hour maxima and forecasts. Give observed values and fictional outcomes equally explicit labels.
- [Helioviewer](https://beta.helioviewer.org/) offers layers and a jump to the newest image. Treat the story as a removable layer and make it easy to return from a historical event.
- [NASA POWER API tutorial](https://power.larc.nasa.gov/docs/tutorials/service-data-request/api/) documents point requests and solar radiation parameters. Preserve the source, units and observation dates alongside the plot.

Estimates assume one developer retaining React and Chart.js. They exclude hosting changes and user recruitment.
