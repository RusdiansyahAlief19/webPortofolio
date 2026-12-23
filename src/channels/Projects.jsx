import { useEffect, useRef, useState } from 'react';
import { projects } from '@content';
import { A } from '../assets';
import { addScrollResolver, gsap, ScrollTrigger, SplitText, useGSAP, reducedMotion, scrollToY, whenNear, requestRefresh } from '../lib/motion';
import '../styles/cinema.css';

// CH 06: "Cinema" template: the curtain opens on a 3D theatre and every
// project plays on the big screen while you scroll. Phones get ticket cards.
const pad = (n) => String(n).padStart(2, '0');
const CURTAIN = 1;            // viewport heights spent opening the curtain
const PER = 0.75;             // viewport heights per project
const THEATRE_QUERY = '(min-width: 900px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)';

function Links({ p }) {
  return (
    <div className="cin-links">
      {p.link && <a className="ticket-btn" href={p.link} target="_blank" rel="noreferrer">{p.link_label || 'Live Demo'} ↗</a>}
      {p.github_link && <a className="ticket-btn ticket-btn--ghost" href={p.github_link} target="_blank" rel="noreferrer">GitHub Repo ↗</a>}
    </div>
  );
}

function Info({ p, i }) {
  return (
    <>
      <p className="cin-info__no">{pad(i + 1)}. <span>Now showing</span>{p.ai_label && <em>{p.ai_label}</em>}</p>
      <p className="cin-info__cat">{p.category}</p>
      <h3 className="cin-info__title">{p.title}</h3>
      <p className="cin-info__desc">{p.description}</p>
      <ul className="cin-info__tech">{p.tech_stack.split(',').map((t) => <li key={t}>{t.trim()}</li>)}</ul>
      <Links p={p} />
    </>
  );
}

