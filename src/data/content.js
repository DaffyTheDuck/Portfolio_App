export const PROFILE = {
  name: "Mihir Bhave",
  title: "System Engineer",
  location: "Mumbai, India",
  email: "bhavemihir7.work@gmail.com",
  linkedin: "https://www.linkedin.com/in/daffyduck/",
  github: "https://github.com/DaffyTheDuck",
};


export const AVAILABILITY = "Open to software engineering roles and freelance projects";

export const HERO_STATS = [
  { num: "50K", label: "tables migrated" },
  { num: "Week → hours", label: "to compile a dossier section", compact: true },
  { num: "5", label: "developers led" },
];

export const ABOUT = {
  intro:
    "I'm Mihir, a system engineer based in Mumbai. I work at Trinamix Systems on Documantra, a product that processes purchase orders and invoices and turns purchase orders into Oracle sales orders. Before that I spent a year at Cere Labs, mostly on compliance tooling and a couple of large data migrations.",
  spaceNote: "The space theme is here because I like space. There's no bigger reason than that.",
  reading: ["Tharoorosaurus by Shashi Tharoor", "The Origin of Species by Charles Darwin"],
  playing:
    "GTA VI. Before that, most of the Resident Evil and Outlast games, the Call of Duty series up through WWII, and No Man's Sky.",
};


export const NAV_ITEMS = [
  { id: "about", label: "About" },
  { id: "work", label: "Work" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "education", label: "Education" },
  { id: "contact", label: "Contact" },
];


export const EXPERIENCES = [
  {
    role: "System Engineer",
    slug: "trinamix",
    peek: "Modified and improved Documantra for a client's specific requirements: purchase orders to sales orders, plus invoices, on Oracle EBS, ATP and OCI.",
    org: "Trinamix Systems Private Limited",
    location: "Mumbai, India (Remote)",
    start: "Jul 2026",
    end: "Present",
    startDate: new Date(2026, 6, 27),
    endDate: null,
    product: "Documantra",
    summary:
      "Documantra processes the purchase orders and invoices a business receives. It takes each purchase order through to a sales order in Oracle E-Business Suite, and sends anything it can't complete on its own to a person for review.",
    overallStats: [],
    highlights: [
      {
        title: "Documantra: purchase orders, sales orders and invoices",
        detail:
          "I modified and improved the existing Documantra code to fit a client's specific needs and requirements, using Python and SQL. Their workflow handles hundreds of purchase orders a week, along with invoices, across Oracle E-Business Suite, Autonomous Transaction Processing (ATP) and Oracle Cloud Infrastructure. In UAT, 47 of 50 POs (94%) processed straight through and the other 3 went to human review.",
        stats: [{ num: "94%", label: "Straight through in UAT" }, { num: "3", label: "Of 50 sent to review" }],
        techStack: ["Python", "SQL", "Oracle EBS", "Oracle ATP", "OCI"],
      },
    ],
    note: null,
  },
  {
  role: "Software Developer",
  slug: "cere-labs",
  peek: "Led a team of 5 on FDA eCTD dossier automation covering all of 3.2.S and 3.2.P, and took over Simple Data Sync, a migration product, and finished its stalled 50K-table migration.",
  org: "Cere Labs Pvt Ltd.",
  location: "Mumbai, India",
  start: "Jul 2025",
  startDate: new Date(2025, 6, 1),
  end: "Jul 2026",
  endDate: new Date(2026, 6, 25),
  overallStats: [
    { num: "5", label: "Developers led" },
    { num: "4+", label: "Deployments shipped" },
    { num: "3", label: "Client training sessions" },
  ],
  highlights: [
    {
      title: "FDA eCTD Dossier Automation",
      detail:
        "I led a team of 5 on a product that automates FDA eCTD dossier generation, covering the entire 3.2.S (drug substance) and 3.2.P (drug product) sections of Module 3. Each dossier needs 100+ documents, most of which used to be done by hand. Part of this also involved restructuring the regulatory datasets that fed into it, since the raw data wasn't usable as is. It's currently in UAT, being tested against 15+ dossier types, more than the client typically produces in a year. One section that used to take about a week to compile now takes a few hours.",
      stats: [
        { num: "100+", label: "Docs / dossier" },
        { num: "Week → hours", label: "Section compile time", compact: true },
      ],
      techStack: ["Python", "React", "MySQL", "LLM", "OCR", "FastAPI"],
    },
    {
      title: "Simple Data Sync",
      detail:
        "Simple Data Sync is a product for SAP-to-SAP and SQL-to-SQL migration. Its 50,000-table migration had stalled after the original project owner left. I took it over and finished it.",
      stats: [{ num: "50K", label: "Tables migrated" }],
      techStack: ["Python", "React", "MySQL", "SAP HANA", "FastAPI"],
    },
  ],
  note: "There was also the regular day-to-day work: production releases on Docker, client calls, and being part of a 12-person Agile team (reviews, debugging, system design).",
},
];



