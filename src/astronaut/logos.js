import { siPython, siTypescript, siJavascript, siFastapi, siNodedotjs, siReact, siStreamlit, siGooglegemini, siClaude, siLanggraph, siDocker, siGooglecloud, siFirebase, siRabbitmq, siGit, siLinux, siGithubactions, siMysql, siSap, siExpo } from "simple-icons";

/* Technology name -> [logo, a short word where the logo alone would be ambiguous].
   Anything not listed (SQL, OCR, Oracle and so on) has no logo here and stays as text. */
const LOGOS = {
  Python: [siPython],
  TypeScript: [siTypescript],
  JavaScript: [siJavascript],
  FastAPI: [siFastapi],
  "Node.js": [siNodedotjs],
  React: [siReact],
  "React Native": [siReact, "Native"],
  "React Native (Expo)": [siExpo, "Expo"],
  Streamlit: [siStreamlit],
  Gemini: [siGooglegemini],
  "Gemini 1.5 Flash": [siGooglegemini, "1.5 Flash"],
  Claude: [siClaude],
  LangGraph: [siLanggraph],
  Docker: [siDocker],
  "Cloud Run": [siGooglecloud, "Run"],
  "Google Cloud Run": [siGooglecloud, "Run"],
  Firebase: [siFirebase],
  RabbitMQ: [siRabbitmq],
  Git: [siGit],
  Linux: [siLinux],
  "CI/CD": [siGithubactions, "CI/CD"],
  MySQL: [siMysql],
  "SAP HANA": [siSap, "HANA"],
};

// brand colours too dark to see on the screens
const LIGHTER = { Expo: "#ffffff", MySQL: "#7fb4d8" };

/** The logo for a technology, or its name when there isn't one. */
export function tech(name) {
  const [icon, suffix] = LOGOS[name] || [];
  if (!icon) return [name];
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("class", "d-logo");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", name);
  svg.style.fill = LIGHTER[icon.title] || `#${icon.hex}`;
  const title = document.createElementNS(NS, "title"); // shown on hover
  title.textContent = name;
  const path = document.createElementNS(NS, "path");
  path.setAttribute("d", icon.path);
  svg.append(title, path);
  return suffix ? [svg, suffix] : [svg];
}