function Theatre() {
  const root = useRef(null);
  const stage = useRef(null);
  const api = useRef(null);
  const st = useRef(null);
  const [idx, setIdx] = useState(0);
  const idxRef = useRef(0);
  const N = projects.length;
  const total = CURTAIN + N * PER;
  const c = CURTAIN / total;

  useEffect(() => {
    let cancelled = false;
    let mounted;
    const stop = whenNear(stage.current, () => (document.fonts?.load('150px Gloock') ?? Promise.resolve())
      .then(() => import('../three/Cinema.js'))
      .then(({ mountCinema }) => (cancelled ? null : mountCinema(stage.current, projects)))
      .then((a) => {
        if (!a) return;
        if (cancelled) { a.dispose(); return; }
        mounted = a;
        api.current = a;
        a.show(idxRef.current);
      }), { screens: 2, warm: true });
    return () => { cancelled = true; stop(); mounted?.dispose(); api.current = null; };
  }, []);

  // A project id (from AI focus or a skill) resolves to its moment in the pin.
  useEffect(() => addScrollResolver((id) => {
    const i = projects.findIndex((p) => p.id === id);
    if (i < 0 || !st.current) return null;
    return st.current.start + (c + ((i + 0.5) / N) * (1 - c)) * (st.current.end - st.current.start);
  }), [N, c]);

  useGSAP(() => {
    const q = gsap.utils.selector(root);
    const title = SplitText.create(q('.cin-curtain__title'), { type: 'chars' });
    const open = gsap.timeline({ paused: true, defaults: { ease: 'none' } })
      .to(q('.cin-curtain__half--l'), { xPercent: -100, skewY: -2, scaleX: 0.75, transformOrigin: '0% 50%' }, 0)
      .to(q('.cin-curtain__half--r'), { xPercent: 100, skewY: 2, scaleX: 0.75, transformOrigin: '100% 50%' }, 0)
      .fromTo(title.chars, { yPercent: 0, opacity: 1 }, { yPercent: -140, opacity: 0, stagger: 0.02, duration: 0.5, immediateRender: false }, 0)
      .fromTo(q('.cin-curtain__sub'), { opacity: 1, yPercent: 0 }, { opacity: 0, yPercent: -200, duration: 0.3, immediateRender: false }, 0)
      .fromTo(q('.cin-info, .cin-reel, .cin-count'), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.3 }, 0.7);

    const bar = q('.cin-reel__bar')[0];
    st.current = ScrollTrigger.create({
      trigger: root.current, start: 'top top', end: `+=${total * 100}%`, pin: q('.cin-pin')[0], anticipatePin: 1, scrub: true,
      snap: { snapTo: [0, ...projects.map((_, i) => c + ((i + 0.5) / N) * (1 - c))], inertia: false, duration: { min: 0.2, max: 0.6 }, delay: 0.08, ease: 'power2.inOut' },
      onUpdate: (s) => {
        open.progress(Math.min(1, s.progress / c));
        const k = Math.max(0, (s.progress - c) / (1 - c));
        api.current?.setProgress(k);
        const i = Math.min(N - 1, Math.floor(k * N));
        bar.style.transform = `scaleX(${k})`;
        if (i !== idxRef.current) {
          idxRef.current = i;
          setIdx(i);
          api.current?.show(i);
        }
      },
    });
    gsap.from(title.chars, { y: (i, el) => el.offsetHeight * 1.3, rotate: () => gsap.utils.random(-20, 20), stagger: 0.04, duration: 1, ease: 'back.out(1.6)', scrollTrigger: { trigger: root.current, start: 'top 70%' } });
    return () => title.revert();
  }, { scope: root });

  // Animate the info card whenever the film changes.
  useGSAP(() => {
    gsap.fromTo('.cin-info > *', { y: 28, opacity: 0, filter: 'blur(6px)' }, { y: 0, opacity: 1, filter: 'blur(0px)', duration: 0.55, stagger: 0.05, ease: 'power3.out' });
  }, { dependencies: [idx], scope: root });

  const jump = (i) => {
    const s = st.current;
    if (s) scrollToY(s.start + (c + ((i + 0.5) / N) * (1 - c)) * (s.end - s.start), { duration: 1.2 });
  };

  const p = projects[idx];
  return (
    <section id="projects" ref={root} className="channel cin">
      <div className="cin-pin">
        <div className="cin-stage" ref={stage} role="img" aria-label="3D movie theatre showing the selected project on the big screen" />
        <div className="cin-curtain" aria-hidden="true">
          <div className="cin-curtain__half cin-curtain__half--l" style={{ backgroundImage: `url(${A['cinema/curtain']})` }} />
          <div className="cin-curtain__half cin-curtain__half--r" style={{ backgroundImage: `url(${A['cinema/curtain']})` }} />
        </div>
        <div className="cin-curtain__copy">
          <p className="cin-curtain__sub">Featured Projects · {N} titles · scroll to roll the film</p>
          <h2 className="cin-curtain__title">Portfolio</h2>
          <p className="cin-curtain__sub">RAG systems, research reproduction, computer vision, and web platforms.</p>
        </div>

        <article className="cin-info" aria-live="polite">
          <Info p={p} i={idx} />
        </article>
        <p className="cin-count" aria-hidden="true"><b>{pad(idx + 1)}</b> / {pad(N)}</p>
        <nav className="cin-reel" aria-label="Choose a project">
          <div className="cin-reel__track">
            {projects.map((x, i) => (
              <button key={x.id} type="button" className={`cin-reel__frame${i === idx ? ' is-on' : ''}`} onClick={() => jump(i)} aria-label={`${i + 1}. ${x.short || x.title}`} aria-current={i === idx}>
                {x.image_path ? <img decoding="async" src={x.image_path} alt="" loading="lazy" /> : <span>{x.short}</span>}
              </button>
            ))}
          </div>
          <div className="cin-reel__progress"><div className="cin-reel__bar" /></div>
        </nav>
      </div>
    </section>
  );
}

function TicketList() {
  return (
    <section id="projects" className="channel cin cin--list">
      <header className="cin-list__head">
        <p>Now Showing · Featured Projects</p>
        <h2>Portfolio</h2>
        <p>RAG systems, research reproduction, computer vision, and web platforms.</p>
      </header>
      <div className="cin-list">
        {projects.map((p, i) => (
          <article key={p.id} id={p.id} className="ticket">
            <div className="ticket__img">
              {p.image_path
                ? <img decoding="async" src={p.image_path} alt={p.title} loading="lazy" className={p.image_fit === 'contain' ? 'is-contain' : ''} />
                : <div className="ticket__card"><b>{p.short}</b><span>{p.highlight}</span></div>}
            </div>
            <div className="ticket__body">
              <Info p={p} i={i} />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default function Projects() {
  const [theatre, setTheatre] = useState(() => window.matchMedia(THEATRE_QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(THEATRE_QUERY);
    const on = () => setTheatre(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  // Re-measure only when the layout really switches; the first measure happens on load.
  const shownLayout = useRef(theatre);
  useEffect(() => {
    if (shownLayout.current === theatre) return;
    shownLayout.current = theatre;
    requestRefresh();
  }, [theatre]);
  if (reducedMotion()) return <TicketList />;
  return theatre ? <Theatre /> : <TicketList />;
}
