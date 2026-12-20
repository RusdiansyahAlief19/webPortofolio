import { useEffect, useRef, useState } from 'react';
import { A } from '../assets';
import { CHANNELS, getChannel, onChannel } from '../lib/channels';
import { gsap } from '../lib/motion';
import { goToChannel } from '../lib/nav';

// The hand holding a remote (from the "Group Project" template) is the menu.
// Click it for the channel guide, or press 1-8 anywhere.

export default function Remote() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState(getChannel());
  const panelRef = useRef(null);
  const btnRef = useRef(null);

  useEffect(() => onChannel(setCurrent), []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest('input, textarea')) return;
      const n = Number(e.key);
      if (n >= 1 && n <= CHANNELS.length) goToChannel(CHANNELS[n - 1].id);
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!open || !panelRef.current) return;
    gsap.fromTo(panelRef.current, { scale: 0.2, opacity: 0, rotate: 8 }, { scale: 1, opacity: 1, rotate: 0, duration: 0.45, ease: 'back.out(1.6)' });
    panelRef.current.querySelector('[aria-current="true"]')?.focus();
    const onDown = (e) => {
      if (!panelRef.current?.contains(e.target) && !btnRef.current?.contains(e.target)) setOpen(false);
    };
    window.addEventListener('pointerdown', onDown);
    return () => window.removeEventListener('pointerdown', onDown);
  }, [open]);

  return (
    <>
      <button ref={btnRef} id="remote" className="remote" aria-expanded={open} aria-controls="epg"
        aria-label="Open the channel guide (site menu)" onClick={() => setOpen((v) => !v)}>
        <span className="remote__body">
          <img decoding="async" src={A['tv/remote-hand']} alt="" draggable="false" />
          <span className="remote__hint">MENU ▸ 1-8</span>
        </span>
      </button>
      {open && (
        <div ref={panelRef} id="epg" className="epg w95-win" role="dialog" aria-label="Channel guide">
          <div className="w95-title">channel_guide.exe <i><b>_</b><b>□</b><button type="button" onClick={() => setOpen(false)} style={{ all: 'unset' }} aria-label="Close"><b>×</b></button></i></div>
          <ol>
            {CHANNELS.map((c) => (
              <li key={c.id}>
                <button type="button" aria-current={c.id === current} onClick={() => { setOpen(false); goToChannel(c.id); }}>
                  <span>CH {c.no}</span><span>{c.name}</span><small>{c.id === current ? 'ON AIR' : ''}</small>
                </button>
              </li>
            ))}
          </ol>
          <p>Tip: press 1 to 8 on your keyboard to switch channels.</p>
        </div>
      )}
    </>
  );
}
