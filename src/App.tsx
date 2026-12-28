import { parseSession } from './session';
import { useEffect, useRef, useState } from 'react';
import { Atom, Biohazard, CircleHelp, X } from 'lucide-react';
import '@fontsource-variable/space-grotesk/index.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import './App.css';
import SolarMetricsPanel from './components/SolarMetricsPanel';
import { cityList, City, sameStation } from './cities';

function Clock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  return <time className="clock">{now.toISOString().slice(11, 19)} UTC</time>;
}

export default function App() {
  const [hash, setHash] = useState(window.location.hash);
  useEffect(() => {
    const update = () => setHash(window.location.hash);
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  return <Dashboard key={hash} hash={hash} />;
}

function Dashboard({ hash }: { hash: string }) {
  const [shared] = useState(() => parseSession(hash));

  const [station, setStation] = useState(
    shared?.station ?? cityList.find((city) => city.name === 'Istanbul')!,
  );
  const [comparison, compare] = useState<City | undefined>(shared?.comparison);
  function track(city: City) {
    if (comparison && sameStation(city, comparison)) compare(station);
    setStation(city);
  }
  const [fiction, setFiction] = useState(shared?.fiction ?? true);
  const help = useRef<HTMLDialogElement>(null);

  return (
    <div className={fiction ? 'mission' : 'science'}>
      <header>
        <div className="wrap bar">
          <h1>
            <img src="/solar.svg" alt="" width="42" />
            Astrophage <span>Tracker</span>
          </h1>
          <div className="switch" aria-label="Dashboard mode" role="group">
            <button aria-pressed={!fiction} onClick={() => setFiction(false)}>
              <Atom /> Science Mode
            </button>
            <button aria-pressed={fiction} onClick={() => setFiction(true)}>
              <Biohazard /> Astrophage Mode
            </button>
          </div>
          <div className="tools">
            <Clock />
            <button aria-label="About this tracker" onClick={() => help.current?.showModal()}>
              <CircleHelp />
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        {hash.startsWith('#mission=') && (
          <div className="archive">
            {shared
              ? 'Shared session · Historical window'
              : 'Invalid session link · Showing current data'}
            <a href={window.location.pathname}>Open current dashboard</a>
          </div>
        )}
        <SolarMetricsPanel
          shared={shared}
          latitude={station.lat}
          longitude={station.lon}
          fiction={fiction}
          network={{ station, comparison, track, compare }}
        />
        <footer>
          <a href="https://power.larc.nasa.gov/">NASA POWER ↗</a> · Daily surface solar energy{' '}
          <span>Earth · Natural Earth / Solar art · AI generated</span>
        </footer>
      </main>
      <dialog ref={help} aria-label="About this tracker">
        <button className="close" aria-label="Close" onClick={() => help.current?.close()}>
          <X />
        </button>
        <h2>About the tracker</h2>
        <p>
          NASA POWER provides daily solar energy reaching a horizontal surface at your location. We
          request three months ending three days ago. Publication can take longer. The UTC clock
          shows current time, independent of the observation date.
        </p>
        <p>
          Select a point or use the arrow keys on the chart to compare it with exactly seven days
          earlier. A missing reading or zero baseline prevents comparison.
        </p>
        <p>
          Drag Earth to rotate or focus the globe and use the arrow keys. Select a marker to track a
          station or compare it against the primary station. The dashed trace follows the second
          city on the primary station’s calendar. Each location uses its local solar day. The
          mission log and summary describe the primary station.
        </p>
        <p>
          Mission replay advances one calendar day at a time. At each selected station, a drop of at
          least 2% compared with seven days earlier launches a fictional ring. Rings expand by 25
          degrees per day and fade after five days. They do not measure conditions at other
          locations. Science Mode hides this effect.
        </p>
        <p>
          Science Mode shows measurements only. Astrophage Mode adds a fictional simulation inspired
          by Project Hail Mary. Drops of 2%, 5% and 10% trigger minor anomaly, containment weakening
          and containment failure respectively.
        </p>
        <p>
          Clouds and seasons affect local readings. These changes do not establish that the Sun is
          dimming.
        </p>
      </dialog>
    </div>
  );
}
