import { useRef } from 'react';
import { achievements, activities } from '@content';
import { A } from '../assets';
import { Draggable, gsap, SplitText, useGSAP } from '../lib/motion';
import { runNoise } from '../lib/noise';
import '../styles/awards.css';

// CH 07: "Group Project" template: a slab of TV static with Win95 dialogs on it.
// The dialogs can be dragged around by their title bars, like a real desktop.
const RECON_PHOTOS = ['/assets/images/recon-1.webp', '/assets/images/recon-2.webp'];
const fileName = (t) => `${t.split(/[:(/]/)[0].trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 22)}.txt`;

function Dialog({ a, i }) {
  const isRecon = /RECON/.test(a.title);
  return (
    <div className={`aw-dlg-wrap aw-dlg-wrap--${i}`}>
      <article className="w95-win aw-dlg">
        <header className="w95-title"><span>{fileName(a.title)}</span><i aria-hidden="true"><b>_</b><b>□</b><b>×</b></i></header>
        <div className="aw-dlg__body">
          <p className="aw-dlg__meta">{a.type}{a.period ? ` · ${a.period}` : ''}</p>
          <h3>{a.title}</h3>
          {a.organization && <p className="aw-dlg__org">{a.organization}</p>}
          <p className="aw-dlg__desc">{a.description}</p>
          {isRecon && (
            <figure className="aw-dlg__photos">
              {RECON_PHOTOS.map((src) => <img decoding="async" key={src} src={src} alt="Industry visit to Telkom" loading="lazy" />)}
              <figcaption>attachments · industry visit</figcaption>
            </figure>
          )}
        </div>
        <img loading="lazy" decoding="async" className="aw-dlg__yes" src={A['tv/btn-yes']} alt="" aria-hidden="true" />
      </article>
    </div>
  );
}

