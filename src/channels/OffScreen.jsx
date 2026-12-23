import { useEffect, useRef } from 'react';
import { offScreen } from '@content';
import { gsap, playWhileVisible, reducedMotion, ScrollTrigger, useGSAP } from '../lib/motion';
import { goToChannel } from '../lib/nav';
import { DESK, FRAMES, livePieces, offsetIn, revealPages, Y } from '../lib/y2k';
import { Bubble, Deco, El, Keywords, LinkBtn, Page, Photo, Pill, SlideShow, Title, Win } from '../components/Y2K';
import Stickers3D from '../components/Stickers3D';

// CH 08: "Off Screen", built from the Y2K desktop template (Paint on a CRT, desktop
// icons, Win95 windows, speech bubbles, glitter stickers). Life outside code:
//   1. a desktop on a meadow; scrolling dives into the Paint canvas (you can draw on it)
//   2. "More than code" and "Core strengths" on the dotted paper the canvas turns into
//   3. one slide per activity; the hand cursor clicks each slide's label and the next
//      slide opens out of that click
//   4. "Ready to meet?" hands over to the contact channel
// Every slide is laid out on the template's own 1440 x 810 artboard. On phones the
// artboard becomes a column and the absolute positions are ignored.

const P = offScreen.photos;
const L = offScreen.links;

const PALETTE = [
  ['#000000', '#686868', '#660003', '#686a04', '#0e6b03', '#0d6967', '#000067', '#660067', '#68692b', '#062c2b', '#0b61fe', '#042867', '#2900fe', '#662a03'],
  ['#fefefe', '#afafaf', '#fb0007', '#ffff0b', '#22ff07', '#21fffe', '#0000fe', '#fb00fe', '#ffff68', '#22ff68', '#6dfffe', '#675ffe', '#fb0068', '#fc642c'],
];

// ---------- 1. the desktop ----------
const ICONS = [
  { n: 'ic-info', label: 'Podcast', to: 'os-podcast', c: '#ed1c24', x: 160, y: 50 },
  { n: 'ic-star', label: 'Ratna', to: 'os-ratna', c: '#0cd828', x: 60, y: 235 },
  { n: 'ic-folder', label: 'KKN Suru', to: 'os-kkn', c: '#fdff00', x: 170, y: 415 },
  { n: 'ic-star-select', label: 'Volunteer', to: 'os-volunteer', c: '#0cd828', x: 300, y: 600 },
  { n: 'ic-cd', label: 'Band', to: 'os-band', c: '#ff3efe', x: 60, y: 600 },
  { n: 'ic-floppy', label: 'Staff Muda', to: 'os-lead', c: '#0083ff', x: 1180, y: 70 },
  { n: 'ic-font', label: 'My Class', to: 'os-class', c: '#ff4f00', x: 1290, y: 270 },
  { n: 'ic-select', label: 'Mentor', to: 'os-mentor', c: '#fdff00', x: 1150, y: 470 },
  { n: 'ic-mail', label: 'Contact', to: 'contact', c: '#ff8dfe', x: 1300, y: 460 },
];
const WORD = [
  ['O', 'pink'], ['F', 'blue'], ['F', 'orange'], ['S', 'blue'], ['C', 'pink'], ['R', 'red'], ['E', 'green'], ['E', 'orange'], ['N', 'blue'],
];