export const PROJECTS = [
  {
    slug: "munch",
    name: "Munch",
    stage: "In development",
    status: "Personal project · available on request · public release planned",
    tagline: "AI Calorie & Macro Tracker",
    peek: "A personal AI calorie and macro tracker I built for my own use, as a web app and an Android app. Available on request, with a public release planned. Log meals in any language or with a photo, with USDA-checked numbers and an on-device meal planner.",
    description:
      "Munch is a personal project that I built for my own use. It isn't publicly released yet, but I plan to release it, and it is available to use on request. It exists as a web app and an Android app (Expo, React Native) that share one TypeScript core. You log a meal in plain language, in any language or cuisine, or with a photo, and it turns that into calories and macros you can check and correct. The log stays on your device.",
    bullets: [
      "The model's estimate is checked against USDA FoodData Central and only replaced when name, macros and energy density all agree. Otherwise it stays labelled \"est.\", so every entry shows where its numbers came from.",
      "Meal plans come from a deterministic optimiser, not an LLM: diet and allergy filters, a convex portion solver and Thompson-sampling taste learning. Over 600 random scenarios it had 0 rule violations and 0.70% mean calorie error, at about 18 ms per plan, on the device.",
      "AI calls fail over across Gemini, Claude and Groq, with Zod-validated output and one automatic repair. The coach is a LangGraph agent whose tools run on the device against local data.",
      "The API is containerised and runs on Google Cloud Run. Firebase Auth (Google sign-in) and Firestore handle optional cross-device sync and keep the daily AI allowance across container restarts, authenticating with the service's own identity instead of a key file. Sign-in is limited to an allow-list, with a per-user daily limit.",
      "190+ automated tests, plus CI that runs the type-check, tests and build on every push.",
    ],
    tags: ["TypeScript", "React", "React Native (Expo)", "Google Cloud Run", "Firebase", "Node.js", "LangGraph", "Gemini", "USDA FoodData Central"],
  },
  {
    name: "ReguLens",
    slug: "regulens",
    stage: "In development",
    status: "Not publicly released",
    peek: "Checks internal policy against regulatory guidelines, including the RBI's, and flags gaps automatically.",
    tagline: "AI Compliance Copilot",
    description:
      "Checks whether internal policy lines up with regulatory guidelines, including RBI's, and flags gaps automatically. Built with Python and Streamlit.",
    bullets: [
      'Matching is done in two steps: a semantic search first, then a cross-encoder reranker that checks the language more closely, since it needs to tell a "must" from a "may".',
      "When a gap is found, Gemini 1.5 Flash drafts a remediation plan and summary, so there's a starting point instead of a blank page.",
    ],
    tags: ["Python", "Streamlit", "Vector Search", "Cross-Encoder", "Gemini 1.5 Flash"],
  },
];


export const SKILL_GROUPS = [
  { label: "Languages", items: ["Python", "TypeScript", "JavaScript", "SQL"] },
  { label: "Frameworks", items: ["FastAPI", "Node.js", "React", "React Native", "Streamlit"] },
  { label: "AI", items: ["LLMs", "Gemini", "Claude", "Groq", "LangGraph", "Tool-calling", "Prompt engineering", "Validated output", "Evaluations & testing"] },
  { label: "Retrieval", items: ["Vector databases", "Semantic search", "Cross-encoder reranking", "OCR"] },
  { label: "Cloud & Tools", items: ["Docker", "Cloud Run", "Firebase", "OCI", "RabbitMQ", "Git", "Linux", "CI/CD"] },
];

