import { PROFILE, AVAILABILITY, ABOUT, EXPERIENCES, PROJECTS, SKILL_GROUPS, VOLUNTEERING, EDUCATION, SKILL_NOTES } from "../data/content";
import { tech } from "./logos";

/* What the old machines say. Each station is told in short chapters, one screen each, so nothing needs
   scrolling. The short lines are condensed from data/content.js; the full wording stays on the
   main site, one link away. */

/* ---------- building blocks ---------- */

function el(tag, className, ...children) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.append(...children.filter((c) => c !== null && c !== undefined && c !== ""));
  return node;
}

function link(text, href, external, className) {
  const a = el("a", className, text);
  a.href = href;
  if (external) {
    a.target = "_blank";
    a.rel = "noopener noreferrer";
  }
  return a;
}

const lede = (text) => el("p", "d-lede", text);
const note = (text) => el("p", "d-note", text);
const chips = (items) => el("ul", "d-chips", ...items.map((t) => el("li", "", ...tech(t))));

/** Big numbers that count up when the chapter opens. */
function figures(items) {
  return el(
    "ul",
    "d-figures",
    ...items.map(({ num, label }) => {
      const b = el("b", "", num);
      b.dataset.count = num;
      return el("li", "", b, el("span", "", label));
    })
  );
}

const hero = (num, label) => {
  const b = el("b", "", num);
  b.dataset.count = num;
  return el("div", "d-hero", b, el("span", "", label));
};

/** Two bars, long and short. */
function compare(before, after, caption) {
  const bar = (kind, when, time, size) => {
    const fill = el("i", "");
    fill.style.setProperty("--w", size);
    return el("div", `d-bar ${kind}`, el("span", "", when), el("div", "d-track", fill), el("b", "", time));
  };
  return el("figure", "d-compare", el("figcaption", "", caption), bar("before", "Before", before, "100%"), bar("after", "Now", after, "9%"));
}

/** Rows of a short key and one sentence. */
const facts = (rows) => el("dl", "d-facts", ...rows.map(([k, v]) => el("div", "", el("dt", "", k), el("dd", "", v))));

/** A vertical line of steps. */
const steps = (rows) => el("ol", "d-steps", ...rows.map(([title, text]) => el("li", "", el("b", "", title), text ? el("span", "", text) : null)));

/* ---------- contact ---------- */

function emailRow() {
  const row = el("button", "d-action", el("span", "", "Email"), el("b", "", "Show address"));
  row.type = "button";
  row.addEventListener(
    "click",
    () => {
      const copy = el("button", "d-copy", "Copy");
      copy.type = "button";
      copy.addEventListener("click", () =>
        navigator.clipboard?.writeText(PROFILE.email).then(
          () => (copy.textContent = "Copied"),
          () => (copy.textContent = "Couldn't copy")
        )
      );
      row.replaceWith(el("div", "d-action", link(PROFILE.email, `mailto:${PROFILE.email}`), copy));
    },
    { once: true }
  );
  return row;
}

const action = (name, value, href, external) => {
  const a = link("", href, external, "d-action");
  a.append(el("span", "", name), el("b", "", value));
  return a;
};

/* ---------- skills: name, where it was used, what for ---------- */

const PLACES = { trinamix: ["Trinamix", "#ff9d4d"], "cere-labs": ["Cere Labs", "#5ff0ff"], munch: ["Munch", "#8dff7a"], regulens: ["ReguLens", "#b89cff"] };

function skill(name) {
  const [where, what] = SKILL_NOTES[name] || [[], ""];
  const tags = where.map((slug) => {
    const tag = el("em", "", PLACES[slug][0]);
    tag.style.setProperty("--t", PLACES[slug][1]);
    return tag;
  });
  return el("li", "", el("b", "", ...tech(name)), tags.length ? el("div", "", ...tags) : null, what ? el("span", "", what) : null);
}

/* ---------- the stations ---------- */

const job = (slug) => EXPERIENCES.find((j) => j.slug === slug);
const project = (slug) => PROJECTS.find((p) => p.slug === slug);

