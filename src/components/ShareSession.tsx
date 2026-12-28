import { useRef, useState } from 'react';
import { Copy, Share2, X } from 'lucide-react';
import { Session, isCustom, sessionURL } from '../session';
import { displayDate } from '../solar';

export default function ShareSession({ session, pause }: { session: Session; pause: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const custom = isCustom(session.station) || (session.comparison && isCustom(session.comparison));
  const link = custom && !consent ? '' : sessionURL(session);
  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setMessage('Link copied');
    } catch {
      field.current?.select();
      setMessage('Select and copy the link above.');
    }
  }
  return (
    <>
      <button
        className="share"
        onClick={() => {
          pause();
          setMessage('');
          setConsent(false);
          dialog.current?.showModal();
        }}
      >
        <Share2 />
        Share session
      </button>
      <dialog ref={dialog} className="sharing" aria-label="Share session">
        <button
          className="close"
          aria-label="Close sharing"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
        <h2>Share session</h2>
        <p>
          {session.station.name}
          {session.comparison && ' + ' + session.comparison.name} ·{' '}
          {displayDate(session.date, true)}
        </p>
        <p>
          Opens paused in {session.fiction ? 'Astrophage' : 'Science'} Mode. The recipient reloads
          the same date range from NASA POWER. Published readings may be revised.
        </p>
        {custom && (
          <label>
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => {
                setConsent(e.target.checked);
                setMessage('');
              }}
            />{' '}
            Include exact custom coordinates in this link
          </label>
        )}
        {link && (
          <>
            <input
              aria-label="Session link"
              ref={field}
              readOnly
              value={link}
              onFocus={(e) => e.target.select()}
            />
            <button onClick={copy}>
              <Copy />
              Copy link
            </button>
          </>
        )}
        <div role="status">{message}</div>
      </dialog>
    </>
  );
}
