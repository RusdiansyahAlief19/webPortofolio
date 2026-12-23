// data.js: content synced with the latest CV (English).
// Exception agreed with the owner: the BUFEST entry in `achievements` is kept from the
// previous site (faithful English translation), backed by the certificate PDF.

export const skillCategories = [
  {
    category: "Programming Languages",
    skills: ["PHP", "JavaScript", "TypeScript", "Python", "Go (Golang)", "Java", "HTML5", "CSS3/Tailwind CSS"]
  },
  {
    category: "Frameworks & Tools",
    skills: ["Laravel", "React.js", "Alpine.js", "FastAPI", "LangChain", "PyTorch", "Scikit-Learn", "Supabase (PostgreSQL)", "Docker", "Git/GitHub", "GitHub Actions", "Railway", "Vercel"]
  },
  {
    category: "Design & Systems Analysis",
    skills: ["UI/UX Prototyping (Figma, Canva)", "System Analysis & Design (SAD)", "Data Structures & Algorithms"]
  },
  {
    category: "Artificial Intelligence & Security",
    skills: ["Natural Language Processing (NLP)", "RAG (FAISS, BM25, ChromaDB, Ollama)", "Sequential Recommender Systems", "Computer Vision (OpenCV, MediaPipe)", "Basic Threat Modeling (STRIDE)", "Packet Analysis (Wireshark/Nmap)"]
  },
  {
    category: "Soft Skills",
    skills: ["Problem Solving", "Project Leadership", "Business Planning & Pitching", "Public Communication (Public Speaking / MC)", "Team Collaboration"]
  }
];

// Skill chip -> the exact terms that name it in a project's tech_stack or title.
// Only literal matches count (e.g. no "Laravel implies PHP"), so the "Used in" line
// never claims more than the project cards already say. Skills without an entry
// (or without a match) stay plain, non-interactive chips.
export const skillAliases = {
  'TypeScript': ['TypeScript'],
  'Python': ['Python'],
  'Go (Golang)': ['Golang'],
  'HTML5': ['HTML'],
  'CSS3/Tailwind CSS': ['Tailwind CSS'],
  'Laravel': ['Laravel'],
  'React.js': ['React.js'],
  'Alpine.js': ['Alpine.js'],
  'FastAPI': ['FastAPI'],
  'LangChain': ['LangChain', 'langchaingo'],
  'PyTorch': ['PyTorch'],
  'Scikit-Learn': ['Scikit-Learn'],
  'Supabase (PostgreSQL)': ['Supabase'],
  'Docker': ['Docker'],
  'GitHub Actions': ['GitHub Actions'],
  'Railway': ['Railway'],
  'Vercel': ['Vercel'],
  'RAG (FAISS, BM25, ChromaDB, Ollama)': ['FAISS', 'BM25', 'ChromaDB', 'Ollama'],
  'Sequential Recommender Systems': ['Sequential Recommender'],
  'Computer Vision (OpenCV, MediaPipe)': ['OpenCV', 'MediaPipe'],
};

// Flat skills array for backward compatibility
export const skills = [
  'Python', 'PyTorch', 'FastAPI', 'Go (Golang)', 'Hybrid RAG (FAISS + BM25 + RRF)',
  'ChromaDB', 'LangChain', 'Scikit-Learn', 'Supabase / PostgreSQL', 'Docker',
  'Google Gemini API', 'Ollama', 'Weights & Biases (W&B)', 'OpenCV / MediaPipe',
  'React.js', 'Tailwind CSS', 'GitHub Actions CI/CD', 'Git', 'Linux'
];