export const DOSSIERS = {
  about: () => ({
    kind: "About",
    title: "Hello, I'm Mihir",
    meta: `${PROFILE.title} · ${PROFILE.location}`,
    headline: { text: "Hello, I'm Mihir", label: "system engineer" },
    chapters: [
      ["Today", () => [lede("I build and run production systems."), steps([["Trinamix Systems", "Since Jul 2026: adapting Documantra, which processes purchase orders and invoices, to client needs"], ["Cere Labs", "A year of compliance tooling and large data migrations"]]), note(ABOUT.spaceNote)]],
      ["Off the clock", () => [facts([["Reading", ABOUT.reading[0]], ["Also", ABOUT.reading[1]], ["Playing", ABOUT.playing]])]],
    ],
  }),

  trinamix: () => {
    const j = job("trinamix");
    return {
      kind: "Experience",
      title: "Trinamix",
      meta: `${j.role} · ${j.start} to ${j.end} · Remote`,
      headline: { text: j.product, label: "purchase orders to sales orders" },
      link: ["Full story", `/classic.html#/work/${j.slug}`],
      chapters: [
        [
          "Documantra",
          () => [
            lede("Turns purchase orders into sales orders, and processes invoices."),
            steps([["Purchase orders → sales orders", "Each PO becomes a sales order in Oracle E-Business Suite"], ["Invoices", "Documantra processes these too"], ["Human review", "For whatever can't go straight through"]]),
          ],
        ],
        [
          "My work",
          () => [
            lede("Modified and improved the existing code for the client's needs."),
            figures(j.highlights[0].stats),
            facts([["Volume", "Hundreds of purchase orders a week, plus invoices"], ["Data", "Oracle ATP, on Oracle Cloud Infrastructure"]]),
            chips(j.highlights[0].techStack),
          ],
        ],
      ],
    };
  },

  "cere-labs": () => {
    const j = job("cere-labs");
    const [dossier, migration] = j.highlights;
    return {
      kind: "Experience",
      title: "Cere Labs",
      meta: `${j.role} · ${j.start} to ${j.end}`,
      headline: { count: 50000, label: "tables migrated" },
      link: ["Full story", `/classic.html#/work/${j.slug}`],
      chapters: [
        ["Overview", () => [lede("Two products: eCTD Dossier Automation and Simple Data Sync."), figures(j.overallStats), facts([["Also", "Production releases on Docker and client calls"], ["Team", "Part of a 12-person Agile team: reviews, debugging, system design"]])]],
        [
          "eCTD dossiers",
          () => [
            lede("Automating FDA eCTD dossier generation, with a team of 5."),
            compare("About a week", "A few hours", "Time to compile one section"),
            facts([
              ["Scope", "All of 3.2.S (drug substance) and 3.2.P (drug product)"],
              ["Scale", "100+ documents per dossier, most once done by hand"],
              ["Data", "Restructured the regulatory datasets that feed it"],
              ["Status", "In UAT, tested against 15+ dossier types"],
            ]),
            chips(dossier.techStack),
          ],
        ],
        [
          "Data Sync",
          () => [
            hero("50,000", "tables, SAP-to-SAP and SQL-to-SQL"),
            note("Simple Data Sync, a migration product."),
            steps([["Stalled", "The original project owner left"], ["Taken over", "I picked it up"], ["Finished", "All of it"]]),
            chips(migration.techStack),
          ],
        ],
      ],
    };
  },

  munch: () => {
    const p = project("munch");
    return {
      kind: "Project",
      title: p.name,
      meta: `${p.tagline} · ${p.stage}`,
      headline: { text: p.name, label: p.tagline },
      link: ["Full story", `/classic.html#/projects/${p.slug}`],
      chapters: [
        ["Overview", () => [lede("Log a meal in any language, or with a photo."), facts([["Apps", "Web and Android, sharing one TypeScript core"], ["Privacy", "Your log stays on your device"], ["Access", "Built for my own use. Available on request, public release planned"]]), chips(p.tags.slice(0, 4))]],
        [
          "Trust",
          () => [
            lede("Every number shows where it came from."),
            steps([["Model estimates", "From your words or your photo"], ["Checked against USDA FoodData Central", "Name, macros and energy density must all agree"], ["Otherwise marked “est.”", "Nothing is quietly replaced"]]),
          ],
        ],
        [
          "Planner",
          () => [
            lede("Meal plans from an optimiser, not an LLM."),
            figures([
              { num: "0", label: "rule violations in 600 scenarios" },
              { num: "0.70%", label: "mean calorie error" },
              { num: "18 ms", label: "per plan, on the device" },
            ]),
            chips(["Diet and allergy filters", "Convex portion solver", "Thompson-sampling taste learning"]),
          ],
        ],
        [
          "Under the hood",
          () => [
            facts([
              ["AI", "Fails over across Gemini, Claude and Groq, with validated output"],
              ["Coach", "A LangGraph agent whose tools run on the device"],
              ["Cloud", "Containerised API on Cloud Run, with Firebase sign-in and sync"],
              ["Quality", "190+ automated tests, run by CI on every push"],
            ]),
            chips(p.tags.slice(4)),
          ],
        ],
      ],
    };
  },

  regulens: () => {
    const p = project("regulens");
    return {
      kind: "Project",
      title: p.name,
      meta: `${p.tagline} · ${p.stage}`,
      headline: { text: p.name, label: p.tagline },
      link: ["Full story", `/classic.html#/projects/${p.slug}`],
      chapters: [
        [
          "How it works",
          () => [
            lede("Finds where internal policy and regulation disagree, including RBI guidelines."),
            steps([["Semantic search", "Finds the matching passages"], ["Cross-encoder rerank", "Reads closely enough to tell a “must” from a “may”"], ["Gap flagged", "Where the two don't line up"], ["Draft fix", "Gemini 1.5 Flash writes a remediation plan to start from"]]),
            chips(p.tags),
            note(p.status),
          ],
        ],
      ],
    };
  },

  skills: () => ({
    kind: "Skills",
    title: "Tools of the trade",
    meta: "What I work with",
    headline: { text: "Skills", label: "tools of the trade" },
    chapters: SKILL_GROUPS.map((g) => [g.label.replace("Cloud & Tools", "Cloud"), () => [el("ul", "d-skills", ...g.items.map(skill))]]),
  }),

  volunteering: () => {
    const [mentor, contributor] = VOLUNTEERING;
    return {
      kind: "Volunteering",
      title: "Outside the day job",
      meta: "Mentoring and open source",
      headline: { count: 20, label: "teams mentored" },
      chapters: [
        ["Mentoring", () => [hero("20", "teams mentored on their AI/ML and LLM projects"), facts([["Event", mentor.org], ["When", mentor.date]])]],
        ["Open source", () => [lede("Major code upgrades to OpenWISP-Users and OpenWISP-IPAM."), facts([["Upgrade", "Python 2 to 3 and Django 2 to 3"], ["Also", "Resolved dependency conflicts and fixed tests"], ["When", contributor.date]])]],
      ],
    };
  },

  education: () => ({
    kind: "Education",
    title: "How it started",
    meta: "School to engineering",
    headline: { text: "Education", label: "how it started" },
    chapters: [
      [
        "School",
        () => [
          lede("I was contributing to open source a few months after school."),
          steps([
            ["Jun 2019 · SSC", EDUCATION[2].school],
            ["Dec 2019 · OpenWISP", "Python and Django upgrades, as an open-source contributor"],
            ["Jun 2021 · HSC", EDUCATION[1].school],
          ]),
        ],
      ],
      [
        "Engineering",
        () => [
          lede("Graduated with a 7.75 CGPA out of 10."),
          steps([
            [EDUCATION[0].degree, `${EDUCATION[0].school} · ${EDUCATION[0].date}`],
            ["Jul 2025 · Cere Labs", "Software developer"],
            ["Apr 2026 · Nakshatra", "Mentored 20 hackathon teams"],
            ["Jul 2026 · Trinamix", "System engineer"],
          ]),
        ],
      ],
    ],
  }),

  contact: () => ({
    kind: "Contact",
    title: "Say hello",
    meta: AVAILABILITY,
    headline: { text: "Say hello", label: AVAILABILITY },
    chapters: [
      [
        "Reach me",
        () => [
          el(
            "div",
            "d-actions",
            emailRow(),
            action("LinkedIn", "in/daffyduck", PROFILE.linkedin, true),
            action("GitHub", "DaffyTheDuck", PROFILE.github, true),
            Object.assign(action("Resume", "Download PDF", "/resume.pdf"), { download: "Mihir_Bhave_Resume.pdf" })
          ),
        ],
      ],
    ],
  }),
};