function Desktop({ goTo }) {
  const root = useRef(null);
  const art = useRef(null);
  const mon = useRef(null);
  const box = useRef(null);
  const cvs = useRef(null);
  const swatch = useRef(null);
  const brush = useRef('#fb0007');

  // The Paint canvas really draws (mouse only: on touch screens a finger has to scroll).
  useEffect(() => {
    const c = cvs.current;
    if (!window.matchMedia('(pointer: fine)').matches) return undefined;
    const ctx = c.getContext('2d');
    let last = null;
    const fit = () => {
      const w = Math.max(1, Math.round(c.offsetWidth / 2));
      const h = Math.max(1, Math.round(c.offsetHeight / 2));
      if (c.width === w && c.height === h) return;
      c.width = w; c.height = h;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(c);
    const at = (e) => ({ x: (e.offsetX / c.offsetWidth) * c.width, y: (e.offsetY / c.offsetHeight) * c.height });
    const down = (e) => { c.setPointerCapture(e.pointerId); last = at(e); move(e); };
    const move = (e) => {
      if (!last) return;
      const p = at(e);
      ctx.strokeStyle = brush.current;
      ctx.lineWidth = Math.max(2, c.width / 140);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x + 0.01, p.y); ctx.stroke();
      last = p;
    };
    const up = () => { last = null; };
    c.addEventListener('pointerdown', down);
    c.addEventListener('pointermove', move);
    c.addEventListener('pointerup', up);
    c.addEventListener('pointercancel', up);
    root.current.classList.add('can-draw');
    return () => { ro.disconnect(); c.removeEventListener('pointerdown', down); c.removeEventListener('pointermove', move); c.removeEventListener('pointerup', up); c.removeEventListener('pointercancel', up); };
  }, []);

  const pick = (col) => { brush.current = col; if (swatch.current) swatch.current.style.background = col; };
  const clear = () => { const c = cvs.current; c.getContext('2d').clearRect(0, 0, c.width, c.height); };

  useGSAP(() => {
    const q = gsap.utils.selector(root);
    if (reducedMotion()) return;

    // Arrival: the word is stamped onto the canvas, icons and stickers pop onto the desktop.
    const intro = gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top 65%' } });
    intro.from(q('.os-word i'), { scale: 0, rotation: () => gsap.utils.random(-40, 40), opacity: 0, stagger: 0.07, duration: 0.55, ease: 'back.out(2.2)' })
      .from(q('.os-icon'), { scale: 0, y: 30, opacity: 0, stagger: 0.06, duration: 0.5, ease: 'back.out(2)' }, 0.15)
      .from(q('.os-mon__st'), { scale: 0, rotation: -90, opacity: 0, stagger: 0.05, duration: 0.7, ease: 'elastic.out(1, .6)' }, 0.3)
      .from(q('.os-mon__start'), { y: 20, opacity: 0, duration: 0.4 }, 0.6)
      .from(q('.os-mon__cursor'), { x: 120, y: 80, opacity: 0, duration: 0.8, ease: 'power3.out' }, 0.7);

    const floats = q('.os-mon__st img, .os-icon__badge').map((el, i) => gsap.to(el, {
      y: i % 2 ? -8 : 8, rotation: i % 3 ? 8 : -8, duration: 1.6 + (i % 4) * 0.4, yoyo: true, repeat: -1, ease: 'sine.inOut',
    }));
    playWhileVisible(root.current, floats);

    // Pointer: the monitor tilts in 3D and the desktop layers drift at different depths.
    let k = 1;
    let mx = 0;
    let my = 0;
    const rx = gsap.quickTo(mon.current, 'rotationX', { duration: 0.6, ease: 'power3.out' });
    const ry = gsap.quickTo(mon.current, 'rotationY', { duration: 0.6, ease: 'power3.out' });
    gsap.set(mon.current, { transformPerspective: 1400 });
    const apply = () => {
      rx(-my * 9 * k); ry(mx * 12 * k);
      root.current.style.setProperty('--mx', (mx * k).toFixed(3));
      root.current.style.setProperty('--my', (my * k).toFixed(3));
    };
    const onMove = (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; apply(); };
    const fine = window.matchMedia('(pointer: fine)').matches;
    if (fine) root.current.addEventListener('pointermove', onMove);

    // Scroll: dive into the Paint canvas until it is the page.
    const mm = gsap.matchMedia();
    mm.add(DESK, () => {
      const geo = { s: 1, x: 0, y: 0 };
      const measure = () => {
        const a = art.current;
        const b = box.current;
        const p = offsetIn(b, a);
        const ox = p.x + b.offsetWidth / 2;
        const oy = p.y + b.offsetHeight / 2;
        geo.s = Math.max(innerWidth / b.offsetWidth, innerHeight / b.offsetHeight) * 1.1;
        geo.x = innerWidth / 2 - (a.offsetLeft + ox);
        geo.y = innerHeight / 2 - (a.offsetTop + oy);
        a.style.transformOrigin = `${ox}px ${oy}px`;
      };
      measure();
      ScrollTrigger.addEventListener('refreshInit', measure);
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root.current, start: 'top top', end: '+=150%', pin: true, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true,
          onUpdate: (s) => { k = gsap.utils.clamp(0, 1, 1 - (s.progress - 0.15) / 0.3); apply(); },
        },
      });
      tl.to({}, { duration: 0.35 })
        .to(art.current, { scale: () => geo.s, x: () => geo.x, y: () => geo.y, duration: 1, ease: 'power3.in' })
        .to(q('.os-desk__bg'), { scale: 1.6, duration: 1, ease: 'power3.in' }, '<')
        .to(q('.os-icon'), { opacity: 0, duration: 0.4, ease: 'none' }, '<0.25')
        .to(q('.os-desk__paper'), { opacity: 1, duration: 0.2, ease: 'none' }, 1.15);
      return () => ScrollTrigger.removeEventListener('refreshInit', measure);
    });
    return () => root.current?.removeEventListener('pointermove', onMove);
  }, { scope: root });

  return (
    <div className="os-desk" ref={root}>
      <img loading="lazy" className="os-desk__bg" src={Y('bg-hills')} alt="" aria-hidden="true" decoding="async" />
      <div className="os-art os-desk__art" ref={art}>
        <h2 className="sr-only">Off Screen: life outside code</h2>
        {ICONS.map((ic, i) => (
          <El key={ic.n} x={ic.x} y={ic.y} w={110} float={9} depth={i % 2 ? 9 : 15} className="os-icon">
            <button type="button" onClick={() => goTo(ic.to)} aria-label={`Open ${ic.label}`}>
              <span className="os-icon__badge" style={{ background: ic.c }} aria-hidden="true">{i + 1}</span>
              <img loading="lazy" src={Y(ic.n)} alt="" draggable="false" />
              <span className="os-icon__label">{ic.label}</span>
            </button>
          </El>
        ))}
        <div className="os-mon" ref={mon}>
          <img loading="lazy" className="os-mon__img" src={Y('monitor')} alt="" aria-hidden="true" draggable="false" />
          <div className="os-mon__glass">
            <div className="os-paint">
              <div className="os-paint__box" ref={box}>
                <canvas ref={cvs} className="os-paint__canvas" aria-hidden="true" />
                <p className="os-word" aria-hidden="true">
                  {WORD.map(([ch, tone], i) => <i key={i} className={`os-word__${tone}${i === 3 ? ' os-word__br' : ''}`}>{ch}</i>)}
                </p>
              </div>
              <img loading="lazy" className="os-paint__img" src={Y('paint')} alt="" aria-hidden="true" draggable="false" />
              <span className="os-paint__title" aria-hidden="true">off_screen - Paint</span>
              <span className="os-paint__fg" ref={swatch} aria-hidden="true" />
              <div className="os-paint__palette" aria-hidden="true">
                {PALETTE.map((row, r) => row.map((col, i) => (
                  <button key={col} type="button" tabIndex={-1} className="os-paint__sw" style={{ '--i': i, '--r': r }} onClick={() => pick(col)} />
                )))}
              </div>
              <button type="button" tabIndex={-1} className="os-paint__eraser" onClick={clear} aria-hidden="true" title="Clear" />
              <span className="os-paint__status" aria-hidden="true">Pick a colour, then draw on the canvas.</span>
            </div>
          </div>
          <button type="button" className="os-mon__start" onClick={() => goTo('os-me')} aria-label="Start: scroll into the channel">
            <img loading="lazy" src={Y('start')} alt="" draggable="false" />
          </button>
          <img loading="lazy" className="os-mon__cursor" src={Y('cursor')} alt="" aria-hidden="true" draggable="false" />
          {[
            ['st-sparkle', 2, 2, 10], ['st-gem-green', 12.5, 4.5, 4.2], ['st-flower', 23, 2.5, 7.5], ['st-star', 86, 0, 11],
            ['st-gem-blue', 90.5, 11, 4.5], ['st-smileys', 4.6, 35, 3.4], ['st-burst', 3, 62, 10], ['st-frog', 74, 63, 10], ['st-starsmile', 85, 61, 8],
          ].map(([n, l, t, w]) => (
            <span key={n} className="os-mon__st" style={{ left: `${l}%`, top: `${t}%`, width: `${w}%` }} aria-hidden="true">
              <img loading="lazy" src={Y(n)} alt="" draggable="false" />
            </span>
          ))}
        </div>
      </div>
      <div className="os-desk__paper" aria-hidden="true" style={{ backgroundImage: `url(${Y('bg-paper')})` }} />
    </div>
  );
}

