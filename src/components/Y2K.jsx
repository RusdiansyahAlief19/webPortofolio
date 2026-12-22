import { useEffect, useRef } from 'react';
import { addScrollResolver, gsap, playWhileVisible, reducedMotion, ScrollTrigger, scrollToY, useGSAP } from '../lib/motion';
import { DESK, enterTimeline, offsetIn, pointerVars, Y } from '../lib/y2k';
import '../styles/y2k.css';

// Building blocks of the Y2K desktop template, placed on its 1440 x 810 artboard.
// Every piece takes artboard coordinates (x, y, w, h, r in degrees). On phones the
// artboard becomes a column and the coordinates are ignored.

// float (px of drift) wraps the piece in .os-fl: the wrapper takes the position and
// rotation and runs two CSS-only motions (pointer parallax and a slow drift), so the
// piece itself stays free for GSAP (entrance, 3D tilt, drag). GSAP folds CSS translate
// and rotate into its own transform, which is why the two must live on different elements.
export function El({ x, y, w, h, r, z, float, depth = 6, as: Tag = 'div', className = '', style, children, ...rest }) {
  const vars = { '--x': x, '--y': y, '--w': w, '--h': h, ...style };
  if (!float) {
    vars.zIndex = z;
    if (r) vars['--r'] = `${r}deg`;
    return <Tag className={`os-el ${className}`} style={vars} {...rest}>{children}</Tag>;
  }
  const seed = Math.abs(Math.round((x ?? 0) * 7 + (y ?? 0) * 13)) % 97;
  const wrap = { '--x': x, '--y': y, zIndex: z, '--fa': float === true ? 7 : float, '--pd': depth, '--ft': `${2.3 + (seed % 13) / 10}s`, '--fdl': `${-(seed % 31) / 10}s` };
  if (r) wrap['--r'] = `${r}deg`;
  return (
    <div className="os-fl" style={wrap}>
      <Tag className={`os-el ${className}`} style={vars} {...rest}>{children}</Tag>
    </div>
  );
}

export function Deco({ n, d = 1, className = '', ...pos }) {
  return (
    <El {...pos} className={`os-deco ${className}`} style={{ '--d': d }} aria-hidden="true" data-anim="deco">
      <img loading="lazy" decoding="async" src={Y(n)} alt="" draggable="false" />
    </El>
  );
}

// Pixel script capital from the template, then the rest in thin uppercase. The text
// tucks into the capital's flourish, so it needs the capital's shape (width / height).
const CAP_AR = { A: 1.48, B: 1.43, C: 0.82, F: 1.42, H: 1.69, M: 1.67, P: 1.24, R: 1.29, W: 2, i: 0.72 };
export function Title({ cap, lines, label, color, size = 120, ...pos }) {
  const ar = CAP_AR[cap.split('-')[1]] ?? 1.4;
  return (
    <El {...pos} as="h3" className="os-title" style={{ '--c': color, '--fs': size, '--ar': ar, '--len': Math.max(...lines.map((t) => t.length)) }} data-anim="title">
      <span className="sr-only">{label}</span>
      <img loading="lazy" className="os-title__cap" src={Y(cap)} alt="" aria-hidden="true" draggable="false" />
      <span className="os-title__text" aria-hidden="true">
        {lines.map((t) => <span key={t} className="os-title__line"><span>{t}</span></span>)}
      </span>
    </El>
  );
}

export function Bubble({ tone = 'green', tail = 'bl', children, ...pos }) {
  return <El float={6} depth={8} {...pos} className={`os-bubble os-bubble--${tone} os-tail--${tail}`} data-anim="pop"><p>{children}</p></El>;
}

export function Pill({ tone, children, cursor = 'hand', ...pos }) {
  return (
    <El float={5} depth={10} {...pos} className={`os-pill os-pill--${tone}`} data-anim="drop" data-click="">
      <span>{children}</span>
      {cursor && <img loading="lazy" className="os-pill__cursor" src={Y(cursor)} alt="" aria-hidden="true" draggable="false" />}
    </El>
  );
}

export function Photo({ src, alt, pos: objPos, fit, kind = 'frame', caption, ...pos }) {
  const style = {};
  if (objPos) style.objectPosition = objPos;
  if (fit) style.objectFit = fit;
  return (
    <El float={8} depth={12} {...pos} as="figure" className={`os-photo os-photo--${kind}${fit === 'contain' ? ' os-photo--contain' : ''}`} data-anim="rise" data-tilt="" data-drag="">
      <img src={src} alt={alt} loading="lazy" decoding="async" style={style} />
      {caption && <figcaption>{caption}</figcaption>}
    </El>
  );
}

// Win95 windows drawn with the template's own window pictures as 9-slice frames.
export function Win({ kind = 'bar', title, children, className = '', ...pos }) {
  return (
    <El float={4} depth={5} {...pos} className={`os-win os-win--${kind} ${className}`} data-anim="win" data-drag="">
      {title && <span className="os-win__title">{title}</span>}
      <div className="os-win__body">{children}</div>
    </El>
  );
}

