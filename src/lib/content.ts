export const meta = {
  name: 'Samarth Ganorkar',
  wordmark: 'SAMARTH GANORKAR',
  role: 'AI/ML engineer',
  email: 'samarthganorkar@gmail.com',
  github: 'https://github.com/whileTrueFalse',
  /* Country and timezone only, so a reader knows the working hours. The
     town, and any statement of citizenship or visa status, are personal
     detail a public page does not need to carry. */
  location: 'India (IST)',
};

export const hero = {
  stat: '80%',
  statLabel: 'accuracy, finance chatbot on RAG at Kaajori AI',
  eyebrow: 'Currently at Winbold Data Systems',
  headline: 'Machine learning that survives production.',
  subhead:
    'Multi-agent assistants that read markets, vision models grading grain on a live line, and the firewalls underneath them.',
  primary: 'See the work',
  secondary: 'Email me',
};

export const education = {
  degree: 'B.Tech',
  school: 'Deogiri Institute of Engineering and Management Studies',
  place: 'Aurangabad, India',
  period: '2021 — 2025',
};

/** Only repositories that actually contain code. Empty ones are left out. */
export type Repo = {
  name: string;
  url: string;
  language: string;
  blurb: string;
  /** Repository size in KB, as GitHub reports it. Real, not estimated. */
  sizeKb: number;
};

export const repos: Repo[] = [
  {
    name: 'FORGE',
    url: 'https://github.com/whileTrueFalse/FORGE',
    language: 'TypeScript',
    blurb: 'An execution sandbox for AI agents, with a policy engine in front of it.',
    sizeKb: 438,
  },
  {
    name: 'voice-bot',
    url: 'https://github.com/whileTrueFalse/voice-bot',
    language: 'JavaScript',
    blurb: 'A speaking clone of me, wired to a voice pipeline.',
    sizeKb: 597,
  },
  {
    name: 'TTV-v1.1',
    url: 'https://github.com/whileTrueFalse/TTV-v1.1',
    language: 'JavaScript',
    blurb: 'Text to video generation on the Replicate API, using seedance-1-pro.',
    sizeKb: 50,
  },
  {
    name: 'WinClock',
    url: 'https://github.com/whileTrueFalse/WinClock',
    language: 'C++',
    blurb: 'A native Windows world clock in a few MB of RAM. Alarms, meeting planner.',
    sizeKb: 1200,
  },
  {
    name: 'PaperPlane',
    url: 'https://github.com/whileTrueFalse/PaperPlane',
    language: 'TypeScript',
    blurb: 'A side build in TypeScript.',
    sizeKb: 140,
  },
];

export const clients = [
  'Winbold Data Systems',
  'Kaajori AI',
  'Sofueled Media',
  'Tutelr',
  'Smart India Hackathon',
];

export type Capability = {
  index: string;
  title: string;
  body: string;
  stack: string[];
  proof: string;
};

export const capabilities: Capability[] = [
  {
    index: '01',
    title: 'Models that ship',
    body: 'Detection and classification trained on your data, then put somewhere it has to keep working — a camera over a conveyor, not a notebook.',
    stack: ['PyTorch', 'TensorFlow', 'scikit-learn', 'YOLOv5', 'OpenCV'],
    proof: '30% efficiency gain grading rice and wheat in real time.',
  },
  {
    index: '02',
    title: 'Agents that do the work',
    body: 'Retrieval, tool calling and several agents splitting a job between them, with guardrails on what each one is allowed to touch.',
    stack: ['LLM tool calling', 'RAG', 'Vector search', 'Reinforcement learning'],
    proof: '80% accuracy on real-time market analysis and prediction.',
  },
  {
    index: '03',
    title: 'Security under the model',
    body: 'The part most ML work skips. Assessments, hardening and authentication, so the system holding your data is not the weak link.',
    stack: ['Penetration testing', 'Burp Suite', 'Wireshark', 'MFA', 'IDS/IPS'],
    proof: 'Hardened firewalls, VPNs and IDS/IPS across an entire network.',
  },
];

export type Role = {
  period: string;
  title: string;
  org: string;
  place: string;
  body: string;
};

