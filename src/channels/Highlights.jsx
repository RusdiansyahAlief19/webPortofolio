import { useRef, useState } from 'react';
import { education, experiences, projects } from '@content';
import { addScrollResolver, gsap, playWhileVisible, reducedMotion, targetY, useGSAP } from '../lib/motion';
import { goToChannel } from '../lib/nav';
import { DESK, FRAMES, livePieces, revealPages, windowZoom } from '../lib/y2k';
import { Bubble, Deco, El, Keywords, LinkBtn, Page, Photo, Pill, SlideShow, Title, Win } from '../components/Y2K';
import Stickers3D from '../components/Stickers3D';
import '../styles/highlights.css';

// CH 04: "Highlights", on the Y2K desktop template (shared with CH 08):
//   1. Foundations: where it started (SMK Telkom Malang) and where it goes on (Informatics at Brawijaya)
//   2. Work history, opened out of a small "meadow.bmp" window that grows to the screen
//   3. Project highlights, out of a second window: five project icons and throwable 3D stickers
//   4. one slide per project, each opening out of a window from the slide before
// The growing windows run on the desktop layout only; phones get the pages stacked.
const find = (list, re) => list.find((x) => re.test(`${x.organization} ${x.title}`));
const SMK = find(education, /SMK/);
const RES = find(experiences, /Research/);
const FINNET = find(experiences, /Finnet/);
const SAB = find(experiences, /SAB/);
const PR = Object.fromEntries(projects.map((p) => [p.id, p]));
const DNA = PR['project-dna-binding'];
const BSA = PR['project-bsarec'];
const PHAGOS = PR['project-phagos'];
const FIRE = PR['project-karhutla'];
const PULIH = PR['project-pulih'];
const years = (period) => period.replace(/[A-Za-z]+ (\d{4})/g, '$1');
const FRIENDS = '/assets/images/highlights/tif-friends.webp';

// ---------- 1. foundations ----------
function Foundations() {
  return (
    <Page id="hl-found" bg="paper" className="hl-found">
      <Title cap="L-F-blue" lines={['OUNDATIONS']} label="Foundations" color="#1700d1" size={84} x={80} y={60} />
      <Photo src={SMK.photo} alt="Alief's class XI RPL 6 at SMK Telkom Malang on a factory tour" x={90} y={280} w={330} h={248} r={-4} caption="SMK Telkom Malang, 2021-2024" />
      <Pill tone="yellow" x={130} y={548} z={3}>Started at SMK Telkom</Pill>
      <El x={420} y={250} w={230} h={150} className="hl-path" data-anim="fade" aria-hidden="true">
        <svg viewBox="0 0 230 150"><path d="M6 120 C 70 140, 120 20, 214 34" /><path className="hl-path__head" d="M196 18 L 218 34 L 194 46" /></svg>
      </El>
      <Photo src={FRIENDS} alt="Alief with his friends from Informatics Engineering, Universitas Brawijaya, at night" x={650} y={150} w={540} h={360} r={2} pos="50% 60%" caption="my Informatics friends, Brawijaya" />
      <Pill tone="blue" x={880} y={528} z={3}>Then Informatics at Brawijaya</Pill>
      <Bubble tone="pink" x={1090} y={50} w={320}>My Informatics friends taught me a lot about life, not just about code.</Bubble>
      <Win kind="bar" title="education.txt" x={560} y={600} w={660} h={150} className="hl-edu2">
        <p><b>2021-2024</b> SMK Telkom Malang · Software Engineering (RPL)</p>
        <p><b>2024-now</b> Universitas Brawijaya · S1 Informatics Engineering</p>
      </Win>
      <Deco n="ic-pencil" x={1290} y={300} w={80} d={18} />
      <Deco n="st-star" x={40} y={190} w={80} d={22} r={-10} />
      <Deco n="ic-floppy" x={300} y={650} w={80} d={14} />
      <Deco n="st-sparkle" x={1300} y={600} w={80} d={16} />
    </Page>
  );
}