/* where each skill was used and what for: [[project or job slugs], note] */
export const SKILL_NOTES = {
  Python: [["trinamix", "cere-labs", "regulens"], "Documantra, dossiers, copilot"],
  TypeScript: [["munch"], "One core for web and Android"],
  SQL: [["trinamix", "cere-labs"], "Documantra, 50K-table migration"],
  FastAPI: [["cere-labs"], "Dossier pipeline services"],
  "Node.js": [["munch"], "The app's API"],
  React: [["cere-labs", "munch"], "Dossier tool, web app"],
  "React Native": [["munch"], "Android app, with Expo"],
  Streamlit: [["regulens"], "The whole interface"],
  LLMs: [["cere-labs", "munch", "regulens"], "Dossiers, meal logs, fix plans"],
  Gemini: [["munch", "regulens"], "Meal estimates, remediation plans"],
  Claude: [["munch"], "Failover for AI calls"],
  Groq: [["munch"], "Failover for AI calls"],
  LangGraph: [["munch"], "The coaching agent"],
  "Tool-calling": [["munch"], "Coach tools that run on-device"],
  "Validated output": [["munch"], "Schema checks on every AI reply"],
  "Evaluations & testing": [["munch"], "190+ tests, 600 planner scenarios"],
  "Vector databases": [["regulens"], "Storing policy and clause vectors"],
  "Semantic search": [["regulens"], "First pass over the clauses"],
  "Cross-encoder reranking": [["regulens"], "Telling a \u201cmust\u201d from a \u201cmay\u201d"],
  OCR: [["cere-labs"], "Reading dossier documents"],
  Docker: [["cere-labs"], "4+ production deployments"],
  "Cloud Run": [["munch"], "Hosts the API"],
  Firebase: [["munch"], "Sign-in and sync"],
  OCI: [["trinamix"], "Where Documantra runs"],
  "CI/CD": [["munch"], "Checks and build on every push"],
};


export const VOLUNTEERING = [
  {
    role: "Mentor",
    org: "Nakshatra (Unstop national hackathon)",
    date: "Apr 2026",
    desc: "Mentored 20 teams on their AI/ML and LLM projects.",
  },
  {
    role: "Contributor",
    org: "OpenWISP",
    date: "Dec 2019 – Jan 2020",
    desc: "Made major code upgrades to OpenWISP-Users and OpenWISP-IPAM, moving them from Python 2 to 3 and Django 2 to 3, resolving dependency conflicts and fixing tests along the way.",
  },
];


export const EDUCATION = [
  {
    school: "A.P. Shah Institute of Technology",
    degree: "B.E., Computer Science (AI & ML)",
    date: "Dec 2021 – Jun 2025",
    detail: "CGPA 7.75 / 10.0",
  },
  { school: "Royal Junior College", degree: "HSC", date: "Jun 2021", detail: null },
  { school: "I.E.S Chandrakant Patkar Vidyalaya", degree: "SSC", date: "Jun 2019", detail: null },
];


export const SECTION_IDS = ["hero", "about", "work", "projects", "skills", "volunteering", "education", "contact"];

export const WAYPOINTS = [
  { id: "hero", label: "Home", detail: "Mihir Bhave", colors: ["#FFE3B0", "#F2B872", "#7A4A1A"], ring: true },
  { id: "work", label: "Work", detail: "Trinamix Systems", colors: ["#FFD8B8", "#D9763F", "#7A3A1E"], ring: false },
  { id: "projects", label: "Projects", detail: "Munch · ReguLens", colors: ["#CFE8FF", "#5B8FD9", "#2E4E80"], ring: true },
  { id: "skills", label: "Skills", detail: "Tools of the trade", colors: ["#EAD9FF", "#9A7AFF", "#5C3FA0"], ring: false, moons: 3 },
  { id: "volunteering", label: "Volunteering", detail: "Outside the day job", colors: ["#FFF3D6", "#E8B95E", "#9C7726"], ring: false, moons: 1 },
  { id: "education", label: "Education", detail: "How it started", colors: ["#E3F3E8", "#7FBE9E", "#3E7A5C"], ring: true },
  { id: "contact", label: "Contact", detail: "Say hello", colors: ["#FFFFFF", "#BFE8FF", "#5FA8D9"], ring: false, glow: true, pulse: true },
];

