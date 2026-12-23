// ============================================================
//  PORTFOLIO CONTENT — edit everything in this single file.
//  Every section reads from here, so updating the site never
//  requires touching component code.
// ============================================================

export const profile = {
  name: "Harish Kumar V",
  shortName: "Harish",
  initials: "HK",
  role: "Computer Science and Engineering Undergraduate",
  version: "VERSION 1.0 — OPEN TO OPPORTUNITIES",
  versionShort: "VERSION 1.0",
  headline: ["Curious mind.", "Clean code.", "Real products."],
  summary:
    "Harish Kumar V — CSE undergrad building full-stack web applications, Python data tools and practical AI projects.",
  lede: "CSE undergraduate building full-stack web apps, Python data tools and practical AI projects — currently interning in Java at Persevex.",
  location: "Chennai, India",
  email: "bcdharish@gmail.com",
  phone: "+91 73586 94499",
  resumeUrl: "/resume.pdf",
  resumeFileName: "Harish_Kumar_V_Resume.pdf",
  availability: "Open to internship & full-time opportunities",
  socials: {
    github: "https://github.com/HARI19092006",
    linkedin: "https://www.linkedin.com/in/harish-kumar-77675b330/",
  },
};

// Quick facts cycled inside the floating hero card.
export type HeroFact = {
  index: string;
  title: string;
  subtitle: string;
  meta: string;
  icon: "education" | "internship" | "course" | "location";
};

export const heroFacts: HeroFact[] = [
  {
    index: "01 / 04",
    title: "CGPA 8.93 / 10",
    subtitle: "B.Tech · Computer Science and Engineering",
    meta: "2024 – 2028 · SRM IST",
    icon: "education",
  },
  {
    index: "02 / 04",
    title: "Java Training & Intern",
    subtitle: "Persevex · Remote",
    meta: "NOV 2026 – FEB 2027",
    icon: "internship",
  },
  {
    index: "03 / 04",
    title: "Full-Stack Developer Course",
    subtitle: "Besant Technologies",
    meta: "ONGOING",
    icon: "course",
  },
  {
    index: "04 / 04",
    title: "Based in Chennai",
    subtitle: "Open to internship & full-time roles",
    meta: "AVAILABLE NOW",
    icon: "location",
  },
];

// ------------------------------------------------------------
//  CHAPTER 01 — LEARN
// ------------------------------------------------------------

export const education = {
  institution: "SRM Institute of Science and Technology, Ramapuram",
  degree: "B.Tech in Computer Science and Engineering",
  period: "2024 — 2028 (EXPECTED)",
  cgpa: "8.93",
  school: {
    name: "Little Flower Matric Higher Secondary School, Moulivakkam",
    detail: "Higher Secondary (12th) — 80%  ·  SSLC (10th) — 88%",
  },
};

export type Skill = {
  name: string;
  /** Short, factual note on where the skill has been applied. */
  trace?: string;
};

export type SkillOrbit = {
  id: string;
  label: string;
  color: string;
  /** Ellipse radii in the 1000 × 560 orbit coordinate space. */
  rx: number;
  ry: number;
  tilt: number;
  skills: Skill[];
};