// "AI Focus" strip right after the hero. Facts taken from the CV project/experience bullets.
export const aiFocus = [
  {
    title: 'RAG Systems',
    visual: 'rag',
    text: 'Hybrid RAG (FAISS + BM25 + RRF) for the Astra UD Trucks fleet intelligence platform, and a fully local, on-premise RAG with Ollama and ChromaDB.',
    links: [
      { label: 'Astra UD Trucks project', href: '#project-astra-ud-trucks' },
      { label: 'Local RAG project', href: '#project-local-rag' }
    ]
  },
  {
    title: 'NLP & Recommender Research',
    visual: 'log',
    text: 'Reproduced the BSARec paper (AAAI 2024) at the Intelligent System Laboratory, with a multi-seed audit, HR@K and NDCG@K evaluation, and ablation studies.',
    links: [{ label: 'BSARec project', href: '#project-bsarec' }]
  },
  {
    title: 'Computer Vision',
    visual: 'hand',
    text: 'BISINDO sign language detection with MediaPipe, based on 21 hand landmarks per frame.',
    links: [{ label: 'BISINDO project', href: '#project-bisindo' }]
  }
];

export const projects = [
  {
    id: 'project-astra-ud-trucks',
    short: 'Astra UD Trucks',
    ai_label: 'AI / RAG',
    title: 'Astra UD Trucks: Fleet Intelligence Platform & Hybrid RAG System',
    category: 'Hybrid RAG & Predictive Maintenance',
    description: 'Built a Hybrid Retrieval-Augmented Generation (RAG) system that combines semantic vector search (FAISS) and keyword search (BM25) with Reciprocal Rank Fusion (RRF) to produce grounded answers from documents. Also implemented predictive maintenance for brake, tire, and battery wear (Scikit-Learn) and driver behavior scoring using Z-score mapping.',
    tech_stack: 'Python, FastAPI, Google Gemini 2.5 Flash, FAISS, BM25, LangChain, Scikit-Learn, React.js',
    image_path: '/assets/images/projects/ragudtrucks.webp',
    link: null,
    github_link: 'https://github.com/RusdiansyahAlief19/RAGudtrucks'
  },
  {
    id: 'project-local-rag',
    short: 'Local RAG',
    ai_label: 'AI / RAG',
    title: 'Local RAG Travel AI Agent & Knowledge Engine',
    category: 'On-Premise Microservices',
    description: 'Designed a self-contained microservice architecture that runs fully locally and privately via Docker Compose, with no paid external APIs. A Laravel 11 frontend connects to an independent Golang backend service that handles price calculation and local LLM inference with Qwen 2.5-3B.',
    tech_stack: 'Laravel 11, Golang (langchaingo), ChromaDB, Ollama (qwen2.5:3b), Docker Compose, Tailwind CSS, Alpine.js',
    image_path: '/assets/images/projects/local-rag-app.webp',
    link: null,
    github_link: 'https://github.com/RusdiansyahAlief19/LocalRAG'
  },
  {
    id: 'project-bsarec',
    short: 'BSARec',
    ai_label: 'AI / Research',
    title: 'BSARec Reproduction & Sequential Recommender System Research',
    category: 'Research · Intelligent System Laboratory',
    description: 'Reproduced the AAAI 2024 BSARec paper on the Amazon Beauty, LastFM, and MovieLens-1M datasets as part of research at the Intelligent System Laboratory. Performed a multi-seed audit (seeds 42, 43, 44), evaluated with HR@K and NDCG@K, and analyzed ablation studies on the hyperparameters α and c.',
    tech_stack: 'Python, PyTorch, Weights & Biases (W&B), SciPy, Google Colab (Tesla T4 GPU)',
    image_path: '/assets/images/projects/bsarec-ablation.webp',
    image_fit: 'contain', // a results chart: show it whole instead of cropping it
    link: null,
    github_link: 'https://github.com/RusdiansyahAlief19/BSARec_Reproduce'
  },
  {
    id: 'project-dna-binding',
    short: 'DNA-Binding Protein',
    ai_label: 'AI / Bioinformatics',
    title: 'DNA-Binding Protein Prediction: Hand-Crafted Features vs ESM-2 Embeddings',
    category: 'Independent Research · Preprint (Zenodo DOI)',
    description: 'Built a reproducible pipeline that predicts whether a protein binds DNA from its sequence alone. Showed that the widely used PDB186 test set leaks (78 of its 186 proteins also appear in PDB1075 training), then evaluated on a leakage-free 2024 benchmark (n = 13,452): ESM-2 protein language model embeddings raised MCC from 0.42 to 0.58, above the best published tool on the same split (Local-DPP, 0.449).',
    tech_stack: 'Python, scikit-learn, ESM-2 (PyTorch), NumPy, pandas, Google Colab',
    image_path: '/assets/images/projects/dna-roc-pr.webp',
    image_fit: 'contain',
    link: 'https://doi.org/10.5281/zenodo.24719170',
    link_label: 'Preprint (DOI)',
    github_link: 'https://github.com/RusdiansyahAlief19/dna-binding-protein-prediction'
  },
  {
    id: 'project-wrist-stress',
    short: 'Wrist Stress Benchmark',
    ai_label: 'AI / Research',
    title: 'Wrist-Based Stress Detection: Foundation Model Embeddings vs Classic Features',
    category: 'Independent Research · In Progress',
    description: 'Tests whether frozen embeddings from open physiological foundation models beat classic HRV and EDA features for stress detection from a wrist sensor. The evaluation protocol was locked as a git tag before any run on real data; results use leave-one-subject-out evaluation on WESAD with subject-level confidence intervals and report the leakage gap against random splits. Cross-dataset tests and an on-device ONNX prototype are planned.',
    tech_stack: 'Python, scikit-learn, PaPaGei (foundation model), WESAD, GitHub Actions',
    image_path: null,
    highlight: 'LOSO · WESAD · protocol locked before data',
    link: null,
    github_link: 'https://github.com/RusdiansyahAlief19/wrist-stress-foundation-benchmark'
  },
  {
    id: 'project-slm-rag',
    short: 'SLM Fine-Tuning for RAG',
    ai_label: 'AI / RAG',
    title: 'Fine-Tuning a Small Language Model for an Academic RAG Assistant',
    category: 'Research Methodology Mini Project · FILKOM UB',
    description: 'Studies how domain fine-tuning affects factuality, faithfulness, and hallucination in a RAG system for FILKOM UB academic information. Compares standard QA fine-tuning with RAFT on Qwen2.5-1.5B-Instruct using 4-bit QLoRA, with a multilingual-e5 retriever over FAISS and Qwen2.5-7B as dataset generator and LLM judge. Includes the research proposal and a pilot run in Google Colab.',
    tech_stack: 'Python, Qwen2.5, QLoRA (PEFT), FAISS, multilingual-e5, Google Colab',
    image_path: '/assets/images/projects/slm-rag-pilot.webp',
    image_fit: 'contain',
    link: null,
    github_link: 'https://github.com/RusdiansyahAlief19/finetuning-slm-rag-informasi-akademik'
  },
  {
    id: 'project-bisindo',
    short: 'BISINDO',
    ai_label: 'AI / Computer Vision',
    title: 'BISINDO Gesture Recognition & Sign Language Detector',
    category: 'Computer Vision',
    description: 'Developed a computer vision prototype for real-time detection and translation of Indonesian Sign Language (BISINDO) based on 21 hand landmark coordinates per frame, with low-latency processing.',
    tech_stack: 'Python, OpenCV, MediaPipe, NumPy',
    image_path: '/assets/images/projects/bisindo.webp',
    link: null,
    github_link: 'https://github.com/RusdiansyahAlief19/BISINDO-Sign-Language-Detection'
  },
  {
    id: 'project-phagos',
    short: 'PhagOS',
    ai_label: 'AI / RAG · Security',
    title: 'PhagOS: Virtual SOC Analyst with Hybrid RAG',
    category: 'Cybersecurity · HOLOGY 9.0 (Universitas Brawijaya)',
    description: 'A virtual SOC analyst for campuses, small businesses, and local agencies without a security team. Turns Suricata logs into per-host risk scores (percentile scoring against a historical baseline) and an attack timeline, and explains alerts in Indonesian through a RAG chatbot (FAISS + BM25 with RRF, Gemini) that cites MITRE ATT&CK. Log ingestion is signed with HMAC-SHA256 with replay protection, and the system stays advisory-only.',
    tech_stack: 'Python, Suricata, FAISS, BM25, Google Gemini, MITRE ATT&CK',
    image_path: '/assets/images/projects/phagos-threat-model.webp',
    image_fit: 'contain',
    link: null,
    github_link: 'https://github.com/RusdiansyahAlief19/PhagOS'
  },
  {
    id: 'project-pulih',
    short: 'PULIH',
    title: 'PULIH: Official Eruption Information for Evacuees, Even Offline',
    category: 'MAGMA API Hackathon 2026',
    description: 'Keeps official volcano information reaching evacuees when the internet goes down. Pulls status and PVMBG recommendations as-is from the MAGMA Indonesia API and spreads them through a QR-linked posko page that works offline (PWA), a printable A4 posko sheet, an SMS bot for basic phones, and automatic alerts that highlight exactly which words of a recommendation changed.',
    tech_stack: 'Python, FastAPI, PWA, SMS Gateway, Leaflet, pytest, Docker',
    image_path: '/assets/images/projects/pulih-posko.webp',
    link: null,
    github_link: 'https://github.com/RusdiansyahAlief19/pulih-hackathon'
  },
  {
    id: 'project-karhutla',
    short: 'Karhutla IDC',
    ai_label: 'AI / Data Science',
    title: 'Karhutla IDC: Sumatra Forest & Land Fire Risk Pipeline',
    category: 'Data Science · Geospatial Forecasting',
    description: 'A reproducible pipeline for forest and land fires in Sumatra from 2015 to 2026. Joins over 836 thousand VIIRS hotspots to 154 regencies, builds monthly and yearly panels, tests hypotheses on concentration and peatland, and forecasts one-to-three-month fire risk with gradient boosting and a Poisson GLM under ENSO scenarios for the team dashboard.',
    tech_stack: 'Python, GeoPandas, LightGBM, scikit-learn, SHAP, pandas, pytest',
    image_path: null,
    highlight: '836K hotspots · 154 regencies · 2015-2026',
    link: null,
    github_link: 'https://github.com/RusdiansyahAlief19/Karhutla_IDC'
  },
  {
    id: 'project-buddle',
    short: 'Buddle',
    title: 'Buddle (smartStudyTimer): Study Timer & Productivity App',
    category: 'Productivity Web App',
    description: 'Built a study-time management web app that supports the Pomodoro and Flowtime techniques, with focus progress visualization. Designed a responsive, interactive UI with Tailwind CSS and Alpine.js, and deployed the app independently on Railway.',
    tech_stack: 'Laravel, Alpine.js, Tailwind CSS, Railway',
    image_path: '/assets/images/projects/buddle-app.webp',
    link: null,
    github_link: 'https://github.com/RusdiansyahAlief19/smart-study-timer'
  },
  {
    id: 'project-cosmos-ai',
    short: 'COSMOS AI',
    ai_label: 'AI / Local LLM',
    title: 'COSMOS AI: 3D Universe Explorer with a Local AI Guide',
    category: 'Interactive 3D Web App',
    description: 'An interactive Three.js universe where you spawn and explore planets, stars, galaxies, nebulae, and black holes. A local Ollama model chats about space and can add objects to the scene, facts are grounded with NASA Exoplanet Archive data, and space images are generated for free through Pollinations.',
    tech_stack: 'JavaScript, Three.js, Ollama, NASA Exoplanet Archive',
    image_path: null,
    highlight: 'Three.js · Ollama · NASA data',
    link: null,
    github_link: 'https://github.com/RusdiansyahAlief19/COSMOSAI'
  },
  {
    id: 'project-tiny-haven',
    short: 'Tiny Haven',
    title: 'Tiny Haven: Cozy Miniature World Builder Game',
    category: 'Game · Computer Graphics Course',
    description: 'A relaxing diorama builder: place trees, stone walls, tents, campfires, and lanterns on a small night-time meadow. Has a free build mode and an adventure mode with three themed levels (forest, autumn, snow) that unlock new tools, plus a day-night cycle and weather. Built with Team Tulip.',
    tech_stack: 'Godot 4, GDScript',
    image_path: '/assets/images/projects/tiny-haven.webp',
    link: null,
    github_link: 'https://github.com/RusdiansyahAlief19/tiny-haven'
  },
  {
    id: 'project-desa-suru',
    short: 'Desa Suru',
    title: 'Desa Suru: Official Village Profile Website',
    category: 'Community Service · Web',
    description: 'Village profile website for Desa Suru, Doko District, Blitar Regency, built as our first community program for the village. Covers the village profile, local potential (agriculture, small businesses, and the Situs Suru heritage site), demographics, and contact pages.',
    tech_stack: 'Next.js, Vercel',
    image_path: '/assets/images/projects/desa-suru.webp',
    link: 'https://desa-suru.vercel.app',
    github_link: 'https://github.com/RusdiansyahAlief19/DesaSuru'
  },
  {
    id: 'project-sab',
    short: 'SAB Tour & Travel',
    title: 'SAB Tour & Travel: Landing Page & Web Platform',
    category: 'Landing Page',
    description: 'Designed and launched a modern, responsive landing page for travel service provider SAB Tour & Travel. Managed the integration of the tour package catalog display, refined the visual branding, and organized systematic digital bookkeeping.',
    tech_stack: 'HTML, Tailwind CSS, Vercel',
    image_path: '/assets/images/projects/sab-tour.webp',
    link: null,
    github_link: null
  }
];