// ---------- 2. work history ----------
function WorkHistory() {
  return (
    <Page id="hl-work" bg="meadow">
      <Win kind="scroll" title="research_intern.txt" x={80} y={60} w={570} h={420} className="hl-res">
        <h4>Research Intern: NLP &amp; Sequential Recommendation</h4>
        <p className="os-win__keys">{RES.organization.toUpperCase()}</p>
        <p>{RES.description}</p>
        <button type="button" className="w95-btn" onClick={() => goToChannel('hl-bsarec')}>See the BSARec project ▸</button>
      </Win>
      <Pill tone="glass" x={400} y={440} z={4}>Research Intern</Pill>
      <Title cap="L-W-yellow" lines={['ORK', 'HISTORY']} label="Work history" color="#fdff00" size={92} x={720} y={60} />
      <Win kind="blue" title="finnet_intern.txt" x={700} y={290} w={640} h={200}>
        <p><b>{FINNET.title}</b>, {FINNET.organization}</p>
        <p className="os-win__keys">{years(FINNET.period).toUpperCase()} · {FINNET.stack.toUpperCase()}</p>
        <p>Built React.js interfaces and Go backend modules that digitized internal workflows, with Docker environments, in an Agile/Scrum team.</p>
      </Win>
      <Win kind="blue" title="sab_tour_travel.txt" x={560} y={540} w={640} h={200}>
        <p><b>{SAB.title}</b>, {SAB.organization}</p>
        <p className="os-win__keys">{years(SAB.period).toUpperCase()} · FULL STACK · CLOUD DEPLOYMENT</p>
        <p>Built and maintain the booking portal and operations platform (orders, tour catalogs, finance records), plus servers, deployment and domains.</p>
      </Win>
      <Deco n="ic-magnifier" x={60} y={540} w={86} d={16} />
      <Deco n="ic-notepad-red" x={300} y={640} w={80} d={20} />
      <Deco n="ic-cd" x={1300} y={560} w={86} d={22} />
    </Page>
  );
}

// ---------- 3. project highlights ----------
const PROJECT_ICONS = [
  { to: 'hl-dna', p: DNA, label: 'DNA-Binding Protein', x: 120, y: 70 },
  { to: 'hl-bsarec', p: BSA, label: 'BSARec', x: 590, y: 50 },
  { to: 'hl-phagos', p: PHAGOS, label: 'PhagOS', x: 1110, y: 80 },
  { to: 'hl-karhutla', p: FIRE, label: 'Karhutla IDC', x: 260, y: 560 },
  { to: 'hl-pulih', p: PULIH, label: 'PULIH (MAGMA)', x: 1000, y: 560 },
];
// Thick template stickers in real 3D: push them with the pointer, or grab and throw them.
const STICKERS = [
  { n: 'st-star', x: 440, y: 210, s: 120, r: -12 },
  { n: 'st-frog', x: 1330, y: 340, s: 130, r: 8 },
  { n: 'st-flower', x: 70, y: 610, s: 110, r: 0 },
  { n: 'st-gem-blue', x: 900, y: 230, s: 90, r: 14 },
  { n: 'st-gem-green', x: 760, y: 700, s: 86, r: -10 },
  { n: 'ic-cd', x: 540, y: 690, s: 110, r: 0 },
  { n: 'st-burst', x: 1390, y: 110, s: 100, r: 10 },
];