export const skillOrbits: SkillOrbit[] = [
  {
    id: "languages",
    label: "Languages",
    color: "#8fb5ff",
    rx: 330,
    ry: 132,
    tilt: -10,
    skills: [
      { name: "Java", trace: "Persevex — Java training & internship (Nov 2026 – Feb 2027)." },
      { name: "Python", trace: "AI Fitness & Nutrition project, Student Mark Analyzer and TensorFlow work." },
      { name: "JavaScript", trace: "CampusConnect — event search, RSVP and event management." },
    ],
  },
  {
    id: "frameworks",
    label: "Frameworks & Libraries",
    color: "#9fb8ff",
    rx: 255,
    ry: 196,
    tilt: 14,
    skills: [
      { name: "Django", trace: "Bank Management System — records, search and loan dashboards." },
      { name: "React.js", trace: "Dkoder Placement Compass — 27-mission recommender and 3D compass." },
      { name: "Node.js", trace: "Part of my core web development stack." },
      { name: "HTML", trace: "CampusConnect and the Bank Management System web interface." },
      { name: "CSS", trace: "CampusConnect and the Bank Management System web interface." },
      { name: "Bootstrap", trace: "Front-end styling toolkit for responsive web interfaces." },
      { name: "TensorFlow", trace: "AI Fitness & Nutrition — GPU-enabled Python pipeline." },
      { name: "MobileNetV2", trace: "AI Fitness & Nutrition — model backbone." },
      { name: "Pandas", trace: "Student Mark Analyzer — grade calculation and report generation." },
    ],
  },
  {
    id: "data",
    label: "Data & Storage",
    color: "#7dd3fc",
    rx: 380,
    ry: 168,
    tilt: -5,
    skills: [
      { name: "MySQL", trace: "Bank Management System — 4,500+ customer records." },
      { name: "CSV / Excel", trace: "Bank Management System — bulk import and export." },
      { name: "localStorage", trace: "CampusConnect RSVPs and Dkoder Placement Compass progress." },
    ],
  },
  {
    id: "platforms",
    label: "Platforms & Tools",
    color: "#b7c8ff",
    rx: 292,
    ry: 232,
    tilt: 9,
    skills: [
      { name: "VS Code", trace: "Daily editor for projects and coursework." },
      { name: "Antigravity", trace: "Editor and AI-assisted development tool in my toolkit." },
      { name: "CUDA", trace: "AI Fitness & Nutrition — GPU acceleration." },
      { name: "cuDNN", trace: "AI Fitness & Nutrition — GPU acceleration." },
      { name: "WSL2", trace: "Linux development environment on Windows." },
      { name: "Ubuntu", trace: "Linux development environment." },
    ],
  },
];

// ------------------------------------------------------------
//  CHAPTER 02 — BUILD
// ------------------------------------------------------------

export type FlowIcon =
  | "layout"
  | "search"
  | "database"
  | "wallet"
  | "table"
  | "brain"
  | "cpu"
  | "layers"
  | "scan"
  | "compass"
  | "list"
  | "drive"
  | "calendar"
  | "check"
  | "settings"
  | "clipboard"
  | "chart"
  | "chartLine"
  | "filter"
  | "file";

export type FlowNode = {
  id: string;
  title: string;
  subtitle: string;
  icon: FlowIcon;
  /** Position in the staggered 5-node architecture map. */
  slot: "left" | "top-mid" | "top-right" | "bottom-mid" | "bottom-right";
};

export type Project = {
  id: string;
  title: string;
  category: string;
  summary: string;
  tags: string[];
  accent: string;
  links: { live?: string; repo?: string };
  buildLog: string[];
  flow: FlowNode[];
};