export function Keywords({ words, tone = 'ink', ...pos }) {
  return (
    <El {...pos} className={`os-keys os-keys--${tone}`} data-anim="fade">
      <b>KEYWORDS:</b>
      <p>{words}</p>
    </El>
  );
}

export function LinkBtn({ href, children, ...pos }) {
  return (
    <El {...pos} className="os-link" data-anim="fade">
      <a className="w95-btn" href={href} target="_blank" rel="noreferrer">{children} ▸</a>
    </El>
  );
}

export function Page({ id, bg, className = '', children, art = true, ...rest }) {
  return (
    <div id={id} className={`os-page os-page--${bg} ${className}`} {...rest}>
      <div className="os-page__bg" aria-hidden="true"><img loading="lazy" decoding="async" src={Y(`bg-${bg}`)} alt="" draggable="false" /></div>
      {art ? <div className="os-art">{children}</div> : children}
    </div>
  );
}

// A pinned slideshow: the hand cursor clicks each slide's label pill and the next slide
// opens out of that click while the old one sinks back: as a growing circle, or with
// transition="window" as a small Win95 window (titled slide.file) that pops up and grows
// until it is the screen. A Win95 taskbar jumps between slides. Phones get the slides
// stacked, each assembling once.
//   slides: [{ id, bg, icon, task, file }]   render: (id) => the slide's artboard pieces
export function SlideShow({ slides: list, render, label, transition = 'circle' }) {
  const win = transition === 'window';
  const root = useRef(null);
  const st = useRef(null);
  const tlRef = useRef(null);

  const goSlide = (i) => {
    const s = st.current;
    const tl = tlRef.current;
    if (!s || !tl) { document.getElementById(list[i].id)?.scrollIntoView({ behavior: 'smooth' }); return; }
    const t = tl.labels[`s${i}`] + 0.5;
    scrollToY(s.start + (t / tl.duration()) * (s.end - s.start), { duration: 1.2 });
  };

  useEffect(() => addScrollResolver((id) => {
    const i = list.findIndex((s) => s.id === id);
    const s = st.current;
    const tl = tlRef.current;
    if (i < 0 || !s || !tl) return null;
    return s.start + ((tl.labels[`s${i}`] + 0.5) / tl.duration()) * (s.end - s.start);
  }), [list]);

  useGSAP(() => {
    const q = gsap.utils.selector(root);
    const slides = q('.os-slide');
    const mm = gsap.matchMedia();

    // Decorative icons bob while the show is on screen.
    if (!reducedMotion()) {
      const bobs = q('.os-deco img').map((el, i) => gsap.to(el, { y: i % 2 ? -10 : 10, rotation: i % 3 ? 6 : -6, duration: 1.8 + (i % 5) * 0.3, yoyo: true, repeat: -1, ease: 'sine.inOut' }));
      bobs.push(...q('.os-spin img').map((el) => gsap.to(el, { rotation: 360, duration: 1.6, repeat: -1, ease: 'steps(8)' })));
      playWhileVisible(root.current, bobs);
    }

    mm.add({ desk: DESK, motion: '(prefers-reduced-motion: no-preference)' }, (ctx) => {
      const { desk, motion } = ctx.conditions;
      if (!motion) return undefined;
      if (!desk) {
        slides.forEach((s) => {
          const tl = enterTimeline(s).pause();
          ScrollTrigger.create({ trigger: s, start: 'top 70%', once: true, onEnter: () => tl.play() });
        });
        return undefined;
      }

      root.current.classList.add('is-pinned');
      const stopPointer = pointerVars(root.current);
      const frames = q('.os-wframe');

      // Where each slide's label sits: the next slide opens out of it.
      const origin = (s) => {
        const pill = s.querySelector('[data-click]');
        if (!pill) return { x: innerWidth / 2, y: innerHeight / 2 };
        const p = offsetIn(pill, s);
        return { x: p.x + pill.offsetWidth * 0.8, y: p.y + pill.offsetHeight / 2 };
      };
      const R = () => Math.hypot(innerWidth, innerHeight) * 1.05;
      const tabs = q('.os-task__btn');

      gsap.set(slides.slice(1), { visibility: 'hidden' });
      const tl = gsap.timeline({ defaults: { ease: 'none' } });
      // The first slide arrives with the page, before the pin.
      gsap.fromTo(enterTimeline(slides[0]).pause(), { progress: 0 }, {
        progress: 1, ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top 85%', end: 'top 15%', scrub: 0.8 },
      });
      slides.forEach((s, i) => {
        tl.addLabel(`s${i}`).call(() => tabs.forEach((t, k) => t.setAttribute('aria-current', k === i)), null, '<');
        tl.to({}, { duration: 1 });
        const next = slides[i + 1];
        if (!next) return;
        const o = origin(s);
        const hand = s.querySelector('[data-click] .os-pill__cursor');
        if (hand) tl.to(hand, { scale: 0.8, x: -4, y: 4, duration: 0.07, yoyo: true, repeat: 1, ease: 'power1.inOut' });
        if (win) {
          // The closed window sits around the click, kept inside the screen.
          const box = () => {
            const p = origin(s);
            const W = innerWidth * 0.36;
            const H = innerHeight * 0.42;
            const cx = gsap.utils.clamp(W / 2 + 16, innerWidth - W / 2 - 16, p.x);
            const cy = gsap.utils.clamp(H / 2 + 56, innerHeight - H / 2 - 60, p.y);
            return { l: cx - W / 2, r: innerWidth - cx - W / 2, t: cy - H / 2, b: innerHeight - cy - H / 2, cx, cy };
          };
          const pair = [next, frames[i + 1]];
          tl.set(pair, {
            visibility: 'visible', '--p': 0,
            '--l': () => `${box().l}px`, '--r': () => `${box().r}px`, '--t': () => `${box().t}px`, '--b': () => `${box().b}px`,
            transformOrigin: () => `${box().cx}px ${box().cy}px`,
          })
            .fromTo(pair, { scale: 0.5, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.22, ease: 'back.out(1.6)' })
            .fromTo(next.querySelector('.os-page__bg'), { scale: 1.45 }, { scale: 1, duration: 0.9 }, '<')
            .fromTo(pair, { '--p': 0 }, { '--p': 1, duration: 0.62, ease: 'power2.inOut', immediateRender: false }, '>0.04')
            .to(s.querySelector('.os-art'), { scale: 0.93, duration: 0.62, ease: 'power2.inOut', transformOrigin: `${o.x}px ${o.y}px` }, '<')
            .to(s.querySelector('.os-slide__shade'), { opacity: 0.6, duration: 0.62 }, '<')
            .add(enterTimeline(next), '<0.48')
            .set([s, frames[i]], { visibility: 'hidden' })
            .set(frames[i + 1], { visibility: 'hidden' });
          return;
        }
        tl.set(next, { visibility: 'visible' })
          .fromTo(next, { clipPath: () => { const p = origin(s); return `circle(0px at ${p.x}px ${p.y}px)`; } },
            { clipPath: () => { const p = origin(s); return `circle(${R()}px at ${p.x}px ${p.y}px)`; }, duration: 0.75, ease: 'power2.inOut' })
          .to(s.querySelector('.os-art'), { scale: 0.93, duration: 0.75, ease: 'power2.inOut', transformOrigin: `${o.x}px ${o.y}px` }, '<')
          .to(s.querySelector('.os-slide__shade'), { opacity: 0.6, duration: 0.75 }, '<')
          .add(enterTimeline(next), '<0.3')
          .set(s, { visibility: 'hidden' });
      });
      tl.call(() => tabs.forEach((t, k) => t.setAttribute('aria-current', k === slides.length - 1)));
      tlRef.current = tl;
      st.current = ScrollTrigger.create({
        trigger: root.current, start: 'top top', end: () => `+=${tl.duration() * innerHeight * 0.55}`,
        pin: true, scrub: 0.8, anticipatePin: 1, animation: tl, invalidateOnRefresh: true,
      });
      return () => {
        st.current = null; tlRef.current = null;
        root.current?.classList.remove('is-pinned');
        stopPointer();
      };
    });
  }, { scope: root });

  return (
    <div className={`os-show${win ? ' os-show--window' : ''}`} ref={root}>
      {list.map((s, i) => [
        <section key={s.id} id={s.id} className={`os-slide os-page os-page--${s.bg}`} style={{ zIndex: 2 * i + 1 }} aria-label={s.task}>
          <div className="os-page__bg" aria-hidden="true"><img loading="lazy" decoding="async" src={Y(`bg-${s.bg}`)} alt="" draggable="false" /></div>
          <div className="os-art">{render(s.id)}</div>
          <div className="os-slide__shade" aria-hidden="true" />
        </section>,
        win && <div key={`${s.id}-frame`} className="os-wframe" style={{ zIndex: 2 * i + 2 }} aria-hidden="true"><div className="os-wframe__box"><span>{s.file ?? `${s.task.toLowerCase().replace(/\W+/g, '_')}.exe`}</span></div></div>,
      ])}
      <nav className="os-task" aria-label={label}>
        <img loading="lazy" className="os-task__start" src={Y('start')} alt="" aria-hidden="true" />
        {list.map((s, i) => (
          <button key={s.id} type="button" className="os-task__btn" aria-current={i === 0} onClick={() => goSlide(i)}>
            <img loading="lazy" src={Y(s.icon)} alt="" aria-hidden="true" />{s.task}
          </button>
        ))}
      </nav>
    </div>
  );
}
