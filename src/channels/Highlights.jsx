import { useRef } from 'react';
import { education, experiences, projects } from '@content';
import { gsap, playWhileVisible, reducedMotion, useGSAP } from '../lib/motion';
import { goToChannel } from '../lib/nav';
import { FRAMES, revealPages, Y } from '../lib/y2k';
import { Bubble, Deco, El, Keywords, LinkBtn, Page, Photo, Pill, SlideShow, Title, Win } from '../components/Y2K';
import '../styles/highlights.css';

// CH 07: "Highlights", on the same Y2K desktop template as CH 08:
//   1. Foundations: SMK Telkom Malang (with the factory tour photo) and Universitas Brawijaya
//   2. Work history: the research internship first, then industry work
//   3. Project highlights: five project icons floating on black glitter
//   4. one slide per project (the pinned slideshow shared with CH 08)
const find = (list, re) => list.find((x) => re.test(`${x.organization} ${x.title}`));
const SMK = find(education, /SMK/);
const UB = find(education, /Brawijaya/);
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
const focus = (e) => e.description.replace(/^Focus:\s*/, '');

// ---------- 1. foundations ----------
function Foundations() {
  const EDU = [
    { e: SMK, icon: 'ic-floppy', name: 'Software Engineering (RPL)', school: 'SMK Telkom Malang' },
    { e: UB, icon: 'ic-font', name: 'S1 Informatics Engineering', school: 'Universitas Brawijaya' },
  ];
  return (
    <Page id="hl-found" bg="paper" className="os-reveal">
      <Title cap="L-F-blue" lines={['OUNDATIONS']} label="Foundations" color="#1700d1" size={96} x={300} y={80} />
      <Photo src={SMK.photo} alt="Alief's class XI RPL 6 at SMK Telkom Malang before a factory tour" x={90} y={240} w={560} h={420} r={-2}
        caption={SMK.photo_caption} />
      <Pill tone="yellow" x={420} y={205} z={3}>SMK Telkom Malang</Pill>
      <Win kind="glass" x={720} y={240} w={620} h={330} className="os-roles hl-edu">
        <ul>
          {EDU.map(({ e, icon, name, school }) => (
            <li key={school}>
              <img src={Y(icon)} alt="" aria-hidden="true" />
              <span>
                <mark>{name}</mark>
                <small>{school} · {years(e.period)}</small>
                <em>{focus(e)}</em>
              </span>
            </li>
          ))}
        </ul>
      </Win>
      <Bubble tone="yellow" x={760} y={600} w={500}>Three years of vocational software engineering, then informatics at Universitas Brawijaya.</Bubble>
      <Deco n="ic-pencil" x={1250} y={90} w={80} d={18} />
      <Deco n="st-star" x={170} y={110} w={80} d={22} r={-10} />
      <Deco n="st-sparkle" x={1300} y={500} w={90} d={16} />
    </Page>
  );
}