export const projects: Project[] = [
  {
    id: "bank-management",
    title: "Bank Management System",
    category: "Full-Stack Web App",
    summary:
      "A Django and MySQL application that organises 4,500+ customer records, with search, loan dashboards and CSV/Excel import–export built in.",
    tags: ["Django", "MySQL", "CSV / Excel", "Python"],
    accent: "#8fb5ff",
    links: {
      repo: "https://github.com/HARI19092006",
    },
    buildLog: [
      "Developed a Django + MySQL application to manage 4,500+ customer records.",
      "Built search and loan dashboards that keep customer lending easy to review.",
      "Added CSV and Excel import/export so records can move in and out in bulk.",
    ],
    flow: [
      { id: "app", title: "Django app", subtitle: "WEB INTERFACE", icon: "layout", slot: "left" },
      { id: "search", title: "Search & records", subtitle: "CUSTOMER LOOKUP", icon: "search", slot: "top-mid" },
      { id: "db", title: "MySQL", subtitle: "4,500+ RECORDS", icon: "database", slot: "top-right" },
      { id: "loans", title: "Loan dashboards", subtitle: "LENDING OVERVIEW", icon: "wallet", slot: "bottom-mid" },
      { id: "csv", title: "CSV · Excel sync", subtitle: "IMPORT · EXPORT", icon: "table", slot: "bottom-right" },
    ],
  },
  {
    id: "ai-fitness",
    title: "AI Fitness & Nutrition",
    category: "AI · Computer Vision",
    summary:
      "A fitness and nutrition recommendation project powered by a GPU-enabled Python and TensorFlow pipeline built on MobileNetV2.",
    tags: ["Python", "TensorFlow", "MobileNetV2", "CUDA", "cuDNN"],
    accent: "#7dd3fc",
    links: {
      repo: "https://github.com/HARI19092006",
    },
    buildLog: [
      "Configured a GPU-enabled Python and TensorFlow pipeline with CUDA and cuDNN.",
      "Used MobileNetV2 as the model backbone for the fitness and nutrition recommendation project.",
      "Project work across Python, deep learning and GPU-accelerated training.",
    ],
    flow: [
      { id: "py", title: "Python pipeline", subtitle: "PYTHON", icon: "layers", slot: "left" },
      { id: "tf", title: "TensorFlow", subtitle: "DEEP LEARNING", icon: "brain", slot: "top-mid" },
      { id: "mnv2", title: "MobileNetV2", subtitle: "MODEL BACKBONE", icon: "scan", slot: "top-right" },
      { id: "gpu", title: "CUDA · cuDNN", subtitle: "GPU ACCELERATION", icon: "cpu", slot: "bottom-mid" },
      { id: "rec", title: "Fitness & nutrition", subtitle: "RECOMMENDATIONS", icon: "chart", slot: "bottom-right" },
    ],
  },
  {
    id: "dkoder-compass",
    title: "Dkoder Placement Compass",
    category: "Frontend · 3D Interaction",
    summary:
      "A frontend-only placement-prep app that turns a quick mood, focus and time check-in into one of 27 focused missions — with a 3D compass and saved progress.",
    tags: ["React 18", "TypeScript", "Vite", "Three.js", "Motion", "Vercel"],
    accent: "#a78bfa",
    links: {
      repo: "https://github.com/HARI19092006",
    },
    buildLog: [
      "Built a frontend-only placement-prep app with React 18, TypeScript and Vite.",
      "Suggests one of 27 missions from a quick mood, focus and time check-in.",
      "Added a 3D compass with Three.js and Motion, saved progress in localStorage and deployed on Vercel.",
    ],
    flow: [
      { id: "checkin", title: "Check-in", subtitle: "MOOD · FOCUS · TIME", icon: "check", slot: "left" },
      { id: "matcher", title: "Mission matcher", subtitle: "LOGIC", icon: "settings", slot: "top-mid" },
      { id: "missions", title: "27 missions", subtitle: "FOCUSED TASKS", icon: "list", slot: "top-right" },
      { id: "compass", title: "3D compass", subtitle: "THREE.JS · MOTION", icon: "compass", slot: "bottom-mid" },
      { id: "storage", title: "localStorage", subtitle: "SAVED PROGRESS", icon: "drive", slot: "bottom-right" },
    ],
  },
];

// ------------------------------------------------------------
//  CHAPTER 03 — EXPLORE
//  `window` is used for the flight-plan timeline (months 1–12).
// ------------------------------------------------------------

export type Mission = {
  id: string;
  role: string;
  org: string;
  /** Short label used on the flight radar. */
  short: string;
  /** Big clock readout shown while this mission is active. */
  clock: string;
  period: string;
  accent: string;
  tag: string;
  current?: boolean;
  status: string;
  log: string[];
  loadout: string[];
  /** Calendar window used by the playhead and mission clock. */
  window: { from: string; to: string };
  /** Timeline bar range (fraction of the 2024–2027 timeline). */
  bar: { from: string; to: string; open?: boolean };
};

export const missions: Mission[] = [
  {
    id: "srm",
    role: "B.Tech · Computer Science & Engineering",
    org: "SRM Institute of Science and Technology, Ramapuram",
    short: "SRM IST",
    clock: "2024",
    period: "2024 — 2028 (Expected)",
    accent: "#8fb5ff",
    tag: "EDUCATION",
    status: "Departure · Ramapuram, Chennai",
    log: [
      "Started B.Tech in Computer Science and Engineering at SRM IST, Ramapuram, Chennai.",
      "Maintaining a CGPA of 8.93 / 10 while building projects alongside coursework.",
      "Expected to graduate in 2028.",
    ],
    loadout: ["CGPA 8.93", "B.Tech CSE", "Chennai"],
    window: { from: "2024-01", to: "2024-12" },
    bar: { from: "2024-01", to: "2028-01", open: true },
  },
  {
    id: "besant",
    role: "Full Stack Developer Course",
    org: "Besant Technologies",
    short: "Besant Technologies",
    clock: "ONGOING",
    period: "Ongoing",
    accent: "#a3e635",
    tag: "TRAINING",
    status: "In progress · Full-stack training",
    log: [
      "Currently undergoing full-stack development training at Besant Technologies.",
      "Reinforcing the web stack used in my projects — HTML, CSS, JavaScript, React.js, Django and Node.js.",
      "Running alongside my degree and internship preparation.",
    ],
    loadout: ["HTML", "CSS", "JavaScript", "React.js", "Node.js"],
    window: { from: "2026-01", to: "2026-12" },
    bar: { from: "2026-01", to: "2026-12" },
  },
  {
    id: "persevex",
    role: "Java Training & Internship",
    org: "Persevex",
    short: "Persevex",
    clock: "NOV 2026",
    period: "Nov 2026 — Feb 2027",
    accent: "#a78bfa",
    tag: "CURRENT · INTERNSHIP",
    current: true,
    status: "Docked · Persevex (Remote)",
    log: [
      "Selected for a paid three-month Java training and internship program, working remotely.",
      "Month 1 focuses on structured Java training; months 2–3 move into domain-specific tasks.",
      "Weekly mentor reviews keep track of progress and code quality.",
    ],
    loadout: ["Java", "Remote", "Mentor reviews"],
    window: { from: "2026-11", to: "2027-02" },
    bar: { from: "2026-11", to: "2027-02" },
  },
];

