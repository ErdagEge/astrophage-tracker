import { Frame } from './WaveLayer';
import { ArrowLeftRight, X, Globe2 } from 'lucide-react';
import { City } from '../cities';
import Earth from './Earth';
import StationPicker from './StationPicker';

export interface NetworkProps {
  station: City;
  comparison?: City;
  track: (city: City) => void;
  compare: (city?: City) => void;
}

export default function Network({
  network,
  frame,
  children,
}: {
  network: NetworkProps;
  frame?: Frame;
  children: React.ReactNode;
}) {
  const { station, comparison, track, compare } = network;
  return (
    <section className="hero network">
      <div className="readout">
        <div className="eyebrow">
          <Globe2 />
          Earth network
        </div>
        <div className="choices">
          <StationPicker key={JSON.stringify(station)} station={station} select={track} />
          {comparison && (
            <button className="swap" aria-label="Swap stations" onClick={() => track(comparison)}>
              <ArrowLeftRight />
            </button>
          )}
          <StationPicker
            key={JSON.stringify([comparison, station])}
            station={comparison ?? station}
            adding={!comparison}
            select={compare}
            exclude={station}
          />
          {comparison && (
            <button aria-label="Remove comparison" onClick={() => compare()}>
              <X />
            </button>
          )}
        </div>
        {children}
      </div>
      <Earth frame={frame} key={JSON.stringify([station, comparison])} {...network} />
    </section>
  );
}