function ProjectsIntro() {
  return (
    <Page id="hl-projects" bg="glitter" className="hl-intro">
      <Stickers3D set={STICKERS} />
      {PROJECT_ICONS.map((ic, i) => (
        <El key={ic.to} x={ic.x} y={ic.y} w={180} float={10} depth={8 + i * 3} className="hl-proj" data-anim="pop" data-tilt="">
          <button type="button" onClick={() => goToChannel(ic.to)} aria-label={`Open ${ic.label}`}>
            {ic.p.image_path
              ? <img className="hl-proj__thumb" src={ic.p.image_path} alt="" loading="lazy" decoding="async" />
              : <span className="hl-proj__thumb hl-proj__thumb--fire" aria-hidden="true"><b>836K</b>hotspots</span>}
            <span className="hl-proj__label">{ic.label}</span>
          </button>
        </El>
      ))}
      <Title cap="L-P-pink" lines={['ROJECT']} label="Project" color="#ff3efe" size={88} x={110} y={340} />
      <Title cap="L-H-pink" lines={['IGHLIGHTS']} label="highlights" color="#ff3efe" size={88} x={640} y={340} />
      <El x={420} y={470} w={600} className="hl-lede" data-anim="fade">
        <p>Five projects I&apos;m proudest of. Pick one, or grab a sticker and throw it.</p>
      </El>
      <Deco n="px-yellow" x={70} y={330} w={40} d={24} />
      <Deco n="px-orange" x={1360} y={470} w={40} d={20} />
    </Page>
  );
}

// ---------- 4. one slide per project, with something to play with on each ----------
const SLIDES = [
  { id: 'hl-dna', bg: 'paper', icon: 'ic-dropper', task: 'DNA-Binding', file: 'protein_signals.exe' },
  { id: 'hl-bsarec', bg: 'glitter', icon: 'ic-star', task: 'BSARec', file: 'bsarec.exe' },
  { id: 'hl-phagos', bg: 'sky', icon: 'ic-error', task: 'PhagOS', file: 'phagos.exe' },
  { id: 'hl-karhutla', bg: 'paper', icon: 'ic-folder', task: 'Karhutla IDC', file: 'fire_risk.exe' },
  { id: 'hl-pulih', bg: 'meadow', icon: 'ic-mail', task: 'PULIH', file: 'pulih.exe' },
];

// MCC on the leakage-free 2024 benchmark: click a model to compare.
const MCC = [
  { k: 'Hand-crafted', v: 0.42, note: 'hand-crafted sequence features' },
  { k: 'Local-DPP', v: 0.449, note: 'best published tool on the same split' },
  { k: 'ESM-2', v: 0.58, note: 'ESM-2 protein language model embeddings (this work)' },
];
function MccBars() {
  const [on, setOn] = useState(2);
  return (
    <div className="hl-mcc">
      {MCC.map((m, i) => (
        <button key={m.k} type="button" className="hl-mcc__row" aria-pressed={on === i} onClick={() => setOn(i)}>
          <span className="hl-mcc__k">{m.k}</span>
          <span className="hl-mcc__bar"><i style={{ width: `${(m.v / 0.62) * 100}%` }} /></span>
          <b>{m.v}</b>
        </button>
      ))}
      <p className="hl-mcc__note" key={on}>{MCC[on].note}</p>
    </div>
  );
}

// Example alerts in PhagOS style: click one and the assistant explains it with its ATT&CK technique.
const ALERTS = [
  { sig: 'ET SCAN Nmap scan', say: 'Reconnaissance: someone is mapping which services are open. ATT&CK T1046, Network Service Discovery.' },
  { sig: 'SSH login failed x40', say: 'Many failed logins from one host look like password guessing. ATT&CK T1110, Brute Force.' },
  { sig: 'long random DNS names', say: 'Odd DNS names can hide data leaving the network. ATT&CK T1071.004, DNS as a channel.' },
];
function AlertLog() {
  const [on, setOn] = useState(0);
  return (
    <>
      <Win kind="bar" title="example_alerts.log" x={40} y={40} w={300} h={260} className="hl-log">
        {ALERTS.map((a, i) => (
          <button key={a.sig} type="button" aria-pressed={on === i} onClick={() => setOn(i)}>{a.sig}</button>
        ))}
      </Win>
      <Bubble tone="yellow" x={40} y={320} w={300}><span key={on} className="hl-say">{ALERTS[on].say}</span></Bubble>
    </>
  );
}

