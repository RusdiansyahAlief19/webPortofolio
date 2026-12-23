import { useEffect, useRef } from 'react';
import { gsap, reducedMotion, whenNear } from '../lib/motion';
import { DESK, Y } from '../lib/y2k';
import { El } from './Y2K';

// A full-artboard canvas of thick 3D template stickers (see three/stickers.js) behind a
// page's pieces. Desktop layout only; it renders only while it is on screen.
//   set: [{ n: template sticker name, x, y: centre in artboard units, s: size, r: degrees }]
export default function Stickers3D({ set }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!window.matchMedia(DESK).matches) return undefined;
    let scene = null;
    let alive = true;
    let io = null;
    let ro = null;
    const tick = (_, dt) => scene?.frame(dt / 1000);
    const stop = whenNear(ref.current, () => import('../three/stickers.js')
      .then(({ StickerScene }) => StickerScene.create(ref.current, set.map((s) => ({ ...s, url: Y(s.n) })), { still: reducedMotion() }))
      .then((s) => {
        if (!alive) { s.dispose(); return; }
        scene = s;
        ro = new ResizeObserver(() => scene.resize());
        ro.observe(ref.current);
        io = new IntersectionObserver(([e]) => (e.isIntersecting ? gsap.ticker.add(tick) : gsap.ticker.remove(tick)));
        io.observe(ref.current);
      })
      .catch(() => ref.current?.classList.add('is-off')), { screens: 2, warm: true });
    return () => {
      alive = false;
      stop();
      gsap.ticker.remove(tick);
      io?.disconnect();
      ro?.disconnect();
      scene?.dispose();
    };
  }, [set]);

  return (
    <El x={0} y={0} w={1440} h={810} className="os-3d" aria-hidden="true">
      <canvas ref={ref} />
    </El>
  );
}
