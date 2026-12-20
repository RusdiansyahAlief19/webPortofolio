import { useEffect, useRef, useState } from 'react';
import { CHANNELS, onBurst, onChannel, getChannel } from '../lib/channels';
import { runNoise } from '../lib/noise';
import { gsap } from '../lib/motion';

// Fixed overlays that make the whole page feel like one TV: film grain, the
// channel OSD (top left), a VCR counter (top right) and the static burst
// that plays whenever the channel changes.
export default function TVChrome() {
  const burstRef = useRef(null);
  const osdRef = useRef(null);
  const [ch, setCh] = useState(getChannel());
  const [clock, setClock] = useState('00:00:00');

  useEffect(() => onChannel((id) => {
    setCh(id);
    const el = osdRef.current;
    if (el) { el.classList.remove('is-flash'); void el.offsetWidth; el.classList.add('is-flash'); }
  }), []);

  useEffect(() => {
    const c = burstRef.current;
    c.width = 192; c.height = 108;
    let on = false;
    const stop = runNoise(c, { fps: 30, isOn: () => on, alpha: 255 });
    const off = onBurst((k) => {
      on = true;
      gsap.killTweensOf(c);
      gsap.timeline({ onComplete: () => { on = false; } })
        .set(c, { opacity: 0.0 })
        .to(c, { opacity: 0.85 * k, duration: 0.07, ease: 'none' })
        .to(c, { opacity: 0, duration: 0.38, ease: 'power2.in' });
    });
    return () => { stop(); off(); };
  }, []);

  useEffect(() => {
    const start = performance.now();
    const id = setInterval(() => {
      const s = Math.floor((performance.now() - start) / 1000);
      const p = (n) => String(n).padStart(2, '0');
      setClock(`${p(Math.floor(s / 3600))}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`);
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const info = CHANNELS.find((c) => c.id === ch) ?? CHANNELS[0];
  return (
    <>
      <div className="grain" aria-hidden="true" />
      <canvas ref={burstRef} className="burst" aria-hidden="true" />
      <div ref={osdRef} className="osd" aria-hidden="true">
        <b>CH {info.no}</b>
        <span>{info.name}</span>
      </div>
      <div className="vcr" aria-hidden="true">PLAY ▶ {clock}</div>
    </>
  );
}
