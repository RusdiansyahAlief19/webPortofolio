import { useRef } from 'react';
import { education, experiences } from '@content';
import { A } from '../assets';
import { gsap, playWhileVisible, ScrollTrigger, scrollToY, SplitText, useGSAP } from '../lib/motion';
import { goToChannel } from '../lib/nav';
import Starburst from '../components/Starburst';
import Marquee from '../components/Marquee';
import '../styles/history.css';

// CH 07: "History of Computers" template, read sideways: one slide per chapter,
// oldest first, each laid out like a different slide of the deck.
const find = (list, re) => list.find((x) => re.test(`${x.organization} ${x.title} ${x.type}`));
const SMK = find(education, /SMK/);
const UB = find(education, /Brawijaya/);
const FINNET = find(experiences, /Finnet/);
const SAB = find(experiences, /SAB/);
const TA = find(experiences, /Teaching/);
const RES = find(experiences, /Research/);
const START = 2021, END = 2026;
const YEARS = ['2021', '2021', '2023', '2024', '2024', '2026', 'Lab', 'Next'];

function Next({ go, last }) {
  return <button type="button" className="hx-next" onClick={go}>{last ? 'Get in touch ▸' : 'Next Slide ▸'}</button>;
}
function Meta({ e }) {
  return <p className="hx-meta"><b>{e.type}</b>{e.period ? ` · ${e.period}` : ' · Undated'}</p>;
}

