# Astrophage Tracker · Design roadmap

## First release · Implemented

The responsive dashboard opens in Astrophage Mode with Istanbul selected. The location dialog, chart controls, science summary and mission log share one dataset. The full history and comparison details are expandable. Solar artwork is illustrative.

For the next usability check, ask five first-time visitors to identify the observation date, read the change and distinguish the fictional status. Target four correct answers out of five for each task.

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