// ------------------------------------------------------------
//  CHAPTER 04 — EVOLVE
// ------------------------------------------------------------

export type Certification = {
  issuer: string;
  title: string;
  status: string;
  state: "progress" | "done" | "ongoing";
  description: string;
  tags: string[];
  stamp: string;
};

export const certifications: Certification[] = [
  {
    issuer: "Oracle",
    title: "Java SE 21 Developer Professional",
    status: "In progress",
    state: "progress",
    description: "Working towards Oracle's professional certification for Java SE 21.",
    tags: ["Java", "Oracle"],
    stamp: "IN PROGRESS",
  },
  {
    issuer: "Besant Technologies",
    title: "Full Stack Developer Course",
    status: "Ongoing",
    state: "ongoing",
    description: "Hands-on full-stack development training, running alongside my degree.",
    tags: ["Full Stack", "Web"],
    stamp: "ONGOING",
  },
  {
    issuer: "Infosys Springboard",
    title: "Explore Machine Learning using Python",
    status: "Completed · Oct 2026",
    state: "done",
    description: "Machine learning foundations with Python, completed in October 2026.",
    tags: ["Python", "Machine Learning"],
    stamp: "COMPLETED",
  },
  {
    issuer: "Udemy",
    title: "Intro to AI: A Beginner's Guide to Artificial Intelligence",
    status: "Completed · Mar 2026",
    state: "done",
    description: "A beginner's foundation in artificial intelligence concepts.",
    tags: ["Artificial Intelligence"],
    stamp: "COMPLETED",
  },
];

//
export type Hackathon = {
  name: string;
  date: string;
  organiser: string;
  description: string;
  tags: string[];
  accent: string;
};

export const hackathons: Hackathon[] = [
  {
    name: "Dkoder 24-Hour Hackathon",
    date: "Oct 2026",
    organiser: "Dkoder",
    description:
      "Took part in Dkoder's 24-hour hackathon — a full day of rapid building, problem-solving and teamwork.",
    tags: ["24 hours", "Hackathon"],
    accent: "#8fb5ff",
  },
  {
    name: "Mini Hackathon · EmergeX 2K26",
    date: "Sep 2026",
    organiser: "VELS Institute of Science, Technology and Advanced Studies",
    description:
      "Participated in the mini hackathon at EmergeX 2K26, the technical symposium hosted by VELS.",
    tags: ["Mini Hackathon", "Symposium"],
    accent: "#a78bfa",
  },
];

export const strengths = [
  {
    icon: "puzzle",
    title: "Problem solving",
    description: "I enjoy breaking tricky problems into small, testable steps and working through them one at a time.",
  },
  {
    icon: "bug",
    title: "Debugging & persistence",
    description: "Comfortable digging into bugs and sticking with them until the fix is right.",
  },
  {
    icon: "languages",
    title: "Languages",
    description: "Tamil and English — I communicate and collaborate comfortably in both.",
    tags: ["Tamil", "English"],
  },
] as const;

// Navigation chapters used by the navbar, hero rail and scroll tracking.
export const chapters = [
  { id: "learn", number: "01", label: "Learn", full: "Education & skills", heading: "LEARN" },
  { id: "build", number: "02", label: "Build", full: "Projects", heading: "BUILD" },
  { id: "explore", number: "03", label: "Explore", full: "Experience & training", heading: "EXPLORE" },
  { id: "evolve", number: "04", label: "Evolve", full: "Achievements & contact", heading: "EVOLVE" },
] as const;
