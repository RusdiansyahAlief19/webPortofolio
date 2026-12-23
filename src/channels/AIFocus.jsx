import { useLayoutEffect, useRef } from 'react';
import { aiFocus } from '@content';
import { A } from '../assets';
import { gsap, playWhileVisible, SplitText, useGSAP, reducedMotion } from '../lib/motion';
import { goToChannel } from '../lib/nav';
import Starburst from '../components/Starburst';
import Marquee from '../components/Marquee';
import '../styles/history.css';

// The four corners of each computer's glass (top-left, top-right, bottom-right,
// bottom-left), measured on the halftone pictures in percent of the image. The
// monitors are photographed at an angle, so each screen is stretched onto its
// corners with a perspective transform and leans exactly like its monitor.
// w, h: the picture's own size, so its space is kept while it is still loading (a jump
// down the page would otherwise land short when it arrives).
const PCS = {
  rag: { src: A['history/pc-terminal'], w: 822, h: 958, quad: [[19.7, 7.43], [76.53, 7.53], [76.53, 43.81], [19.7, 43.81]] },
  log: { src: A['history/pc-ibm'], w: 840, h: 746, quad: [[26.6, 12.3], [67.92, 9.16], [68.46, 44.16], [27.62, 48.29]] },
  hand: { src: A['history/mac'], w: 859, h: 747, quad: [[18.54, 14.06], [51.39, 10.85], [51.96, 41.08], [19.65, 45.1]] },
};

// CSS matrix3d that maps a w x h box onto the quad p (pixels), corners in the
// order top-left, top-right, bottom-right, bottom-left.
function quadMatrix(w, h, p) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = p;
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3;
  const dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
  const den = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / den;
  const k = (dx1 * dy3 - dx3 * dy1) / den;
  const a = x1 - x0 + g * x1, b = x3 - x0 + k * x3;
  const d = y1 - y0 + g * y1, e = y3 - y0 + k * y3;
  return `matrix3d(${[a / w, d / w, 0, g / w, b / h, e / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1].join(',')})`;
}