// Stat tiles that flip over (hover, focus or tap) to say what the number means.
const FIRE_STATS = [
  ['836K+', 'VIIRS hotspots', 'satellite fire detections over Sumatra, joined to regencies'],
  ['154', 'regencies', 'every regency in Sumatra, one row per month and per year'],
  ['2015-2026', 'years of data', 'monthly and yearly panels, with peatland and ENSO data'],
  ['1-3 mo', 'risk forecast', 'gradient boosting and a Poisson GLM under ENSO scenarios'],
];
function FireStats() {
  const [open, setOpen] = useState(-1);
  return FIRE_STATS.map(([n, label, back], i) => (
    <button key={n} type="button" className={`hl-stat${open === i ? ' is-open' : ''}`} onClick={() => setOpen(open === i ? -1 : i)} aria-label={`${n} ${label}: ${back}`}>
      <span className="hl-stat__face"><b>{n}</b><span>{label}</span></span>
      <span className="hl-stat__face hl-stat__back">{back}</span>
    </button>
  ));
}

// PULIH marks exactly which words changed between two bulletins. An example:
const BULLETINS = [
  'Status Level II (Waspada). Keep 3 km away from the crater.',
  'Status Level III (Siaga). Keep 5 km away from the crater.',
];
function AlertDiff() {
  const [k, setK] = useState(1);
  const before = BULLETINS[0].split(' ');
  return (
    <div className="hl-diff">
      <p key={k}>{BULLETINS[k].split(' ').map((w, i) => (k && w !== before[i] ? <mark key={i}>{w} </mark> : `${w} `))}</p>
      <button type="button" className="w95-btn" onClick={() => setK(1 - k)}>{k ? '◂ Older bulletin' : 'New bulletin ▸'}</button>
    </div>
  );
}

