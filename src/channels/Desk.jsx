import { useEffect, useRef, useState } from 'react';
import { projects, skillAliases, skillCategories } from '@content';
import { A } from '../assets';
import { gsap, ScrollTrigger, useGSAP, reducedMotion, playWhileVisible, whenNear } from '../lib/motion';
import { goToChannel } from '../lib/nav';
import '../styles/desk.css';

// CH 03 About + CH 05 Skills: "Brainstorming Session" template: a meadow desktop with
// manila folders, browser windows and a beige computer (in real 3D). One component,
// rendered twice: <Desk part="about" /> and <Desk part="skills" />.

const projectsFor = (skill) => {
  const terms = skillAliases[skill];
  if (!terms) return [];
  return projects.filter((p) => p.id && terms.some((t) => `${p.title} ${p.tech_stack}`.includes(t)));
};
const usage = Object.fromEntries(skillCategories.flatMap((g) => g.skills).map((s) => [s, projectsFor(s)]));
const SKILL_COUNT = skillCategories.reduce((n, g) => n + g.skills.length, 0);

// Title in the template's style: a script capital, the rest thin with a mint-to-cyan gradient.
function DeskTitle({ children, sub, script }) {
  return (
    <header className="desk-title">
      {script && <span className="desk-title__script" aria-hidden="true">{script}</span>}
      <h2>{children}</h2>
      {sub && <p>{sub}</p>}
    </header>
  );
}

const STARS = Array.from({ length: 14 }, (_, i) => ({
  left: (i * 37) % 100, top: (i * 53) % 100, size: 40 + ((i * 29) % 70), depth: 0.2 + ((i * 7) % 10) / 10,
}));

const POLAROIDS = [
  { src: '/assets/images/profil-tengah.webp', rot: -8, pos: { left: '8%', top: '10%' } },
  { src: '/assets/images/about/curly.webp', focus: '50% 28%', rot: 6, pos: { left: '44%', top: '30%' } },
  { src: '/assets/images/about/shades.webp', focus: '50% 22%', rot: -3, pos: { left: '12%', top: '56%' } },
];

const ABOUT_CARDS = [
  { h: 'Education', b: 'Universitas Brawijaya', s: "Bachelor's in Informatics Engineering (S1) • August 2024 - Present" },
  { h: 'Research Focus', b: 'NLP & Sequential Recommendation', s: 'Research Intern, Intelligent System Laboratory' },
  { h: 'Experience', b: 'PT. Finnet Indonesia & SAB Tour & Travel', s: 'Software Engineer Intern · Full-Stack Developer' },
];

const WINDOW_STYLES = ['xp', 'chrome', 'mac', 'xp', 'chrome'];
const STICKERS = [null, 'desk/pen', 'desk/bulb', 'desk/notebook', 'desk/megaphone'];

function Window({ kind, title, children, className = '', ...rest }) {
  return (
    <div className={`dwin dwin--${kind} ${className}`} {...rest}>
      <div className="dwin__bar" aria-hidden="true">
        {kind === 'xp' && <><span>{title}</span><i><b>_</b><b>□</b><b>×</b></i></>}
        {kind === 'chrome' && <><i className="dots"><b /><b /><b /></i><span className="url">alief://{title.toLowerCase().replace(/[^a-z]+/g, '-')}</span></>}
        {kind === 'mac' && <><i className="dots"><b /><b /><b /></i><span>{title}</span></>}
      </div>
      <div className="dwin__body">{children}</div>
    </div>
  );
}

function UsageDialog({ skill, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    gsap.fromTo(ref.current, { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.35, ease: 'back.out(2)' });
    ref.current.querySelector('button')?.focus();
  }, [skill]);
  const list = usage[skill] ?? [];
  return (
    <div className="msg" ref={ref} role="dialog" aria-label={`Projects that use ${skill}`}>
      <div className="msg__bar"><span>Message</span><button type="button" onClick={onClose} aria-label="Close">×</button></div>
      <div className="msg__body">
        <span className="msg__icon" aria-hidden="true">!</span>
        <div>
          <p><b>{skill}</b> is used in {list.length} project{list.length === 1 ? '' : 's'}:</p>
          <ul>{list.map((p) => <li key={p.id}><a href={`#${p.id}`} onClick={(e) => { e.preventDefault(); onClose(); goToChannel(p.id); }}>{p.short || p.title} ▸</a></li>)}</ul>
        </div>
      </div>
      <div className="msg__btns"><button type="button" onClick={onClose}>OK</button></div>
    </div>
  );
}