// A screen glued onto its monitor's glass. Re-fits whenever the picture resizes.
function CrtScreen({ quad, children }) {
  const el = useRef(null);
  useLayoutEffect(() => {
    const screen = el.current;
    const pc = screen.parentElement;
    const fit = () => {
      const { offsetWidth: W, offsetHeight: H } = pc;
      if (!W || !H) return;
      const p = quad.map(([x, y]) => [(x / 100) * W, (y / 100) * H]);
      const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
      const w = (len(p[0], p[1]) + len(p[3], p[2])) / 2;
      const h = (len(p[0], p[3]) + len(p[1], p[2])) / 2;
      screen.style.width = `${w}px`;
      screen.style.height = `${h}px`;
      screen.style.transform = quadMatrix(w, h, p);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(pc);
    return () => ro.disconnect();
  }, [quad]);
  return <div ref={el} className="ai__screen">{children}</div>;
}

function RagScreen() {
  return (
    <pre className="crt-text">
      <span>&gt; query</span>
      <span>├ BM25  ▸ keywords</span>
      <span>├ FAISS ▸ vectors</span>
      <span>├ RRF   ▸ fuse</span>
      <span>└ LLM   ▸ answer_</span>
    </pre>
  );
}
function LogScreen() {
  return (
    <pre className="crt-text">
      <span>BSARec · AAAI 2024</span>
      <span>[✓] reproduce</span>
      <span>[✓] multi-seed audit</span>
      <span>[✓] HR@K · NDCG@K</span>
      <span>[✓] ablation_</span>
    </pre>
  );
}
// MediaPipe's 21 hand landmarks and the bones between them.
const HAND = [[50, 92], [36, 82], [26, 70], [19, 59], [12, 50], [37, 52], [34, 36], [32, 26], [31, 16], [48, 50], [48, 32], [48, 21], [48, 10], [58, 52], [60, 36], [61, 26], [62, 17], [67, 57], [71, 45], [73, 37], [75, 29]];
const BONES = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12], [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [0, 17], [17, 18], [18, 19], [19, 20]];
function HandScreen() {
  return (
    <svg className="crt-hand" viewBox="0 0 100 100" aria-hidden="true">
      {BONES.map(([a, b], i) => <line key={i} x1={HAND[a][0]} y1={HAND[a][1]} x2={HAND[b][0]} y2={HAND[b][1]} />)}
      {HAND.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2.6" />)}
    </svg>
  );
}
const SCREENS = { rag: RagScreen, log: LogScreen, hand: HandScreen };

export default function AIFocus() {
  const root = useRef(null);

  useGSAP(() => {
    const q = gsap.utils.selector(root);
    const split = SplitText.create(q('.ai__title'), { type: 'chars' });
    if (reducedMotion()) return () => split.revert();

    gsap.from(split.chars, {
      yPercent: 110, rotate: () => gsap.utils.random(-14, 14), duration: 0.9, ease: 'back.out(1.7)', stagger: 0.05,
      scrollTrigger: { trigger: q('.ai__titlebox')[0], start: 'top 80%' },
    });
    gsap.to(q('.ai__head .burst-svg'), { rotate: 360, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: 1 } });

    q('.ai__col').forEach((col, i) => {
      const pc = col.querySelector('.ai__pc');
      const band = col.querySelector('.ai__band');
      const tl = gsap.timeline({ scrollTrigger: { trigger: col, start: 'top 92%', end: 'top 30%', scrub: 1 } });
      tl.from(band, { rotationX: -80, y: 140, opacity: 0, transformOrigin: '50% 0%', ease: 'power3.out' }, 0)
        .from(pc, { y: 260, rotation: [-16, 12, -9][i], scale: 0.55, ease: 'back.out(1.3)' }, 0.05)
        .from(col.querySelector('.ai__burst'), { scale: 0, rotate: -180, ease: 'power2.out' }, 0.2);
      playWhileVisible(col, gsap.to(col.querySelector('.ai__burst'), { rotate: '+=360', duration: 22, ease: 'none', repeat: -1 }));
      // Each little screen plays its line-by-line boot when it comes into view.
      const lines = col.querySelectorAll('.crt-text span, .crt-hand line, .crt-hand circle');
      gsap.timeline({ repeat: -1, repeatDelay: 1.6, scrollTrigger: { trigger: col, start: 'top 70%', toggleActions: 'play pause resume pause' } })
        .from(lines, { opacity: 0, duration: 0.01, stagger: lines.length > 10 ? 0.06 : 0.45 })
        .to(lines, { opacity: 0.25, duration: 0.2, delay: 1.2 })
        .to(lines, { opacity: 1, duration: 0.2 });
    });
  }, { scope: root });

  return (
    <section id="ai-focus" ref={root} className="channel hist ai">
      <Marquee items={['AI Focus', 'RAG SYSTEMS', 'AI Focus', 'NLP & RECOMMENDER RESEARCH', 'AI Focus', 'COMPUTER VISION']} />
      <div className="ai__head">
        <div className="ai__titlebox hist-box">
          <Starburst className="burst-svg" spikes={14} />
          <h2 className="ai__title">AI Focus</h2>
          <Starburst className="burst-svg" spikes={14} />
        </div>
      </div>

      <div className="ai__grid">
        {aiFocus.map((item, i) => {
          const pc = PCS[item.visual];
          const Screen = SCREENS[item.visual];
          return (
            <article key={item.title} className="ai__col">
              <div className="ai__pc">
                <Starburst className="ai__burst" spikes={18} inner={0.55} />
                <img loading="lazy" decoding="async" src={pc.src} width={pc.w} height={pc.h} alt="" draggable="false" />
                <CrtScreen quad={pc.quad}><Screen /></CrtScreen>
              </div>
              <div className="ai__band">
                <h3><span>0{i + 1} ·</span> {item.title}</h3>
                <p>{item.text}</p>
                <div className="ai__links">
                  {item.links.map((l) => (
                    <a key={l.href} href={l.href} onClick={(e) => { e.preventDefault(); goToChannel(l.href.slice(1)); }}>{l.label} ▸</a>
                  ))}
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <Marquee reverse items={['Computer Vision', 'MEDIAPIPE · 21 HAND LANDMARKS', 'Recommender', 'BSARec · AAAI 2024', 'Retrieval', 'FAISS + BM25 + RRF']} />
    </section>
  );
}