// ---------- 2. work history ----------
function WorkHistory() {
  return (
    <Page id="hl-work" bg="meadow" className="os-reveal">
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

function ProjectsIntro() {
  return (
    <Page id="hl-projects" bg="glitter" className="os-reveal hl-intro">
      {PROJECT_ICONS.map((ic, i) => (
        <El key={ic.to} x={ic.x} y={ic.y} w={180} className="hl-proj os-par" style={{ '--d': i % 2 ? 16 : 26 }} data-anim="pop">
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
        <p>Five projects I&apos;m proudest of, from protein language models to disaster information. Pick one or keep scrolling.</p>
      </El>
      <Deco n="px-yellow" x={70} y={330} w={40} d={24} />
      <Deco n="px-green" x={860} y={230} w={50} d={18} />
      <Deco n="px-orange" x={1360} y={450} w={40} d={20} />
      <Deco n="st-sparkle" x={760} y={640} w={70} d={14} />
    </Page>
  );
}

// ---------- 4. one slide per project ----------
const SLIDES = [
  { id: 'hl-dna', bg: 'paper', icon: 'ic-dropper', task: 'DNA-Binding' },
  { id: 'hl-bsarec', bg: 'glitter', icon: 'ic-star', task: 'BSARec' },
  { id: 'hl-phagos', bg: 'sky', icon: 'ic-error', task: 'PhagOS' },
  { id: 'hl-karhutla', bg: 'paper', icon: 'ic-folder', task: 'Karhutla IDC' },
  { id: 'hl-pulih', bg: 'meadow', icon: 'ic-mail', task: 'PULIH' },
];

function ProjectSlide({ id }) {
  switch (id) {
    case 'hl-dna': return (
      <>
        <Photo src={DNA.image_path} alt="ROC and precision-recall curves of the DNA-binding protein models" fit="contain" x={80} y={60} w={560} h={320} r={-1} />
        <Pill tone="pink" x={300} y={350} z={3}>DNA-Binding Protein</Pill>
        <Bubble x={700} y={60} w={540}>Predicts whether a protein binds DNA from its sequence alone, with a reproducible pipeline and a preprint on Zenodo.</Bubble>
        <Bubble x={780} y={200} w={520} tail="br">The common PDB186 test set leaks (78 of its 186 proteins also sit in training), so I tested on a leakage-free 2024 benchmark instead.</Bubble>
        <Win kind="bar" title="RESULT:" x={90} y={470} w={430} h={160} className="os-keywin hl-result">
          <p><b>MCC 0.42 ▸ 0.58</b></p>
          <p>ESM-2 embeddings vs hand-crafted features (n = 13,452). The best published tool scores 0.449 on the same split.</p>
        </Win>
        <Keywords x={580} y={440} w={290} words="ESM-2, PROTEIN LANGUAGE MODELS, LEAKAGE AUDIT, SCIKIT-LEARN, BIOINFORMATICS" />
        <LinkBtn x={580} y={600} href={DNA.github_link}>GitHub</LinkBtn>
        <LinkBtn x={580} y={660} href={DNA.link}>Preprint (DOI)</LinkBtn>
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
        <Win kind="bar" title="security.log" x={70} y={60} w={230} h={210} className="hl-log">
          <p>HMAC-SHA256 signed ingestion</p>
          <p>replay protection</p>
          <p>advisory-only by design</p>
        </Win>
        <LinkBtn x={80} y={310} href={PHAGOS.github_link}>GitHub</LinkBtn>
        <Win kind="glass" x={330} y={50} w={560} h={300} className="os-glasstext">
          <p>A virtual SOC analyst for campuses and small teams without security staff. It turns Suricata logs into per-host risk scores and an attack timeline.</p>
          <p>An Indonesian RAG chatbot explains each alert and cites MITRE ATT&amp;CK.</p>
        </Win>
        <Pill tone="orange" x={600} y={320} z={3}>PhagOS · HOLOGY 9.0</Pill>
        <Photo src={PHAGOS.image_path} alt="PhagOS threat model diagram" fit="contain" x={950} y={40} w={380} h={380} r={2} />
        <Title cap="L-C-green" lines={['YBER', 'DEFENSE']} label="Cyber defense" color="#0cd828" size={104} x={300} y={470} />
        <Win kind="bar" title="KEYWORDS:" x={1030} y={580} w={370} h={130} className="os-keywin">
          <p>SURICATA, HYBRID RAG, MITRE ATT&amp;CK, HMAC SIGNING, RISK SCORING</p>
        </Win>
        <Deco n="ic-error" x={60} y={430} w={86} d={18} />
        <Deco n="ic-printer" x={150} y={580} w={110} d={12} />
      </>
    );
    case 'hl-karhutla': return (
      <>
        <Title cap="L-M-blue" lines={['APPING', 'FIRE RISK']} label="Mapping fire risk" color="#1700d1" size={92} x={60} y={60} />
        <Win kind="scroll" title="sumatra_fires.csv" x={380} y={280} w={520} h={360} className="hl-stats">
          <div className="hl-stat"><b>836K+</b><span>VIIRS hotspots</span></div>
          <div className="hl-stat"><b>154</b><span>regencies</span></div>
          <div className="hl-stat"><b>2015-2026</b><span>monthly &amp; yearly panels</span></div>
          <div className="hl-stat"><b>1-3 mo</b><span>risk forecast</span></div>
        </Win>
        <Bubble tone="yellow" x={950} y={70} w={420}>A reproducible pipeline for forest and land fires in Sumatra, joining over 836 thousand VIIRS hotspots to 154 regencies.</Bubble>
        <Bubble tone="yellow" x={960} y={245} w={420} tail="br">It tests hypotheses on concentration and peatland, then forecasts fire risk one to three months ahead with gradient boosting and a Poisson GLM under ENSO scenarios.</Bubble>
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
        <Win kind="scroll" title="pulih.txt" x={620} y={290} w={440} h={310}>
          <h4>PULIH, MAGMA API Hackathon 2026</h4>
          <p>Keeps official volcano information reaching evacuees when the internet goes down, using status and PVMBG recommendations from the MAGMA Indonesia API, word for word.</p>
        </Win>
        <Win kind="bar" title="KEYWORDS:" x={1100} y={400} w={300} h={150} className="os-keywin">
          <p>MAGMA INDONESIA API, FASTAPI, OFFLINE PWA, SMS BOT, LEAFLET, DOCKER</p>
        </Win>
        <LinkBtn x={1110} y={600} href={PULIH.github_link}>GitHub</LinkBtn>
        <Deco n="ic-font2" x={1300} y={70} w={70} d={16} />
        <Deco n="spinner" x={1240} y={250} w={64} d={22} className="os-spin" />
        <Deco n="ic-bucket2" x={680} y={650} w={64} d={20} />
      </>
    );
  }
}

export default function Highlights() {
  const root = useRef(null);

  useGSAP(() => {
    const q = gsap.utils.selector(root);
    if (reducedMotion()) return;
    revealPages(q('.os-reveal'));
    // The project icons drift like windows on a screensaver while the page is on screen.
    const floats = q('.hl-proj button, .hl-intro .os-deco img').map((el, i) => gsap.to(el, {
      y: i % 2 ? -12 : 12, rotation: i % 3 ? 4 : -4, duration: 2 + (i % 4) * 0.35, yoyo: true, repeat: -1, ease: 'sine.inOut',
    }));
    playWhileVisible(q('.hl-intro')[0], floats);
    const page = q('.hl-intro')[0];
    if (window.matchMedia('(pointer: fine)').matches) {
      const onMove = (e) => {
        page.style.setProperty('--mx', (e.clientX / innerWidth - 0.5).toFixed(3));
        page.style.setProperty('--my', (e.clientY / innerHeight - 0.5).toFixed(3));
      };
      page.addEventListener('pointermove', onMove);
      return () => page.removeEventListener('pointermove', onMove);
    }
    return undefined;
  }, { scope: root });

  return (
    <section id="experience" className="channel os hl" ref={root} style={FRAMES}>
      <h2 className="sr-only">Highlights: education, work and projects</h2>
      <Foundations />
      <WorkHistory />
      <ProjectsIntro />
      <SlideShow slides={SLIDES} render={(id) => <ProjectSlide id={id} />} label="Project slides" />
    </section>
  );
}