// Newest first. The research internship has no dates in the CV, so none are shown.
export const experiences = [
  {
    period: null,
    type: 'Research',
    title: 'Research Intern: Natural Language Processing (NLP) & Sequential Recommendation',
    organization: 'Intelligent System Laboratory, Universitas Brawijaya',
    description: 'Worked on NLP research as part of the laboratory internship program. Conducted an in-depth literature review of the BSARec paper to identify research gaps, reproduced its experiments, and translated the gaps into candidate research directions.'
  },
  {
    period: 'August 2026 - December 2026',
    type: 'Teaching',
    title: 'Teaching Assistant: Systems Analysis and Design (APS)',
    organization: 'Faculty of Computer Science, Universitas Brawijaya',
    description: 'Mentored and evaluated dozens of students throughout the Software Development Life Cycle (SDLC). Taught database modeling with Entity Relationship Diagrams (ERD), system workflow diagrams, and interactive prototyping in Figma, from design to a functional, test-ready system.'
  },
  {
    period: 'August 2024 - December 2026',
    type: 'Work',
    title: 'Full-Stack Developer & IT Support',
    organization: 'SAB Tour & Travel',
    description: 'Designed, developed, and maintained an end-to-end operational web platform and travel package booking portal, covering order data, tour catalogs, and internal financial record-keeping. Managed server configuration, cloud deployment workflows, and domains.'
  },
  {
    period: 'December 2023 - April 2024',
    type: 'Internship',
    title: 'Software Engineering Intern',
    organization: 'PT. Finnet Indonesia',
    stack: 'React.js · Go (Golang) · Docker',
    description: 'Built React.js web interfaces to digitize internal manual workflows and Go (Golang) backend modules for web feature data processing. Set up Docker development environments for consistent deployments, working in an Agile/Scrum team with Git.'
  }
];