export const roles: Role[] = [
  {
    period: 'Jan 2026 — now',
    title: 'AI/ML Engineer',
    org: 'Winbold Data Systems',
    place: 'McLean, Virginia, US',
    body: 'Multi-agent workflows that monitor equities and ETFs, read sentiment and run quantitative analysis, with LLMs wired to financial data APIs and an automated reporting layer on top.',
  },
  {
    period: 'Sep — Oct 2025',
    title: 'Machine Learning Intern',
    org: 'Sofueled Media',
    place: 'Panaji, India',
    body: 'YOLOv5 and CNN models for rice grain detection and wheat quality, with custom augmentation for varying light and texture. Tuned the pipeline for a 30% efficiency gain and faster inference on edge devices.',
  },
  {
    period: 'Feb — Jul 2025',
    title: 'Machine Learning Intern',
    org: 'Kaajori AI India',
    place: 'Aurangabad, India',
    body: 'An end-to-end finance chatbot on retrieval-augmented generation, LLMs and reinforcement learning, reaching 80% accuracy on stock market analysis and live queries.',
  },
  {
    period: 'Jul — Oct 2024',
    title: 'Cybersecurity Intern',
    org: 'Tutelr Inc.',
    place: 'Chennai, India',
    body: 'Vulnerability assessments and security audits on critical systems, then firewalls, VPNs and IDS/IPS hardened across the organisation network.',
  },
  {
    period: 'May — Sep 2024',
    title: 'Application Developer',
    org: 'Smart India Hackathon',
    place: 'Aurangabad, India',
    body: 'End-to-end encryption and an SSL certificate on a discussion forum, then its multi-factor authentication system for verified logins.',
  },
];

/**
 * The illustrated sections. Each figure stands for a stage of work I was
 * actually paid to do, and the attribution lives here rather than in the
 * component so it cannot drift away from the roles above — a test checks
 * every org below is one that appears in `roles`.
 */
export type Showcase = {
  id: string;
  title: string;
  org: string;
  period: string;
  result: string;
  note: string;
  caption: string;
  prompt: string;
};

export const showcase: Showcase[] = [
  {
    id: 'vision',
    title: 'Finding the grain',
    org: 'Sofueled Media',
    period: 'Sep — Oct 2025 · ML intern',
    result: '30% efficiency gain, and inference fast enough for edge devices.',
    note: 'I trained YOLOv5 and CNN models to grade rice and wheat on a live line. The model gets one pass to find every kernel before the belt carries it out of frame. The hard part was not accuracy in a notebook, it was holding that accuracy when the light on the line changed.',
    caption: 'the detector working the belt.',
    prompt: 'switch the lighting to see what broke.',
  },
  {
    id: 'network',
    title: 'Grading it',
    org: 'Sofueled Media',
    period: 'the stage after detection',
    result: 'Custom augmentation for varying light and texture.',
    note: 'Every kernel the detector finds goes through a small classifier that decides pass or reject. This is that network’s shape, running a live forward pass — the weights here are random rather than the trained ones, so treat it as the wiring diagram, not the model itself.',
    caption: 'features in on the left, a verdict on the right.',
    prompt: 'click a node to read its activation.',
  },
  {
    id: 'compute',
    title: 'Serving it',
    org: 'Kaajori AI India',
    period: 'Feb — Jul 2025 · ML intern',
    result: '80% accuracy on live stock market analysis.',
    note: 'The finance chatbot I built ran on retrieval: embed the question, embed the corpus, rank by similarity. The retrieval section below runs that same step in your browser, and this figure shows where it executed — WebGPU reaches the hardware, WASM falls back to the CPU and pays for it.',
    caption: 'a batch streaming across the device.',
    prompt: 'switch the backend.',
  },
  {
    id: 'training',
    title: 'How any of it got there',
    org: 'Every model above',
    period: 'the part nobody shows',
    result: 'No pretrained weights, no stored curve — this run is live.',
    note: 'Before a model grades grain or answers a question, it spends a few hundred epochs being wrong. This is that loop, on a toy set small enough to train while you watch: the curve is computed here, not replayed from a recording.',
    caption: 'loss falling, accuracy rising.',
    prompt: 'press replay to train a new one.',
  },
];

export const project = {
  name: 'Forge',
  tag: 'Prototype',
  body: 'A terminal engine that runs AI coding agents against synthetic company data instead of production. The init, attach, run, diff and approve lifecycle works end to end, and a policy engine intercepts wildcard selects, unscoped updates and stray HTTP calls.',
  stack: ['Node.js', 'TypeScript', 'Policy engine', 'CLI'],
};

export const faqs = [
  {
    q: 'What are you building right now?',
    a: 'Multi-agent AI workflows at Winbold Data Systems — assistants that watch markets in real time and write the reporting a human then signs off.',
  },
  {
    q: 'Why security alongside machine learning?',
    a: 'I started in security: assessments, firewalls, IDS/IPS and MFA design. Models reach production through infrastructure, and most ML work treats that infrastructure as somebody else’s problem. I do not.',
  },
  {
    q: 'What does end to end actually mean here?',
    a: 'Data in, model trained, service deployed, access controlled, result measured. On the grain project that meant the camera, the model and the line it runs on, not a notebook handed over at the end.',
  },
  {
    q: 'Can I see code?',
    a: 'Yes. Forge is the clearest example of how I build, and the rest is on GitHub.',
  },
];

export const closing = {
  line: 'Let’s build something that works end to end.',
  note: 'Open to AI/ML engineering roles and interesting problems.',
};
