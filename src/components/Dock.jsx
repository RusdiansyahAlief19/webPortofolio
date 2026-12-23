import { useEffect, useRef, useState } from 'react';
import { onChannel } from '../lib/channels';
import { gsap, reducedMotion, ScrollTrigger, targetY } from '../lib/motion';
import { goToChannel } from '../lib/nav';
import { Y } from '../lib/y2k';
import '../styles/dock.css';

// A glossy dock for the channels built from the Y2K template (CH 04, CH 08): one tile
// per page or slide of the channel you are in. Tiles grow under the mouse, the page on
// screen gets a dot, and a click jumps there. Like an auto-hiding dock it stays out of
// the way while you read: it rises when you enter the channel, when the page changes and
// when the mouse nears the bottom of the screen.
//   DOCKS: { channel section id: [{ id: page or slide id, label, icon: Y2K icon, c: tile colour, sep }] }
const DOCKS = {
  'off-screen': [
    { id: 'off-screen', label: 'desktop', icon: 'monitor', c: '#21c8ff' },
    { id: 'os-me', label: 'about me', icon: 'st-starsmile', c: '#ff8dfe' },
    { id: 'os-podcast', label: 'podcast', icon: 'ic-info', c: '#ed1c24', sep: true },
    { id: 'os-ratna', label: 'ratna', icon: 'st-star', c: '#0cd828' },
    { id: 'os-kkn', label: 'kkn suru', icon: 'ic-folder', c: '#ffc400' },
    { id: 'os-volunteer', label: 'volunteer', icon: 'st-flower', c: '#00b894' },
    { id: 'os-band', label: 'band', icon: 'ic-cd', c: '#ff3efe' },
    { id: 'os-lead', label: 'staff muda', icon: 'ic-floppy', c: '#0083ff' },
    { id: 'os-mentor', label: 'mentor', icon: 'ic-notepad-blue', c: '#9b5cff' },
    { id: 'os-class', label: 'my class', icon: 'ic-printer', c: '#ff4f00' },
    { id: 'os-hello', label: 'hello', icon: 'ic-mail', c: '#c000ff' },
  ],
  experience: [
    { id: 'hl-found', label: 'foundations', icon: 'ic-notepad-cyan', c: '#009cff' },
    { id: 'hl-work', label: 'work history', icon: 'ic-notepad-red', c: '#ffb300' },
    { id: 'hl-projects', label: 'projects', icon: 'ic-folder', c: '#ff00c7' },
    { id: 'hl-dna', label: 'dna-binding protein', icon: 'st-gem-blue', c: '#3b3829', sep: true },
    { id: 'hl-bsarec', label: 'bsarec', icon: 'st-star', c: '#f11600' },
    { id: 'hl-phagos', label: 'phagos', icon: 'ic-error', c: '#ff6b00' },
    { id: 'hl-karhutla', label: 'karhutla idc', icon: 'st-burst', c: '#03a600' },
    { id: 'hl-pulih', label: 'pulih (magma)', icon: 'ic-mail', c: '#c000ff' },
  ],
};

export default function Dock() {
  const ref = useRef(null);
  const [key, setKey] = useState(null);
  const [shown, setShown] = useState(null);
  const [active, setActive] = useState(0);
  const [hover, setHover] = useState(null);
  const [peek, setPeek] = useState(false);
  const peekT = useRef(0);
  const held = useRef(false);
  const items = DOCKS[shown] ?? [];

  const reveal = (ms) => {
    setPeek(true);
    clearTimeout(peekT.current);
    peekT.current = setTimeout(() => { if (!held.current) setPeek(false); }, ms);
  };
  const hold = (on) => { held.current = on; if (on) setPeek(true); else reveal(900); };

  // Which channel is on: keep the last dock's tiles while it slides away.
  useEffect(() => onChannel((id) => {
    const k = DOCKS[id] ? id : null;
    setKey(k);
    if (k) { setShown(k); reveal(2600); }
  }), []);

  useEffect(() => {
    if (!key) return undefined;
    const near = (e) => { if (e.clientY > innerHeight - 150) reveal(1200); };
    window.addEventListener('pointermove', near, { passive: true });
    return () => { window.removeEventListener('pointermove', near); clearTimeout(peekT.current); };
  }, [key]);

  // The page on screen gets the dot.
  useEffect(() => {
    if (!key) return undefined;
    const list = DOCKS[key];
    let ys = [];
    let raf = 0;
    let last = -1;
    const measure = () => { ys = list.map((it) => targetY(it.id) ?? Infinity); };
    const pick = () => {
      raf = 0;
      const y = window.scrollY + innerHeight * 0.6;
      let i = 0;
      ys.forEach((v, k) => { if (v <= y) i = k; });
      if (last !== -1 && i !== last) reveal(1800);
      last = i;
      setActive(i);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(pick); };
    const onRefresh = () => { measure(); pick(); };
    onRefresh();
    ScrollTrigger.addEventListener('refresh', onRefresh);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      ScrollTrigger.removeEventListener('refresh', onRefresh);
      window.removeEventListener('scroll', onScroll);
    };
  }, [key]);

  // Tiles grow as the mouse passes over them.
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia('(hover: hover) and (pointer: fine)').matches || reducedMotion()) return undefined;
    const tiles = [...el.querySelectorAll('.dock__i')];
    const to = tiles.map((t) => gsap.quickTo(t, '--s', { duration: 0.28, ease: 'power3' }));
    const move = (e) => tiles.forEach((t, k) => {
      const b = t.getBoundingClientRect();
      const d = Math.abs(e.clientX - (b.left + b.width / 2));
      to[k](1 + 0.5 * Math.max(0, 1 - d / 140) ** 1.4);
    });
    const out = () => to.forEach((f) => f(1));
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', out);
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', out); out(); };
  }, [shown]);

  return (
    <nav
      ref={ref}
      className={`dock${key && peek ? ' is-on' : ''}`}
      aria-label="Pages in this channel"
      inert={!key}
      onPointerEnter={() => hold(true)}
      onPointerLeave={() => hold(false)}
      onFocus={() => hold(true)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) hold(false); }}
    >
      <span className="dock__plate" aria-hidden="true" />
      {items.map((it, i) => (
        <button
          key={it.id}
          type="button"
          className={`dock__i${i === active ? ' is-active' : ''}${hover === it.id ? ' is-hover' : ''}${it.sep ? ' has-sep' : ''}`}
          aria-label={it.label}
          aria-current={i === active || undefined}
          onClick={() => goToChannel(it.id)}
          onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(it.id)}
          onPointerLeave={() => setHover(null)}
        >
          <span className="dock__tip" aria-hidden="true">{it.label}</span>
          <span className="dock__tile" style={{ '--c': it.c }}>
            <img src={Y(it.icon)} alt="" draggable="false" />
          </span>
        </button>
      ))}
    </nav>
  );
}