export const education = [
  {
    period: 'August 2024 - Present',
    type: 'Education',
    title: "Bachelor's Degree in Informatics Engineering (S1)",
    organization: 'Universitas Brawijaya, Malang, East Java',
    description: 'Focus: Software Engineering, Data Structures & Algorithms, Systems Analysis & Design, Computer Networks.'
  },
  {
    period: 'July 2021 - July 2024',
    type: 'Education',
    title: 'Software Engineering',
    organization: 'SMK Telkom Malang, Malang, East Java',
    description: 'Focus: Object-Oriented Programming, Web Development, Databases.',
    photo: '/assets/images/highlights/smk-tour.webp',
    photo_caption: 'factory tour with XI RPL 6, December 2022'
  }
];

export const achievements = [
  {
    year: '2026',
    title: 'Finalist: Business Festival ("BUFEST") 2026',
    organizer: 'HMDTIF FILKOM Universitas Brawijaya',
    theme: 'Data-Driven Business Innovation',
    certificate_no: '00459/HMDTIF FILKOM-UB/BISNIS/BUFEST/D/X/2026',
    description: 'Advanced to the national final by designing a business innovation proposal based on market data analytics modeling and intelligent technology integration.',
    certificate_link: '/docs/finalisLombaBussinesPlanUB.pdf'
  }
];