function ProjectSlide({ id }) {
  switch (id) {
    case 'hl-dna': return (
      <>
        <Photo src={DNA.image_path} alt="ROC and precision-recall curves of the DNA-binding protein models" fit="contain" x={80} y={60} w={560} h={320} r={-1} />
        <Pill tone="pink" x={300} y={350} z={3}>DNA-Binding Protein</Pill>
        <Bubble x={700} y={60} w={540}>Predicts whether a protein binds DNA from its sequence alone, with a reproducible pipeline and a preprint on Zenodo.</Bubble>
        <Bubble x={780} y={200} w={520} tail="br">The common PDB186 test set leaks (78 of its 186 proteins also sit in training), so I tested on a leakage-free 2024 benchmark instead.</Bubble>
        <Win kind="bar" title="mcc_compare.exe" x={80} y={450} w={460} h={250} className="hl-mccwin">
          <MccBars />
        </Win>
        <Keywords x={590} y={440} w={280} words="ESM-2, PROTEIN LANGUAGE MODELS, LEAKAGE AUDIT, SCIKIT-LEARN, BIOINFORMATICS" />
        <LinkBtn x={590} y={600} href={DNA.github_link}>GitHub</LinkBtn>
        <LinkBtn x={590} y={660} href={DNA.link}>Preprint (DOI)</LinkBtn>
        <Title cap="L-P-red" lines={['ROTEIN', 'SIGNALS']} label="Protein signals" color="#ed1c24" size={86} x={880} y={560} />
        <Deco n="ic-notepad-cyan" x={650} y={300} w={76} d={20} />
        <Deco n="ic-pencil" x={1310} y={380} w={80} d={14} />
        <Deco n="st-sparkle" x={30} y={20} w={70} d={24} />
      </>
    );
    case 'hl-bsarec': return (
      <>
        <Title cap="L-B-green" lines={['SAREC', 'REPRODUCED']} label="BSARec reproduced" color="#0cd828" size={90} x={50} y={50} />
        <Pill tone="blue" x={250} y={270} z={3}>Intelligent System Lab</Pill>
        <Win kind="bar" title="lab_note.txt" x={60} y={370} w={330} h={170}>
          <p>Part of my research internship at the Intelligent System Laboratory, Universitas Brawijaya.</p>
        </Win>
        <Photo src={BSA.image_path} alt="BSARec ablation results across the alpha and c hyperparameters" fit="contain" x={420} y={330} w={560} h={240} r={-1} />
        <Bubble tone="red" x={1010} y={60} w={380}>Reproduced the AAAI 2024 BSARec paper and SASRec on Amazon Beauty, LastFM and MovieLens-1M, audited across three seeds.</Bubble>
        <Bubble tone="red" x={1010} y={235} w={380}>Then added time-gap embeddings: the time-aware model improved HR@10 and NDCG@10 by about 4.5% on MovieLens-1M.</Bubble>
        <Keywords tone="light" x={1010} y={440} w={360} words="SEQUENTIAL RECOMMENDATION, PYTORCH, HR@K, NDCG@K, ABLATION, WEIGHTS & BIASES" />
        <LinkBtn x={1010} y={590} href={BSA.github_link}>GitHub</LinkBtn>
        <Deco n="ic-dropper" x={880} y={90} w={76} d={20} />
        <Deco n="ic-star-select" x={130} y={620} w={76} d={14} />
        <Deco n="px-green" x={700} y={640} w={44} d={22} />
      </>
    );
    case 'hl-phagos': return (
      <>
        <AlertLog />
        <Win kind="glass" x={380} y={50} w={530} h={290} className="os-glasstext">
          <p>A virtual SOC analyst for campuses and small teams without security staff. It turns Suricata logs into per-host risk scores and an attack timeline.</p>
          <p>An Indonesian RAG chatbot explains each alert and cites MITRE ATT&amp;CK.</p>
        </Win>
        <Pill tone="orange" x={620} y={310} z={3}>PhagOS · HOLOGY 9.0</Pill>
        <Photo src={PHAGOS.image_path} alt="PhagOS threat model diagram" fit="contain" x={960} y={40} w={370} h={370} r={2} />
        <LinkBtn x={1040} y={450} href={PHAGOS.github_link}>GitHub</LinkBtn>
        <Title cap="L-C-green" lines={['YBER', 'DEFENSE']} label="Cyber defense" color="#0cd828" size={104} x={330} y={470} />
        <Win kind="bar" title="KEYWORDS:" x={1030} y={580} w={370} h={130} className="os-keywin">
          <p>SURICATA, HYBRID RAG, MITRE ATT&amp;CK, HMAC SIGNING, RISK SCORING</p>
        </Win>
        <Deco n="ic-error" x={70} y={560} w={86} d={18} />
        <Deco n="ic-printer" x={170} y={640} w={110} d={12} />
      </>
    );
    case 'hl-karhutla': return (
      <>
        <Title cap="L-M-blue" lines={['APPING', 'FIRE RISK']} label="Mapping fire risk" color="#1700d1" size={92} x={60} y={60} />
        <Win kind="scroll" title="sumatra_fires.csv" x={380} y={280} w={520} h={360} className="hl-stats">
          <FireStats />
        </Win>
        <Bubble tone="yellow" x={950} y={70} w={420}>A reproducible pipeline for forest and land fires in Sumatra, joining over 836 thousand VIIRS hotspots to 154 regencies.</Bubble>
        <Bubble tone="yellow" x={960} y={245} w={420} tail="br">It tests hypotheses on concentration and peatland, then forecasts fire risk one to three months ahead. Flip the tiles for details.</Bubble>
        <Pill tone="green" x={110} y={520} z={3}>Karhutla IDC</Pill>
        <Keywords x={60} y={620} w={300} words="GEOPANDAS, LIGHTGBM, POISSON GLM, SHAP, ENSO SCENARIOS, PYTEST" />
        <LinkBtn x={990} y={530} href={FIRE.github_link}>GitHub</LinkBtn>
        <Deco n="ic-folder" x={70} y={300} w={100} d={16} />
        <Deco n="ic-eraser" x={260} y={390} w={70} d={22} />
        <Deco n="ic-bucket" x={1300} y={640} w={80} d={18} />
      </>
    );
    default: return (
      <>
        <Title cap="L-A-red" lines={['LERTS', 'OFFLINE']} label="Alerts offline" color="#ed1c24" size={100} x={60} y={60} />
        <Bubble tone="pink" x={800} y={50} w={400}>A QR-linked posko page that works offline, a printable A4 sheet, an SMS bot for basic phones, and alerts that highlight exactly which words changed.</Bubble>
        <Photo src={PULIH.image_path} alt="The PULIH posko page for evacuees" x={80} y={300} w={460} h={288} r={-2} pos="50% 0%" />
        <Pill tone="yellow" x={240} y={560} z={3}>PULIH · MAGMA Hackathon</Pill>
        <Win kind="scroll" title="pulih.txt" x={600} y={240} w={440} h={300}>
          <h4>PULIH, MAGMA API Hackathon 2026</h4>
          <p>Keeps official volcano information reaching evacuees when the internet goes down, using status and PVMBG recommendations from the MAGMA Indonesia API, word for word.</p>
        </Win>
        <Win kind="blue" title="alert_diff.exe (example)" x={600} y={575} w={500} h={170}>
          <AlertDiff />
        </Win>
        <Win kind="bar" title="KEYWORDS:" x={1100} y={300} w={300} h={150} className="os-keywin">
          <p>MAGMA INDONESIA API, FASTAPI, OFFLINE PWA, SMS BOT, LEAFLET, DOCKER</p>
        </Win>
        <LinkBtn x={1110} y={480} href={PULIH.github_link}>GitHub</LinkBtn>
        <Deco n="ic-font2" x={1300} y={70} w={70} d={16} />
        <Deco n="spinner" x={1240} y={210} w={64} d={22} className="os-spin" />
        <Deco n="ic-bucket2" x={1180} y={600} w={64} d={20} />
      </>
    );
  }
}

