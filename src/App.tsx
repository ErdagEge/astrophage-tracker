import { FormEvent, useEffect, useRef, useState } from 'react';
import './App.css';
import SolarMetricsPanel from './components/SolarMetricsPanel';
import CityButtonPanel from './components/CityButtonPanel';
import { geocodeCity } from './services/geocodingService';
import { cityList } from './cities';

function App() {
  const [target, setTarget] = useState({ lat: 40, lon: 29, revision: 0 });
  const [latitude, setLatitude] = useState(String(target.lat));
  const [longitude, setLongitude] = useState(String(target.lon));
  const [city, setCity] = useState('');
  const [message, setMessage] = useState('');
  const lookup = useRef<AbortController | null>(null);

  useEffect(() => () => lookup.current?.abort(), []);

  function cancelLookup() {
    lookup.current?.abort();
    setMessage('');
  }

  function track(lat: number, lon: number) {
    cancelLookup();
    setLatitude(String(lat));
    setLongitude(String(lon));
    setCity('');
    setTarget(previous => ({ lat, lon, revision: previous.revision + 1 }));
  }

  async function search(event: FormEvent) {
    event.preventDefault();
    cancelLookup();
    const controller = new AbortController();
    lookup.current = controller;
    setMessage('Looking up city…');
    try {
      const result = await geocodeCity(city.trim(), controller.signal);
      if (controller.signal.aborted) return;
      if (result) track(result.lat, result.lon);
      else setMessage('City not found. Try adding a country.');
    } catch {
      if (!controller.signal.aborted) setMessage('City search unavailable. Use coordinates or a preset.');
    }
  }

  return (
    <main className="App">
      <h1>Astrophage Tracker</h1>
      <section className="city-search-section" aria-label="Location">
        <form className="form-row" onSubmit={search}>
          <label>
            Search by city
            <input value={city} onChange={event => {
              cancelLookup();
              setCity(event.target.value);
            }} />
          </label>
          <button disabled={!city.trim()}>Go</button>
        </form>
        <div role="status">{message}</div>
        <form className="form-row" onSubmit={event => {
          event.preventDefault();
          track(Number(latitude), Number(longitude));
        }}>
          <label>
            Latitude
            <input type="number" required min="-90" max="90" step="any"
              value={latitude} onChange={event => {
                cancelLookup();
                setLatitude(event.target.value);
              }} />
          </label>
          <label>
            Longitude
            <input type="number" required min="-180" max="180" step="any"
              value={longitude} onChange={event => {
                cancelLookup();
                setLongitude(event.target.value);
              }} />
          </label>
          <button>Track</button>
        </form>
        <CityButtonPanel cities={cityList} onCityClick={track} />
      </section>
      <section className="metrics-panel-section">
        <SolarMetricsPanel key={target.revision} latitude={target.lat} longitude={target.lon} />
      </section>
    </main>
  );
}

export default App;