// ---------- 2. more than code + core strengths ----------
const ME_STICKERS = [
  { n: 'st-star', x: 570, y: 250, s: 100, r: -10 },
  { n: 'st-frog', x: 1365, y: 210, s: 110, r: 6 },
  { n: 'st-gem-green', x: 585, y: 700, s: 70, r: 12 },
  { n: 'st-flower', x: 1370, y: 690, s: 96, r: 0 },
  { n: 'st-burst', x: 600, y: 470, s: 70, r: -6 },
];
function MoreThanCode() {
  const [a, b, c] = offScreen.intro;
  return (
    <>
      <Page id="os-me" bg="paper" className="os-reveal">
        <Stickers3D set={ME_STICKERS} />
        <Photo src={P.cutout} alt="Rusdiansyah Alief Prasetya" kind="cutout" x={70} y={58} w={430} z={2} />
        <Pill tone="pink" x={80} y={330} r={-7} z={3} cursor={null}>Alief</Pill>
        <Pill tone="yellow" x={360} y={470} r={5} z={3} cursor={null}>Prasetya</Pill>
        <Title cap="L-M-red" lines={['ORE THAN', 'CODE']} label="More than code" color="#ed1c24" size={100} x={690} y={70} />
        <Bubble x={640} y={340} w={640} tail="none">{a}</Bubble>
        <Bubble x={640} y={470} w={640} tail="none">{b}</Bubble>
        <Bubble x={640} y={600} w={640} tail="none">{c}</Bubble>
        <Deco n="ic-pencil2" x={1300} y={330} w={80} d={18} />
        <Deco n="st-sparkle" x={560} y={60} w={110} d={26} />
      </Page>
      <Page id="os-core" bg="paper" className="os-reveal">
        <Title cap="L-C-blue" lines={['ORE STRENGTHS']} label="Core strengths" color="#1700d1" size={92} x={150} y={80} />
        <Win kind="glass" x={128} y={240} w={574} h={500} className="os-roles">
          <ul>
            {offScreen.roles.map((r, i) => (
              <li key={r.role}>
                <img loading="lazy" src={Y(['ic-pencil', 'ic-bucket', 'ic-dropper', 'ic-select', 'ic-cd', 'ic-star', 'ic-star-select', 'ic-font2'][i])} alt="" aria-hidden="true" />
                <span><mark>{r.role}</mark><small>{r.where}</small></span>
              </li>
            ))}
          </ul>
        </Win>
        <Win kind="glass" x={738} y={240} w={574} h={500} className="os-skills">
          <Pill tone="pink" x={170} y={8} z={2}>Core Skills</Pill>
          <ul>{offScreen.skills.map((s, i) => <li key={s} style={{ '--i': i }}>{s}</li>)}</ul>
        </Win>
        <Deco n="st-gem-blue" x={1180} y={120} w={70} d={20} />
        <Deco n="st-star" x={70} y={200} w={70} d={16} r={-10} />
      </Page>
    </>
  );
}