/* ---------- full stories: walked through, one screen per stop, in the site's own full wording ---------- */

const sentences = (text) => text.split(/(?<=\.)\s+/);
const prose = (text) => {
  const [first, ...rest] = sentences(text);
  return [lede(first), rest.length ? el("p", "d-prose", rest.join(" ")) : null].filter(Boolean);
};
const stop = (title, text, ...extra) => [title, () => [...prose(text), ...extra.map((make) => make())]];
const stats = (items) => () => figures(items.map((s) => ({ num: s.num, label: s.label })));

export const STORIES = {
  trinamix: () => {
    const j = job("trinamix");
    const [h] = j.highlights;
    const parts = sentences(h.detail);
    const uat = parts.pop();
    return [
      stop(j.product, j.summary),
      stop("My work", parts.join(" "), () => chips(h.techStack)),
      stop("In testing", uat, stats(h.stats)),
    ];
  },

  "cere-labs": () => {
    const j = job("cere-labs");
    const [dossier, migration] = j.highlights;
    return [
      stop("The role", `${j.role} at ${j.org}, ${j.start} to ${j.end}.`, stats(j.overallStats)),
      stop(dossier.title, dossier.detail, () => chips(dossier.techStack)),
      stop(migration.title, migration.detail, stats(migration.stats), () => chips(migration.techStack)),
      stop("Day to day", j.note),
    ];
  },

  munch: () => {
    const p = project("munch");
    const titles = ["Numbers you can trust", "The meal planner", "AI that fails over", "In the cloud", "Testing"];
    return [stop("What it is", p.description, () => chips(p.tags)), ...p.bullets.map((b, i) => stop(titles[i] || p.name, b))];
  },

  regulens: () => {
    const p = project("regulens");
    return [stop("What it is", p.description, () => chips(p.tags)), stop("Matching", p.bullets[0]), stop("Fixing the gaps", p.bullets[1], () => note(p.status))];
  },
};

/* ---------- counting ---------- */

/** "50,000" -> counts from 0; "4+", "0.70%", "18 ms" keep their endings. */
export function countUp(node) {
  const match = /^([\d,]*\.?\d+)(.*)$/.exec(node.dataset.count);
  if (!match) return;
  const [, digits, suffix] = match;
  const target = parseFloat(digits.replace(/,/g, ""));
  const decimals = (digits.split(".")[1] || "").length;
  const start = performance.now();
  const tick = (now) => {
    const t = Math.min(1, Math.max(0, now - start) / 900);
    node.textContent = (target * (1 - Math.pow(1 - t, 3))).toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

