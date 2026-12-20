import { useRef } from 'react';
import { aiFocus } from '@content';
import { A } from '../assets';
import { gsap, playWhileVisible, SplitText, useGSAP, reducedMotion } from '../lib/motion';
import { goToChannel } from '../lib/nav';
import Starburst from '../components/Starburst';
import Marquee from '../components/Marquee';
import '../styles/history.css';

// Screen boxes measured on each halftone computer (percent of the image).
const PCS = {
  rag: { src: A['history/pc-terminal'], screen: { left: 21, top: 9, width: 53, height: 33 } },
  log: { src: A['history/pc-ibm'], screen: { left: 28, top: 10.5, width: 40, height: 35 } },
  hand: { src: A['history/mac'], screen: { left: 20, top: 12.5, width: 31, height: 30 } },
};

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
                <img decoding="async" src={pc.src} alt="" draggable="false" />
                <div className="ai__screen" style={{ left: `${pc.screen.left}%`, top: `${pc.screen.top}%`, width: `${pc.screen.width}%`, height: `${pc.screen.height}%` }}>
                  <Screen />
                </div>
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