// ---------- 3. one slide per activity, 4. outro ----------
const SLIDES = [
  { id: 'os-podcast', bg: 'paper', icon: 'ic-info', task: 'Podcast' },
  { id: 'os-ratna', bg: 'meadow', icon: 'ic-star', task: 'Ratna' },
  { id: 'os-kkn', bg: 'glitter', icon: 'ic-folder', task: 'KKN Suru' },
  { id: 'os-volunteer', bg: 'paper', icon: 'ic-star-select', task: 'Volunteer' },
  { id: 'os-band', bg: 'sky', icon: 'ic-cd', task: 'Band' },
  { id: 'os-lead', bg: 'glitter', icon: 'ic-floppy', task: 'Staff Muda' },
  { id: 'os-mentor', bg: 'sky', icon: 'ic-select', task: 'Mentor' },
  { id: 'os-class', bg: 'paper', icon: 'ic-font', task: 'My Class' },
  { id: 'os-hello', bg: 'fjord', icon: 'ic-mail', task: 'Hello' },
];

function SlideContent({ id }) {
  switch (id) {
    case 'os-podcast': return (
      <>
        <Photo src={P.podcast} alt="Alief hosting the HMDTIF podcast" x={110} y={60} w={330} h={500} pos="50% 30%" r={-2} />
        <Pill tone="pink" x={150} y={590} z={3}>HMDTIF Podcast</Pill>
        <Bubble x={520} y={70} w={520}>MC and host of the HMDTIF FILKOM UB podcast, leading conversations with students and guests.</Bubble>
        <Bubble x={640} y={215} w={420} tail="br">Hosting taught me to listen closely, keep time and help every guest tell their story.</Bubble>
        <Keywords x={500} y={400} w={290} words="PODCAST HOST, MC, LIVE CONVERSATION, SCRIPTING, STUDENT MEDIA" />
        <LinkBtn x={500} y={560} href={L.podcast}>Watch on YouTube</LinkBtn>
        <Title cap="L-B-orange" lines={['EHIND', 'THE MIC']} label="Behind the mic" color="#ff4f00" size={88} x={830} y={480} />
        <Deco n="ic-notepad-red" x={420} y={250} w={80} d={20} />
        <Deco n="ic-pencil" x={1150} y={330} w={86} d={14} />
        <Deco n="spinner" x={1290} y={90} w={70} d={24} className="os-spin" />
      </>
    );
    case 'os-ratna': return (
      <>
        <Title cap="L-W-yellow" lines={['ONDERFUL', 'STAGE']} label="Wonderful stage" color="#fdff00" size={96} x={150} y={70} />
        <Win kind="scroll" title="mc_rumah_budaya_ratna.txt" x={130} y={320} w={450} h={290}>
          <h4>MC, Rumah Budaya Ratna</h4>
          <p>MC at several Rumah Budaya Ratna events: a cultural house in Malang that gives local movements a stage to be heard.</p>
        </Win>
        <Pill tone="glass" x={500} y={470} z={4}>Rumah Budaya Ratna</Pill>
        <Win kind="blue" title="committee.txt" x={690} y={540} w={540} h={180}>
          <p>Served on many of their committees, and was called one of the most <b>wonderful</b> members of the crew.</p>
          <p className="os-win__keys">EMCEE · CULTURAL EVENTS · COMMITTEE · MALANG</p>
        </Win>
        <Photo src={P.ratna} alt="Alief as MC at a Rumah Budaya Ratna event in Malang" x={990} y={70} w={270} h={390} r={3} pos="50% 40%" />
        <Photo src={P.ratnaCrew} alt="Alief with the Rumah Budaya Ratna crew and guests at Lembar Pertama" x={620} y={250} w={340} h={254} r={-3} pos="50% 40%" />
        <Deco n="ic-select" x={40} y={250} w={80} d={18} />
        <Deco n="ic-cd" x={1250} y={60} w={86} d={22} />
        <Deco n="ic-magnifier" x={1265} y={300} w={86} d={16} />
        <Deco n="ic-notepad-red" x={40} y={650} w={80} d={20} />
      </>
    );
    case 'os-kkn': return (
      <>
        <Title cap="L-C-green" lines={['OMMU', 'NITY']} label="Community" color="#0cd828" size={130} x={50} y={30} />
        <Pill tone="blue" x={250} y={300} z={3}>MMD FILKOM 42 · Suru</Pill>
        <Photo src={P.kkn} alt="Alief with the KKN team and the village school kids in Desa Suru" x={470} y={220} w={480} h={300} pos="50% 45%" r={-1} />
        <Deco n="st-sparkle" x={120} y={470} w={110} d={22} />
        <Deco n="px-yellow" x={330} y={620} w={44} d={18} />
        <Bubble tone="red" x={1000} y={60} w={380} tail="bl">Village vice-coordinator (wakordes) of the MMD FILKOM 42 team during KKN in Desa Suru.</Bubble>
        <Bubble tone="red" x={1000} y={215} w={380} tail="bl">Coordinated our village programs with the team and the villagers, and finished by teaching the kids at the local school.</Bubble>
        <Keywords tone="light" x={1010} y={420} w={360} words="COMMUNITY SERVICE, COORDINATION, TEACHING, FIELD PROGRAMS, TEAMWORK" />
        <LinkBtn x={1010} y={560} href={L.kkn}>See the team on Instagram</LinkBtn>
        <Deco n="ic-dropper" x={600} y={70} w={80} d={20} />
        <Deco n="ic-star-select" x={420} y={600} w={80} d={14} />
      </>
    );
    case 'os-volunteer': return (
      <>
        <Title cap="L-P-pink" lines={['LAYTIME']} label="Playtime" color="#ff3efe" size={92} x={60} y={60} />
        <Bubble tone="pink" x={70} y={250} w={420}>Volunteer with Vitaswastha: a day outside campus spent playing with children with disabilities.</Bubble>
        <Photo src={P.volunteer} alt="Alief with fellow volunteers at the Vitaswastha play day" x={660} y={110} w={480} h={320} r={2} />
        <Pill tone="yellow" x={860} y={405} z={3}>Vitaswastha</Pill>
        <Win kind="blue" title="volunteer.txt" x={1170} y={150} w={240} h={230}>
          <p>Not a stage and not a project: just games, patience and a lot of laughing together.</p>
        </Win>
        <Keywords x={80} y={470} w={330} words="VOLUNTEERING, INCLUSION, EMPATHY, PLAY, TEAMWORK" />
        <Deco n="st-flower" x={500} y={520} w={96} d={20} />
        <Deco n="st-starsmile" x={1200} y={460} w={90} d={16} />
        <Deco n="st-smileys" x={600} y={420} w={40} d={12} />
        <Deco n="st-gem-green" x={1060} y={560} w={46} d={24} />
        <Deco n="ic-star-select" x={160} y={640} w={80} d={14} />
        <Deco n="st-sparkle" x={700} y={600} w={90} d={18} />
      </>
    );
    case 'os-band': return (
      <>
        <Photo src={P.selfie} alt="Alief" kind="tile" x={85} y={60} w={180} h={180} pos="55% 35%" />
        <Win kind="glass" x={330} y={50} w={540} h={300} className="os-glasstext">
          <p>Vocalist in a band I started with friends from campus, just for fun. It doesn't even have a name.</p>
          <p>Singing live is my favourite way to switch off from code, and it keeps me at home in front of a crowd.</p>
        </Win>
        <Pill tone="orange" x={640} y={300} z={3}>Just for fun</Pill>
        <Photo src={P.band} alt="Alief singing with his friends' band" x={960} y={40} w={330} h={440} r={-2} pos="50% 60%" />
        <Title cap="L-A-red" lines={['MPLI', 'FIED']} label="Amplified" color="#ed1c24" size={120} x={400} y={470} />
        <Win kind="bar" title="KEYWORDS:" x={990} y={580} w={400} h={130} className="os-keywin">
          <p>VOCALS, LIVE PERFORMANCE, STAGE PRESENCE, TEAMWORK</p>
        </Win>
        <Deco n="ic-error" x={60} y={380} w={86} d={18} />
        <Deco n="ic-printer" x={140} y={560} w={110} d={12} />
        <Deco n="st-burst" x={880} y={330} w={80} d={20} />
        <Deco n="px-green" x={1330} y={480} w={44} d={24} />
      </>
    );
    case 'os-lead': return (
      <>
        <Win kind="blue" title="ketua_pelaksana.txt" x={70} y={60} w={520} h={170}>
          <p>Head of the organizing committee (ketua pelaksana) for <b>Upgrading Staff Muda</b>, HMDTIF's training program for its new staff.</p>
        </Win>
        <Win kind="scroll" title="upgrading_staff_muda.jpg" x={680} y={120} w={560} h={360} className="os-photowin">
          <img src={P.staff} alt="The Upgrading Staff Muda committee and participants" loading="lazy" decoding="async" />
        </Win>
        <Win kind="blue" title="what_i_did.txt" x={230} y={380} w={480} h={200}>
          <p>Led the committee from planning to the last session, keeping the schedule and dozens of new staff moving together.</p>
          <p className="os-win__keys">LEADERSHIP · EVENT PLANNING · PEOPLE DEVELOPMENT</p>
        </Win>
        <Pill tone="yellow" x={760} y={505} z={3}>HMDTIF FILKOM UB</Pill>
        <Title cap="L-H-pink" lines={['EAD OF', 'EVENT']} label="Head of event" color="#ff3efe" size={96} x={790} y={610} />
        <Deco n="st-smileys" x={130} y={300} w={34} d={10} />
        <Deco n="st-star" x={560} y={290} w={80} d={22} r={-12} />
        <Photo src={P.hmdtif} alt="HMDTIF members in their red shirts" kind="tile" x={1265} y={150} w={150} h={266} r={4} pos="50% 40%" />
        <Deco n="st-flower" x={1180} y={40} w={80} d={18} />
        <Deco n="st-starsmile" x={640} y={620} w={80} d={16} />
        <Deco n="st-gem-green" x={600} y={70} w={34} d={26} />
        <Deco n="st-gem-blue" x={1300} y={470} w={40} d={20} />
      </>
    );
    case 'os-mentor': return (
      <>
        <Title cap="L-i-green" lines={['NTRIVIA', 'MENTOR']} label="INTRIVIA mentor" color="#0cd828" size={110} x={80} y={70} />
        <Photo src={P.intrivia} alt="Alief's INTRIVIA cluster of new Informatics Engineering students" x={720} y={40} w={540} h={405} r={2} />
        <Photo src={P.intriviaCollage} alt="Moments from the INTRIVIA sessions" kind="tile" x={70} y={330} w={400} h={246} r={-2} />
        <Win kind="glass" x={500} y={490} w={520} h={230} className="os-glasstext">
          <p>Mentor at <b>INTRIVIA</b>, the department introduction (ospek departemen) for new Informatics Engineering students at FILKOM UB, guiding my cluster through their first days in the department.</p>
        </Win>
        <Pill tone="green" x={860} y={425} z={3}>INTRIVIA · TIF FILKOM UB</Pill>
        <Win kind="bar" title="KEYWORDS:" x={1060} y={580} w={330} h={130} className="os-keywin">
          <p>MENTORING, ORIENTATION, PUBLIC SPEAKING, TEAMWORK</p>
        </Win>
        <Deco n="st-starsmile" x={620} y={250} w={76} d={18} />
        <Deco n="ic-star-select" x={60} y={640} w={80} d={14} />
        <Deco n="px-yellow" x={1320} y={120} w={40} d={24} />
        <Deco n="st-gem-blue" x={1330} y={460} w={50} d={20} />
      </>
    );
    case 'os-class': return (
      <>
        <Keywords x={60} y={40} w={400} words="UI/UX, WIREFRAMES, DESIGN SYSTEM, FIGMA PROTOTYPE, HEURISTIC EVALUATION" />
        <Photo src={P.gorPay} alt="GOR BARA-GA payment screen designed by Alief's students" kind="phone" x={70} y={170} w={150} h={340} pos="50% 0%" />
        <Photo src={P.gorReceipt} alt="GOR BARA-GA digital receipt screen" kind="phone" x={245} y={170} w={150} h={340} pos="50% 0%" />
        <Win kind="scroll" title="teaching_assistant.txt" x={460} y={120} w={430} h={300}>
          <h4>Teaching Assistant, Systems Analysis &amp; Design</h4>
          <p>I guided students from requirements and ERD to a tested Figma prototype, and reviewed every step of their reports.</p>
        </Win>
        <Bubble tone="pink" x={960} y={60} w={420} tail="bl">One of the best results: GOR BARA-GA, a futsal court booking system with screens for customers, staff and the owner, designed by one of my student groups.</Bubble>
        <Photo src={P.gorOwner} alt="GOR BARA-GA owner revenue report screen" x={960} y={290} w={420} h={270} pos="100% 50%" />
        <Pill tone="yellow" x={1010} y={600} z={3}>GOR BARA-GA</Pill>
        <Title cap="L-F-blue" lines={['ROM MY', 'CLASS']} label="From my class" color="#1700d1" size={96} x={60} y={600} />
        <Photo src={P.gorWireframe} alt="Low-fidelity wireframes of the same system" kind="tile" x={650} y={460} w={280} h={200} pos="0% 0%" caption="wireframes first" />
        <Deco n="ic-font2" x={1290} y={650} w={70} d={16} />
        <Deco n="ic-bucket2" x={890} y={680} w={64} d={20} />
      </>
    );
    default: return (
      <>
        <Win kind="glass" x={360} y={90} w={720} h={500} className="os-hello">
          <Title cap="L-R-orange" lines={['EADY TO', 'MEET?']} label="Ready to meet?" color="#ff4f00" size={96} x={60} y={86} />
          <p className="os-hello__text">Need an MC for your event, a teammate who leads, or an engineer to build the system? Let's talk.</p>
          <El x={250} y={410} className="os-hello__go" data-anim="drop" data-click="">
            <button type="button" className="os-pill os-pill--green" onClick={() => goToChannel('contact')}>Let's Connect!</button>
            <img loading="lazy" className="os-pill__cursor" src={Y('cursor')} alt="" aria-hidden="true" />
          </El>
        </Win>
        <Deco n="ic-magnifier" x={170} y={110} w={86} d={18} />
        <Deco n="ic-mail" x={1150} y={80} w={110} d={22} />
        <Photo src={P.selfieCurly} alt="Alief" kind="tile" x={110} y={300} w={190} h={338} r={-5} pos="50% 30%" />
        <Photo src={P.friends} alt="Alief with friends at a wall of stickers" kind="tile" x={1130} y={260} w={200} h={355} r={4} pos="50% 50%" />
        <Deco n="ic-floppy" x={250} y={660} w={86} d={20} />
        <Deco n="ic-cd" x={1300} y={640} w={86} d={24} />
      </>
    );
  }
}


export default function OffScreen() {
  const root = useRef(null);

  useGSAP(() => {
    const q = gsap.utils.selector(root);
    const undo = livePieces(root.current);
    if (reducedMotion()) return undo;
    // "More than code" and "Core strengths" assemble as they scroll in.
    const unreveal = revealPages(q('.os-reveal'));
    gsap.from(q('.os-skills li'), {
      scale: 0, rotation: () => gsap.utils.random(-25, 25), stagger: 0.06, ease: 'back.out(2)',
      scrollTrigger: { trigger: q('.os-skills')[0], start: 'top 75%', end: 'top 35%', scrub: 0.8 },
    });
    return () => { undo(); unreveal(); };
  }, { scope: root });

  const goTo = (id) => (id === 'contact' ? goToChannel('contact') : goToChannel(id));

  return (
    <section id="off-screen" className="channel os" ref={root} style={FRAMES}>
      <Desktop goTo={goTo} />
      <MoreThanCode />
      <SlideShow slides={SLIDES} render={(id) => <SlideContent id={id} />} label="Off Screen slides" />
    </section>
  );
}