export default function History() {
  const root = useRef(null);
  const track = useRef(null);
  const st = useRef(null);
  const PANELS = 8;

  const goTo = (i) => {
    if (i >= PANELS) return goToChannel('contact');
    const s = st.current;
    if (!s) {
      root.current.querySelectorAll('.hx-panel')[i]?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    scrollToY(s.start + (i / (PANELS - 1)) * (s.end - s.start), { duration: 1.1 });
  };

  useGSAP(() => {
    const q = gsap.utils.selector(root);
    const splits = q('.hx-big').map((el) => SplitText.create(el, { type: 'chars,words' }));
    const mm = gsap.matchMedia();

    mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
      const dist = () => track.current.scrollWidth - window.innerWidth;
      const slide = gsap.to(track.current, { x: () => -dist(), ease: 'none' });
      const fill = q('.hx-ruler__fill')[0];
      const yearEl = q('.hx-ruler__year')[0];
      const skewTo = gsap.quickTo(q('.hx-panel__inner'), 'skewX', { duration: 0.35, ease: 'power3.out' });
      st.current = ScrollTrigger.create({
        trigger: root.current, start: 'top top', end: () => `+=${dist()}`, pin: q('.hx-pin')[0], scrub: 0.8, anticipatePin: 1,
        animation: slide, invalidateOnRefresh: true,
        snap: { snapTo: 1 / (PANELS - 1), inertia: false, duration: { min: 0.25, max: 0.7 }, delay: 0.1, ease: 'power2.inOut' },
        onUpdate: (s) => {
          fill.style.transform = `scaleX(${s.progress})`;
          const year = YEARS[Math.round(s.progress * (PANELS - 1))];
          if (yearEl.textContent !== year) yearEl.textContent = year;
          skewTo(gsap.utils.clamp(-4, 4, s.getVelocity() / -400));
        },
        onScrubComplete: () => skewTo(0),
      });

      q('.hx-panel').forEach((panel, i) => {
        const p = gsap.utils.selector(panel);
        const tl = gsap.timeline(i === 0
          ? { scrollTrigger: { trigger: root.current, start: 'top 60%' }, defaults: { duration: 0.9 } }
          : { scrollTrigger: { trigger: panel, containerAnimation: slide, start: 'left 90%', end: 'left 25%', scrub: 1 } });
        const chars = splits.filter((sp) => panel.contains(sp.elements[0])).flatMap((sp) => sp.chars);
        tl.from(chars, { yPercent: 120, rotate: () => gsap.utils.random(-20, 20), stagger: 0.012, ease: 'back.out(2)' }, 0)
          .from(p('.hx-pc'), { rotationY: -70, xPercent: 60, scale: 0.6, opacity: 0, ease: 'power3.out', transformPerspective: 900 }, 0)
          .from(p('.hx-band, .hx-navy'), { rotationX: -75, y: 120, opacity: 0, transformOrigin: '50% 0%', ease: 'power3.out', transformPerspective: 1000 }, 0.1)
          .from(p('.hx-burst'), { scale: 0, rotate: -240, ease: 'back.out(1.6)' }, 0.15)
          .from(p('.hx-photo'), { clipPath: 'inset(0 100% 0 0)', stagger: 0.1, ease: 'power2.inOut' }, 0.05);
      });
      return () => { st.current = null; };
    });

    mm.add('(max-width: 899px), (prefers-reduced-motion: reduce)', () => {
      q('.hx-panel').forEach((panel) => {
        gsap.from(panel.querySelectorAll('.hx-pc, .hx-band, .hx-navy, .hx-photo'), { y: 60, opacity: 0, stagger: 0.08, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: panel, start: 'top 80%' } });
      });
    });
    playWhileVisible(root.current, q('.hx-burst').map((b, i) => gsap.to(b, { rotate: i % 2 ? -360 : 360, duration: 26, ease: 'none', repeat: -1 })));
    return () => { mm.revert(); splits.forEach((s) => s.revert()); };
  }, { scope: root });

  return (
    <section id="experience" ref={root} className="channel hist hx">
      <div className="hx-pin">
        <div className="hx-ruler" aria-hidden="true">
          <span>{START}</span>
          <div className="hx-ruler__bar"><div className="hx-ruler__fill" /></div>
          <span>{END}</span>
          <b className="hx-ruler__year">{START}</b>
        </div>
        <div className="hx-track" ref={track}>

          {/* 0 · cover */}
          <article className="hx-panel hx-cover">
            <div className="hx-panel__inner">
              <h2 className="hx-big hx-cover__title">History of</h2>
              <div className="hx-cover__box hist-box"><span className="hx-big">Experience</span></div>
              <div className="hx-pc hx-cover__pc"><img decoding="async" src={A['history/pc-amstrad']} alt="" /></div>
              <div className="hx-navy hx-cover__navy">
                <p>From school labs to research labs</p>
                <Starburst className="hx-burst hx-burst--w" color="#fff" spikes={12} />
              </div>
              <p className="hx-cover__text">Education, internships, work, teaching and research, in the order they happened. Scroll down and the slides roll sideways.</p>
              <Next go={() => goTo(1)} />
            </div>
          </article>

          {/* 1 · SMK ("The Early Beginnings") */}
          <article className="hx-panel hx-early">
            <div className="hx-panel__inner">
              <div className="hx-early__head hist-box"><h3 className="hx-big">The early beginnings</h3></div>
              <div className="hx-navy hx-early__navy">
                <img decoding="async" className="hx-photo" src={A['history/keyboard']} alt="" />
                <Starburst className="hx-burst hx-burst--w hx-early__b1" color="#fff" spikes={12} />
                <div className="hx-early__copy">
                  <Meta e={SMK} />
                  <h4>{SMK.title} · {SMK.organization}</h4>
                  <p>{SMK.description}</p>
                </div>
                <Starburst className="hx-burst hx-burst--w hx-early__b2" color="#fff" spikes={12} />
              </div>
              <Next go={() => goTo(2)} />
            </div>
          </article>

          {/* 2 · Finnet ("The First Electronic Computers") */}
          <article className="hx-panel hx-first">
            <div className="hx-panel__inner">
              <div className="hx-first__head hist-box">
                <Meta e={FINNET} />
                <h3 className="hx-big">{FINNET.title}</h3>
                <p className="hx-first__org"><Starburst className="hx-burst" spikes={12} /> {FINNET.organization} <Starburst className="hx-burst" spikes={12} /></p>
              </div>
              <div className="hx-navy hx-first__cols">
                <div><h4>01 · React.js</h4><p>Web interfaces that digitized internal manual workflows.</p></div>
                <div><h4>02 · Go (Golang)</h4><p>Backend modules for web feature data processing.</p></div>
                <div><h4>03 · Docker</h4><p>Development environments for consistent deployments, in an Agile/Scrum team with Git.</p></div>
              </div>
              <Next go={() => goTo(3)} />
            </div>
          </article>

          {/* 3 · UB ("Mechanical Computers") */}
          <article className="hx-panel hx-mech">
            <div className="hx-panel__inner">
              <div className="hx-mech__copy">
                <Meta e={UB} />
                <h3 className="hx-big">Informatics Engineering</h3>
                <h4>{UB.title}</h4>
                <p className="hx-mech__org">{UB.organization}</p>
                <p>{UB.description}</p>
                <Next go={() => goTo(4)} />
              </div>
              <div className="hx-pc hx-mech__pc">
                <Starburst className="hx-burst hx-mech__burst" spikes={20} inner={0.5} />
                <img decoding="async" src={A['history/crt-tower']} alt="" />
              </div>
              <div className="hx-band"><Marquee items={['Brawijaya', 'BACHELOR OF INFORMATICS ENGINEERING', 'Malang', 'SOFTWARE ENGINEERING · DSA · SAD · NETWORKS']} /></div>
            </div>
          </article>

          {/* 4 · SAB ("The Rise of Personal Computers") */}
          <article className="hx-panel hx-rise">
            <div className="hx-panel__inner">
              <h3 className="hx-big">Full-Stack Developer &amp; IT Support</h3>
              <div className="hx-rise__row">
                <div className="hx-rise__copy">
                  <Meta e={SAB} />
                  <p className="hx-rise__org">{SAB.organization}</p>
                  <p>{SAB.description}</p>
                  <Next go={() => goTo(5)} />
                </div>
                <div className="hx-pc hx-rise__pc1"><Starburst className="hx-burst" spikes={16} /><img decoding="async" src={A['history/pc-small']} alt="" /></div>
                <div className="hx-pc hx-rise__pc2"><Starburst className="hx-burst" spikes={16} /><img decoding="async" src={A['history/pc-portable']} alt="" /></div>
              </div>
              <div className="hx-band"><Marquee items={['SAB Tour & Travel', 'BOOKING PORTAL · TOUR CATALOG · FINANCE RECORDS', 'Cloud', 'SERVERS · DEPLOYMENTS · DOMAINS']} /></div>
            </div>
          </article>

          {/* 5 · TA ("The Internet Era") */}
          <article className="hx-panel hx-net">
            <div className="hx-panel__inner">
              <div className="hx-net__photos">
                <img decoding="async" className="hx-photo" src={A['history/laptop-typing']} alt="" />
                <img decoding="async" className="hx-photo" src={A['history/laptop-hands']} alt="" />
                <img decoding="async" className="hx-photo" src={A['history/keyboard']} alt="" />
              </div>
              <div className="hx-band"><Marquee items={['Teaching', 'SDLC · ERD · FIGMA PROTOTYPES', 'Mentoring', 'SYSTEMS ANALYSIS AND DESIGN']} /></div>
              <div className="hx-navy hx-net__navy">
                <div className="hx-net__title"><Starburst className="hx-burst hx-burst--w" color="#fff" spikes={12} /><h3 className="hx-big">Teaching Assistant</h3><Starburst className="hx-burst hx-burst--w" color="#fff" spikes={12} /></div>
                <Meta e={TA} />
                <p className="hx-net__org">{TA.title.split(':')[1]?.trim()} · {TA.organization}</p>
                <p>{TA.description}</p>
              </div>
              <Next go={() => goTo(6)} />
            </div>
          </article>

          {/* 6 · Research ("Modern Computers") */}
          <article className="hx-panel hx-modern">
            <div className="hx-panel__inner">
              <div className="hx-modern__top">
                <img decoding="async" className="hx-photo" src={A['history/server-room']} alt="" />
                <div className="hx-navy hx-modern__navy">
                  <p className="hx-modern__lead">Research Intern</p>
                  <p className="hx-modern__sub">NLP &amp; Sequential Recommendation</p>
                  <Starburst className="hx-burst hx-burst--w" color="#fff" spikes={12} />
                </div>
              </div>
              <div className="hx-modern__bottom hist-box">
                <h3 className="hx-big">Modern research</h3>
                <div>
                  <Meta e={RES} />
                  <p className="hx-modern__org">{RES.organization}</p>
                  <p>{RES.description}</p>
                  <Next go={() => goTo(7)} />
                </div>
              </div>
            </div>
          </article>

          {/* 7 · next ("The Future of Computing") */}
          <article className="hx-panel hx-future">
            <div className="hx-panel__inner">
              <div className="hx-future__box hist-box"><Starburst className="hx-burst" spikes={12} /><span>Next chapter</span><Starburst className="hx-burst" spikes={12} /></div>
              <div className="hx-navy hx-future__navy">
                <h4>Endless possibilities ahead</h4>
                <p>Open to internship opportunities in AI / Machine Learning, discussions on sequential recommendation &amp; RAG research, and collaboration on system development.</p>
                <Next go={() => goTo(8)} last />
              </div>
              <div className="hx-pc hx-future__pc"><Starburst className="hx-burst hx-future__burst" spikes={20} inner={0.5} /><img decoding="async" src={A['history/crt-cd']} alt="" /></div>
              <h3 className="hx-big hx-future__title">The future of computing</h3>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
