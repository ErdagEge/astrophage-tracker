import { FormEvent, useEffect, useRef, useState } from 'react';
import { ChevronDown, MapPin, X } from 'lucide-react';
import { City, cityList, sameStation } from '../cities';
import { geocodeCity } from '../services/geocodingService';

export default function StationPicker({
  station,
  select,
  exclude,
  adding,
}: {
  station: City;
  exclude?: City;
  adding?: boolean;
  select: (city: City) => void;
}) {
  const id = exclude ? 'comparison' : 'station';
  const dialog = useRef<HTMLDialogElement>(null);
  const lookup = useRef<AbortController | null>(null);
  const [message, setMessage] = useState('');
  useEffect(() => () => lookup.current?.abort(), []);

  function cancel() {
    lookup.current?.abort();
    setMessage('');
  }

  function choose(city: City) {
    cancel();
    if (exclude && sameStation(city, exclude)) {
      setMessage('Choose a different location.');
      return;
    }
    dialog.current?.close();
    select(city);
    requestAnimationFrame(() => document.getElementById(id)?.focus({ preventScroll: true }));
  }

  async function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    cancel();
    const name = String(new FormData(event.currentTarget).get('city')).trim();
    if (!name) return;
    const controller = new AbortController();
    lookup.current = controller;
    setMessage('Looking up city…');
    try {
      const result = await geocodeCity(name, controller.signal);
      if (controller.signal.aborted) return;
      if (result) choose({ name, ...result });
      else setMessage('City not found. Try adding a country.');
    } catch {
      if (!controller.signal.aborted)
        setMessage('Search unavailable. Try a preset or coordinates.');
    }
  }

  const { name, lat, lon } = station;
  return (
    <div className="station">
      <button id={id} onClick={() => dialog.current?.showModal()} aria-haspopup="dialog">
        <MapPin />
        <b>{adding ? 'Compare city' : name}</b>
        <ChevronDown />
      </button>
      {!adding && (
        <span>
          {Math.abs(lat).toFixed(4)}°{lat < 0 ? 'S' : 'N'} &nbsp; {Math.abs(lon).toFixed(4)}°
          {lon < 0 ? 'W' : 'E'}
        </span>
      )}
      <dialog ref={dialog} onClose={cancel} aria-label="Choose location">
        <button className="close" aria-label="Close" onClick={() => dialog.current?.close()}>
          <X />
        </button>
        <h2>{exclude ? 'Compare city' : 'Choose location'}</h2>
        {process.env.REACT_APP_OPENCAGE_KEY && (
          <form onSubmit={search}>
            <input
              name="city"
              aria-label="Search by city"
              placeholder="Search by city"
              required
              onChange={cancel}
            />
            <button>Search</button>
          </form>
        )}
        <div role="status">{message}</div>
        <div className="presets">
          {cityList.map((city) => (
            <button
              key={city.name}
              disabled={!!exclude && sameStation(city, exclude)}
              aria-pressed={!adding && sameStation(city, station)}
              onClick={() => choose(city)}
            >
              {city.name}
            </button>
          ))}
        </div>
        <details>
          <summary>Enter coordinates</summary>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              choose({
                name: String(data.get('lat')) + '°, ' + String(data.get('lon')) + '°',
                lat: Number(data.get('lat')),
                lon: Number(data.get('lon')),
              });
            }}
          >
            <label>
              Latitude
              <input
                required
                name="lat"
                defaultValue={lat}
                type="number"
                step="any"
                min="-90"
                max="90"
              />
            </label>
            <label>
              Longitude
              <input
                required
                name="lon"
                defaultValue={lon}
                type="number"
                step="any"
                min="-180"
                max="180"
              />
            </label>
            <button>{exclude ? 'Compare' : 'Track'}</button>
          </form>
        </details>
      </dialog>
    </div>
  );
}