export default function Highlights() {
  const root = useRef(null);

  useGSAP(() => {
    const q = gsap.utils.selector(root);
    const undo = livePieces(root.current);
    if (reducedMotion()) return undo;
    const mm = gsap.matchMedia();
    // The About page (CH 03, in the .wz-prev right before this section, see App.jsx) stays
    // on screen while Foundations opens over it in a window. A jump to this channel lands
    // once that window has filled the screen.
    mm.add(DESK, () => {
      const unzoom = windowZoom(q('.wz')[0], root.current.previousElementSibling);
      const unresolve = addScrollResolver((id) => (id === 'experience' ? targetY('hl-found') : null));
      return () => { unzoom(); unresolve(); };
    });
    mm.add('(max-width: 900px), (max-height: 559px)', () => revealPages(q('.wz .os-page')));
    // Project icons bob while the page is on screen.
    playWhileVisible(q('.hl-intro')[0], q('.hl-intro .os-deco img').map((el, i) => gsap.to(el, {
      y: i % 2 ? -12 : 12, rotation: i % 3 ? 4 : -4, duration: 2 + (i % 4) * 0.35, yoyo: true, repeat: -1, ease: 'sine.inOut',
    })));
    return undo;
  }, { scope: root });

  return (
    <section id="experience" className="channel os hl" ref={root} style={FRAMES}>
      <h2 className="sr-only">Highlights: education, work and projects</h2>
      <section className="wz" style={{ '--wins': 3 }} aria-label="Foundations, work history and project highlights">
        <div className="wz-stick">
          <div className="wz-win" data-wz-shown style={{ '--l': '4%', '--r': '54%', '--t': '30%', '--b': '19%' }}>
            <div className="wz-in"><Foundations /></div>
            <div className="wz-frame" aria-hidden="true"><span>foundations.txt</span></div>
          </div>
          <div className="wz-win" style={{ '--l': '30%', '--r': '30%', '--t': '28%', '--b': '28%' }}>
            <div className="wz-in"><WorkHistory /></div>
            <div className="wz-frame" aria-hidden="true"><span>meadow.bmp</span></div>
          </div>
          <div className="wz-win" style={{ '--l': '56%', '--r': '8%', '--t': '22%', '--b': '34%' }}>
            <div className="wz-in"><ProjectsIntro /></div>
            <div className="wz-frame" aria-hidden="true"><span>projects.exe</span></div>
          </div>
        </div>
      </section>
      <SlideShow slides={SLIDES} render={(id) => <ProjectSlide id={id} />} label="Project slides" transition="window" />
    </section>
  );
}