// Competition and organization entries shown below the BUFEST card.
export const activities = [
  {
    period: null,
    type: 'Competition',
    title: 'Business Plan Competition',
    organization: null,
    description: 'Actively participated in business plan competitions, developing and presenting business plans to judging panels, and took part in various other competitions to hone teamwork, problem-solving, and presentation skills.'
  },
  {
    period: '2025',
    type: 'Organization',
    title: 'Committee Chairperson: Industry Visit (RECON)',
    organization: 'Informatics Engineering Student Association (HMDTIF), Universitas Brawijaya',
    description: 'Led the organizing committee in planning and executing a student industry visit to Telkom Infrastruktur Surabaya, with full responsibility for budget, institutional permits, timelines, and coordination with industry stakeholders.'
  },
  {
    period: '2025 - 2026',
    type: 'Organization',
    title: 'Internal Resource Development (PSDI) / Human Resources Staff',
    organization: 'Informatics Engineering Student Association (HMDTIF), Universitas Brawijaya',
    description: 'Facilitated internal recruitment and member performance assessments, coordinated Leaderless Group Discussion (LGD) sessions and the Staff of the Month program, and managed internal communication to strengthen cross-division synergy.'
  }
];

// CH 08 Off Screen: life outside code (MC, community, volunteering, leadership, music, teaching).
// Photos live in elements/files/public/assets/images/offscreen/.
const OS = '/assets/images/offscreen/';
export const offScreen = {
  intro: [
    "Off screen, I'm usually holding a microphone: hosting podcasts and cultural events around Malang.",
    'During KKN I was the village vice-coordinator in Desa Suru, and I finished by teaching the kids at the village school.',
    'I also lead committees, sing with friends, volunteer, mentor new students and help the next batch of informatics students build their first systems.',
  ],
  roles: [
    { role: 'MC & Podcast Host', where: 'HMDTIF FILKOM UB' },
    { role: 'MC & Committee', where: 'Rumah Budaya Ratna, Malang' },
    { role: 'Village Vice-Coordinator', where: 'KKN MMD FILKOM 42, Desa Suru' },
    { role: 'Head of Committee', where: 'Upgrading Staff Muda, HMDTIF' },
    { role: 'Vocalist', where: 'a just-for-fun band with campus friends' },
    { role: 'Volunteer', where: 'Vitaswastha, play day with children with disabilities' },
    { role: 'Mentor', where: 'INTRIVIA, Informatics FILKOM UB' },
    { role: 'Teaching Assistant', where: 'Systems Analysis & Design' },
  ],
  skills: ['Public Speaking', 'Event Hosting', 'Leadership', 'Coordination', 'Mentoring', 'Stage Presence', 'Community Work', 'Teamwork'],
  links: {
    podcast: 'https://www.youtube.com/@HMDTIFFILKOMUB',
    kkn: 'https://www.instagram.com/mmd_filkom_42_suru/',
  },
  photos: {
    cutout: `${OS}cutout.webp`,
    selfie: `${OS}selfie.webp`,
    podcast: `${OS}podcast.webp`,
    ratna: `${OS}rbr.webp`,
    ratnaCrew: `${OS}rbr-group.webp`,
    intrivia: `${OS}intrivia-hd.webp`,
    intriviaCollage: `${OS}intrivia-collage.webp`,
    hmdtif: `${OS}hmdtif.webp`,
    selfieCurly: `${OS}selfie-curly.webp`,
    friends: `${OS}friends-stickers.webp`,
    kkn: `${OS}kkn.webp`,
    volunteer: `${OS}volunteer.webp`,
    staff: `${OS}staffmuda.webp`,
    band: `${OS}band.webp`,
    gorOwner: `${OS}gor-owner.webp`,
    gorCustomer: `${OS}gor-customer.webp`,
    gorStaff: `${OS}gor-staff.webp`,
    gorPay: `${OS}gor-pay.webp`,
    gorReceipt: `${OS}gor-receipt.webp`,
    gorWireframe: `${OS}gor-wireframe.webp`,
  },
};
