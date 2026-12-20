import { useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP, reducedMotion } from '../lib/motion';

// Endless strip ("Computer · THE FIRST STEP TOWARD AUTOMATION" in the template).
// It speeds up and flips direction with the scroll.
export default function Marquee({ items, className = '', reverse = false, speed = 60 }) {
  const root = useRef(null);
  useGSAP(() => {
    if (reducedMotion()) return;
    const track = root.current.firstElementChild;
    const half = track.scrollWidth / 2;
    let x = reverse ? -half : 0;
    let dir = reverse ? 1 : -1;
    let boost = 0;
    const st = ScrollTrigger.create({
      trigger: root.current, start: 'top bottom', end: 'bottom top',
      onUpdate: (s) => {
        boost = Math.min(Math.abs(s.getVelocity()) / 90, 18);
        dir = (s.direction > 0 ? -1 : 1) * (reverse ? -1 : 1);
      },
    });
    const tick = (t, dt) => {
      if (!st.isActive) return;
      boost *= 0.94;
      x += dir * (speed + boost * speed) * (dt / 1000);
      if (x <= -half) x += half;
      if (x > 0) x -= half;
      gsap.set(track, { x });
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, { scope: root });

  const run = [...items, ...items];
  return (
    <div ref={root} className={`marquee ${className}`} aria-hidden="true">
      <div className="marquee__track">
        {[...run, ...run].map((it, i) => (
          <span key={i} className={i % 2 ? 'marquee__b' : 'marquee__a'}>{it}</span>
        ))}
      </div>
    </div>
  );
}