export default function Desk({ part }) {
  const root = useRef(null);
  const pcBox = useRef(null);
  const pcApi = useRef(null);
  const activeCat = useRef(0);
  const [openSkill, setOpenSkill] = useState(null);

  // 3D computer, loaded once the fonts are in (its screen is drawn with VT323).
  useEffect(() => {
    if (part !== 'skills') return undefined;
    let api;
    let cancelled = false;
    const stop = whenNear(pcBox.current, () => (document.fonts?.load('32px VT323') ?? Promise.resolve()).then(() => import('../three/RetroComputer.js')).then(({ mountRetroComputer }) => {
      if (cancelled || !pcBox.current) return;
      api = mountRetroComputer(pcBox.current);
      pcApi.current = api;
      if (import.meta.env.DEV) window.__pc = api;
      const g = skillCategories[activeCat.current];
      api.setScreen({ title: `C:\\SKILLS\\${g.category.toUpperCase()}`, lines: g.skills });
    }), { screens: 2, warm: true });
    return () => { cancelled = true; stop(); api?.dispose(); pcApi.current = null; };
  }, [part]);

  useGSAP(() => {
    const q = gsap.utils.selector(root);
    const about = part === 'about';
    // Screen follows the window in view.
    if (!about) q('.dwin[data-cat]').forEach((win) => {
      ScrollTrigger.create({
        trigger: win, start: 'top 60%', end: 'bottom 40%',
        onToggle: (s) => {
          if (!s.isActive) return;
          activeCat.current = Number(win.dataset.cat);
          const g = skillCategories[activeCat.current];
          pcApi.current?.setScreen({ title: `C:\\SKILLS\\${g.category.toUpperCase()}`, lines: g.skills });
          q('.dwin[data-cat]').forEach((w) => w.classList.toggle('is-active', w === win));
        },
      });
    });
    if (!about) ScrollTrigger.create({
      trigger: q('#skills')[0], start: 'top bottom', end: 'bottom top',
      onUpdate: (s) => pcApi.current?.setTurn(-0.75 + s.progress * 1.5),
    });

    if (reducedMotion()) return;

    // Sky parallax and twinkling stars.
    gsap.to(q('.desk-sky__img'), { yPercent: -18, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } });
    const twinkles = [];
    q('.desk-star').forEach((s) => {
      gsap.to(s, { yPercent: -260 * Number(s.dataset.depth), ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } });
      twinkles.push(gsap.to(s, { opacity: 0.35, scale: 0.8, duration: gsap.utils.random(1.2, 2.6), yoyo: true, repeat: -1, ease: 'sine.inOut', delay: gsap.utils.random(0, 2) }));
    });

    playWhileVisible(root.current, twinkles);
    if (!about) {
      // Windows open like an OS would: from a point, with a little overshoot.
      q('.dwin[data-cat]').forEach((w, i) => {
        gsap.from(w, {
          scale: 0.4, opacity: 0, rotation: i % 2 ? 6 : -6, x: i % 2 ? 120 : -120, transformOrigin: i % 2 ? '100% 0%' : '0% 0%', ease: 'back.out(1.4)',
          scrollTrigger: { trigger: w, start: 'top 95%', end: 'top 55%', scrub: 1 },
        });
      });
      playWhileVisible(q('#skills')[0], q('.skill-sticker').map((s) => gsap.to(s, { rotation: '+=12', y: -14, duration: 2.4, yoyo: true, repeat: -1, ease: 'sine.inOut' })));
      gsap.from(q('.desk-loaded'), { scale: 0, rotation: -10, ease: 'back.out(2)', duration: 0.6, scrollTrigger: { trigger: q('.desk-loaded')[0], start: 'top 85%' } });
      return;
    }

    // The open folder flies in, then photos drop onto it and the paper writes itself.
    const mm = gsap.matchMedia();
    const dropIn = (tl, at) => tl
      .from(q('.polaroid'), { y: -420, x: () => gsap.utils.random(-200, 200), rotation: () => gsap.utils.random(-50, 50), opacity: 0, stagger: 0.12, ease: 'back.out(1.2)' }, at)
      .from(q('.folder__clip'), { y: -200, rotation: 40, opacity: 0, ease: 'back.out(2)' }, at + 0.25)
      .from(q('.folder__paper > *'), { y: 30, opacity: 0, stagger: 0.08 }, at + 0.1);
    // Desktop: the folder lands in the middle of the screen and stays there until every
    // photo has dropped and the text is written, then the page moves on.
    mm.add('(min-width: 901px) and (min-height: 560px)', () => {
      const wrap = q('.folder-wrap')[0];
      gsap.from(q('.folder'), {
        rotationX: 62, rotationZ: -14, y: 260, scale: 0.75, transformOrigin: '50% 100%', ease: 'power3.out',
        scrollTrigger: { trigger: wrap, start: 'top 95%', end: 'center center', scrub: 1 },
      });
      const tl = gsap.timeline({ scrollTrigger: { trigger: wrap, start: 'center center', end: '+=110%', pin: true, scrub: 1, anticipatePin: 1 } });
      dropIn(tl, 0).to({}, { duration: 0.35 });
    });
    mm.add('(max-width: 900px), (max-height: 559px)', () => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: q('.folder')[0], start: 'top 85%', end: 'top 20%', scrub: 1 } });
      tl.from(q('.folder'), { rotationX: 62, rotationZ: -14, y: 260, scale: 0.75, transformOrigin: '50% 100%', ease: 'power3.out' });
      dropIn(tl, 0.25);
    });

    gsap.from(q('.tabcard'), {
      y: 220, rotationX: -70, rotation: (i) => [-9, 4, -5][i], opacity: 0, transformOrigin: '50% 100%', stagger: 0.15, ease: 'back.out(1.3)',
      scrollTrigger: { trigger: q('.tabcards')[0], start: 'top 90%', end: 'top 45%', scrub: 1 },
    });
  }, { scope: root, dependencies: [part] });

  return (
    <div className={`desk desk--${part}`} ref={root}>
      <div className="desk-sky" aria-hidden="true">
        <img loading="lazy" decoding="async" className="desk-sky__img" src={A['desk/meadow']} alt="" />
        {STARS.map((s, i) => (
          <img loading="lazy" decoding="async" key={i} className="desk-star" data-depth={s.depth} src={A['desk/star']} alt=""
            style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.size }} />
        ))}
        <img loading="lazy" decoding="async" className="desk-halftone" src={A['desk/halftone']} alt="" />
      </div>

      {part === 'about' && <section id="about" className="channel desk-sec">
        <DeskTitle script="hello there" sub="Informatics Engineering student at Universitas Brawijaya.">About Me</DeskTitle>
        <div className="folder-wrap">
          <div className="folder">
            <img loading="lazy" decoding="async" className="folder__img" src={A['desk/folder-open']} alt="" draggable="false" />
            <div className="folder__left">
              {POLAROIDS.map((p) => (
                <figure key={p.src} className="polaroid" style={{ ...p.pos, '--rot': `${p.rot}deg` }}>
                  <img loading="lazy" decoding="async" src={p.src} alt="Rusdiansyah Alief Prasetya" style={p.focus && { objectPosition: p.focus }} />
                </figure>
              ))}
            </div>
            <img loading="lazy" decoding="async" className="folder__clip" src={A['desk/binder-black']} alt="" draggable="false" />
            <div className="folder__paper">
              <p className="folder__label">introduction.txt</p>
              <p>I'm a <strong>dynamic learner</strong> with a passion for continuous learning and exploring the latest technological developments.</p>
              <p>I'm highly motivated by the power of <strong>collaboration</strong> and enjoy driving teams to create new initiatives. For me, working together is not only about reaching targets, but also about discovering potential and creating unexpected positive impact.</p>
            </div>
          </div>
        </div>
        <div className="tabcards">
          {ABOUT_CARDS.map((c) => (
            <article key={c.h} className="tabcard" style={{ backgroundImage: `url(${A['desk/folder']})` }}>
              <h3>{c.h}</h3>
              <p className="tabcard__b">{c.b}</p>
              <p className="tabcard__s">{c.s}</p>
            </article>
          ))}
        </div>
      </section>}

      {part === 'skills' && <section id="skills" className="channel desk-sec">
        <DeskTitle script="my toolbox" sub="Programming, frameworks, systems design, AI & security, and soft skills.">Skills & Technical Stacks</DeskTitle>
        <div className="skills">
          <div className="skills__pc">
            <div className="skills__pc-canvas" ref={pcBox} role="img" aria-label="3D model of a retro computer whose screen lists the skills of the category in view" />
            <p className="skills__hint">move your mouse to turn it · the screen follows the window you're reading</p>
          </div>
          <div className="skills__wins">
            {skillCategories.map((g, i) => (
              <div key={g.category} className="skills__slot">
                {STICKERS[i] && <img loading="lazy" decoding="async" className={`skill-sticker skill-sticker--${i}`} src={A[STICKERS[i]]} alt="" />}
                <Window kind={WINDOW_STYLES[i]} title={g.category} data-cat={i}>
                  <h3>{g.category}</h3>
                  <ul className="chips">
                    {g.skills.map((s) => (
                      <li key={s}>
                        {usage[s].length ? (
                          <button type="button" className="chip chip--used" onClick={() => setOpenSkill(s)} aria-haspopup="dialog">{s}<sup>{usage[s].length}</sup></button>
                        ) : <span className="chip">{s}</span>}
                      </li>
                    ))}
                  </ul>
                </Window>
              </div>
            ))}
            <div className="desk-loaded msg msg--static" aria-hidden="true">
              <div className="msg__bar"><span>Message</span><span>×</span></div>
              <div className="msg__body"><span className="msg__icon">!</span><p>{SKILL_COUNT} skills in {skillCategories.length} categories. Skills with a number are used in that many projects: click one.</p></div>
            </div>
          </div>
        </div>
        {openSkill && <div className="msg-layer"><UsageDialog skill={openSkill} onClose={() => setOpenSkill(null)} /></div>}
      </section>}
    </div>
  );
}
