import { useRef } from 'react';
import { gsap, reducedMotion, useGSAP } from '../lib/motion';
import '../styles/seam.css';

// Where one template meets the next, the picture "tunes" across: a soft band of
// static with a rolling tracking bar passes over the seam while you scroll, so no
// template cuts hard into the next one. The band fades in and out with the scroll.
let tile = null;
function noiseTile() {
  if (tile) return tile;
  const c = document.createElement('canvas');
  c.width = 96; c.height = 96;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(96, 96);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 40 + Math.random() * 215;
    img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v; img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  tile = c.toDataURL();
  return tile;
}

export default function Seam({ from, to, className = '' }) {
  const root = useRef(null);

  useGSAP(() => {
    const band = root.current.querySelector('.seam__band');
    band.style.setProperty('--noise', `url(${noiseTile()})`);
    if (reducedMotion()) return;
    gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'top top', scrub: 0.6 } })
      .fromTo(band, { opacity: 0 }, { opacity: 0.92, duration: 0.42, ease: 'sine.in' }, 0)
      .to(band, { opacity: 0, duration: 0.42, ease: 'sine.out' }, 0.58)
      .fromTo(root.current.querySelector('.seam__bar'), { yPercent: -150 }, { yPercent: 900, duration: 1, ease: 'none' }, 0)
      .fromTo(root.current.querySelector('.seam__label'), { xPercent: -30 }, { xPercent: 30, duration: 1, ease: 'none' }, 0);
  });

  return (
    <div className={`seam ${className}`} ref={root} aria-hidden="true">
      <div className="seam__band">
        <span className="seam__bar" />
        <span className="seam__label">CH {from} ▸ CH {to}</span>
      </div>
    </div>
  );
}