export default function Awards() {
  const root = useRef(null);
  const noise = useRef(null);
  const b = achievements[0];

  useGSAP(() => {
    const q = gsap.utils.selector(root);
    const c = noise.current;
    let on = false;
    const stop = runNoise(c, { fps: 18, isOn: () => on, alpha: 60 });
    const vis = new IntersectionObserver(([e]) => { on = e.isIntersecting; });
    vis.observe(c);

    const mm = gsap.matchMedia();
    mm.add({ desk: '(min-width: 1024px)', motion: '(prefers-reduced-motion: no-preference)' }, (ctx) => {
      const { desk, motion } = ctx.conditions;
      let drags = [];
      if (desk) {
        drags = q('.aw-dlg').map((el) => Draggable.create(el, {
          trigger: el.querySelector('.w95-title'), bounds: q('.aw-panel')[0], edgeResistance: 0.75, zIndexBoost: true,
          onPress() { gsap.to(el, { scale: 1.03, boxShadow: 'inset -2px -2px #5d5d5d, inset 2px 2px #fff, 18px 22px 0 rgba(0,0,0,.45)', duration: 0.15 }); },
          onRelease() { gsap.to(el, { scale: 1, boxShadow: 'inset -2px -2px #5d5d5d, inset 2px 2px #fff, 8px 10px 0 rgba(0,0,0,.45)', duration: 0.5, ease: 'elastic.out(1, .5)' }); },
        })[0]);
      }
      const killDrags = () => drags.forEach((d) => d.kill());
      if (!motion) return killDrags;
      const title = SplitText.create(q('.aw-title__line'), { type: 'chars' });
      const tl = gsap.timeline({ scrollTrigger: { trigger: q('.aw-panel')[0], start: 'top 75%' } });
      tl.from(q('.aw-panel'), { scaleY: 0.02, scaleX: 0.6, filter: 'brightness(4)', duration: 0.7, ease: 'expo.out' })
        .from(title.chars, { yPercent: 110, opacity: 0, rotate: () => gsap.utils.random(-25, 25), stagger: 0.03, duration: 0.7, ease: 'back.out(2)' }, '-=.2')
        .from(q('.aw-ok'), { y: -80, opacity: 0, duration: 0.6, ease: 'bounce.out' }, '<0.2')
        .from(q('.aw-bufest'), { scale: 0, rotate: -6, duration: 0.8, ease: 'elastic.out(1, .55)' }, '<0.1')
        .from(q('.aw-dlg-wrap'), { scale: 0.2, opacity: 0, y: 60, stagger: 0.12, duration: 0.7, ease: 'back.out(1.8)' }, '<0.3')
        .from(q('.aw-sticker'), { scale: 0, rotate: () => gsap.utils.random(-90, 90), stagger: 0.06, duration: 0.8, ease: 'elastic.out(1, .5)' }, '<0.2');
      // Butterfly crosses the panel while you scroll; sunflower spins; the rest float.
      gsap.to(q('.aw-butterfly'), {
        keyframes: { x: ['0vw', '28vw', '52vw', '74vw'], y: ['0vh', '-14vh', '20vh', '-6vh'], rotate: [-10, 18, -14, 8], ease: 'none' },
        ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: 1.2 },
      });
      gsap.to(q('.aw-sunflower img'), { rotate: 360, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
      q('.aw-sticker--float').forEach((el, k) => {
        gsap.to(el, { yPercent: k % 2 ? -60 : 50, rotate: k % 2 ? 12 : -10, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
      return () => { title.revert(); killDrags(); };
    });
    return () => { stop(); vis.disconnect(); mm.revert(); };
  }, { scope: root });

  return (
    <section id="achievements" ref={root} className="channel aw">
      <div className="aw-panel" style={{ backgroundImage: `url(${A['tv/static-panel']})` }}>
        <canvas ref={noise} className="aw-noise" width="160" height="90" aria-hidden="true" />
        <img loading="lazy" decoding="async" className="aw-ok" src={A['tv/btn-ok']} alt="" aria-hidden="true" />
        <h2 className="aw-title"><span className="aw-title__line">Awards</span><span className="aw-title__line">&amp; Orgs</span></h2>

        <article className="w95-win aw-bufest">
          <header className="w95-title"><span>finalist_{b.year}.exe</span><i aria-hidden="true"><b>_</b><b>□</b><b>×</b></i></header>
          <div className="aw-bufest__body">
            <img loading="lazy" decoding="async" className="aw-bufest__icon" src={A['tv/warning']} alt="" aria-hidden="true" />
            <div>
              <p className="aw-bufest__year">{b.year} · National final</p>
              <h3>{b.title}</h3>
              <p className="aw-bufest__org">{b.organizer}</p>
              <p className="aw-bufest__theme">Theme: <b>{b.theme}</b></p>
              <p className="aw-bufest__desc">{b.description}</p>
              <p className="aw-bufest__no">No. {b.certificate_no}</p>
              <div className="aw-bufest__btns">
                <a className="w95-btn" href={b.certificate_link} target="_blank" rel="noreferrer">View Certificate (PDF)</a>
              </div>
            </div>
          </div>
        </article>

        <div className="aw-dialogs">
          {activities.map((a, i) => <Dialog key={a.title} a={a} i={i} />)}
        </div>
        <p className="aw-hint" aria-hidden="true">drag the windows by their blue title bars ↖</p>

        <a className="aw-footer" href="https://github.com/RusdiansyahAlief19" target="_blank" rel="noreferrer">github.com/RusdiansyahAlief19</a>
      </div>

      <div className="aw-sticker aw-butterfly" aria-hidden="true"><img loading="lazy" decoding="async" src={A['tv/butterfly']} alt="" /></div>
      <div className="aw-sticker aw-sticker--float aw-cherry" aria-hidden="true"><img loading="lazy" decoding="async" src={A['tv/cherry']} alt="" /></div>
      <div className="aw-sticker aw-sunflower" aria-hidden="true"><img loading="lazy" decoding="async" src={A['tv/sunflower']} alt="" /></div>
      <div className="aw-sticker aw-sticker--float aw-glasses" aria-hidden="true"><img loading="lazy" decoding="async" src={A['tv/sunglasses']} alt="" /></div>
      <div className="aw-sticker aw-sticker--float aw-clip" aria-hidden="true"><img loading="lazy" decoding="async" src={A['tv/binder-red']} alt="" /></div>
      <div className="aw-sticker aw-sticker--float aw-warn" aria-hidden="true"><img loading="lazy" decoding="async" src={A['tv/warning']} alt="" /></div>
    </section>
  );
}
