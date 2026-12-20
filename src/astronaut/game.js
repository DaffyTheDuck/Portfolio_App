import { DOSSIERS, STORIES, countUp } from "./content";
import { RUINS, ease, rect, disc, setPlate } from "./ruins";
import { grit, metal, nebula, ICONS } from "./textures";
import "./style.css";

/* An astronaut walks a dark planet with a torch, waking the old machines that hold each part of
   the portfolio. World units: x runs right, y is 0 at the ground and negative upwards. */

const $ = (id) => document.getElementById(id);
const canvas = $("scene");
const ctx = canvas.getContext("2d");
const shade = document.createElement("canvas"); // the darkness, with holes cut by light
const dark = shade.getContext("2d");
const terminal = $("terminal");
const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const touch = window.matchMedia("(pointer: coarse)").matches;

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;
const approach = (value, target, rate, dt) => lerp(value, target, 1 - Math.exp(-rate * dt));

const GAP = 1300; // between one ruin and the next
const sites = [
  ["about", "About", "#ffd9a0"],
  ["trinamix", "Trinamix", "#ff9d4d"],
  ["cere-labs", "Cere Labs", "#5ff0ff"],
  ["munch", "Munch", "#8dff7a"],
  ["regulens", "ReguLens", "#b89cff"],
  ["skills", "Skills", "#ff6fae"],
  ["volunteering", "Volunteering", "#ffd166"],
  ["education", "Education", "#8fb6ff"],
  ["contact", "Contact", "#e8f6ff"],
].map(([id, name, color], i) => ({ id, name, color, x: 1200 + i * GAP, charge: 0, power: 0 }));
const START = 500;
const CRUISE = 100; // how high the jetpack flies
const END = sites[sites.length - 1].x + 600;

/* seeded, so the landscape is the same every visit */
let seed = 11;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const stars = Array.from({ length: 220 }, () => ({ x: rand(), y: rand() * 0.75, r: rand() * 1.3 + 0.2, t: rand() * 6 }));
const ridge = (n, low, high) => Array.from({ length: n }, () => low + rand() * (high - low));
const farRidge = ridge(60, 90, 260);
const midRidge = ridge(80, 30, 140);
const rocks = Array.from({ length: 420 }, () => ({ x: rand() * (END + 600) - 300, r: 3 + rand() * rand() * 22 }));
const motes = Array.from({ length: 70 }, () => ({ x: rand() * 2400, y: -rand() * 500, s: 0.5 + rand() * 1.5, v: 4 + rand() * 10 }));

/* ---------- layout ---------- */
let W, H, S, groundY, portrait, screen;
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = canvas.clientWidth;
  H = canvas.clientHeight;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  shade.width = Math.ceil(W / 2); // soft light doesn't need full resolution
  shade.height = Math.ceil(H / 2);
  dark.setTransform(0.5, 0, 0, 0.5, 0, 0);

  portrait = W < H * 0.9;
  groundY = H * (portrait ? 0.84 : 0.88);
  // the screen stands high enough for the astronaut to walk underneath it
  if (portrait) {
    // as tall as the phone allows, so the text can stay a readable size
    const bottom = 126;
    S = W / 390;
    screen = { w: 366, h: clamp((groundY - 106) / S - bottom - 18, 340, 540), bottom };
    S = Math.min(S, (groundY - 106) / (screen.h + bottom + 18));
  } else {
    screen = { w: 720, h: 540, bottom: 158 };
    const header = W > 1100 ? 66 : 110; // room for the menu
    S = Math.min(W / 1150, (groundY - header) / (screen.h + screen.bottom + 18));
  }
  terminal.style.width = `${screen.w}px`;
  terminal.style.height = `${screen.h}px`;
  terminal.classList.toggle("tall", portrait);
}
window.addEventListener("resize", resize);
resize();

const stopX = (site) => site.x - (portrait ? 135 : screen.w / 2 + 75);
const screenCentre = (site) => ({ x: site.x, y: -screen.bottom - screen.h / 2 });
const frameTop = () => -screen.bottom - screen.h - 18;
const nearest = (x) => sites.reduce((a, b) => (Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a));

/* ---------- state ---------- */
const hero = { x: START, facing: 1, speed: 0, stride: 0, aim: 0.15, lift: 0, launch: 0 };
const puffs = []; // dust kicked up on take-off and landing
let goal = null; // x the astronaut is heading for
let fly = false; // long trips picked from the menu are flown on the jetpack
let walk = 0; // -1, 0, 1 from keys and buttons
let pointer = null; // { x, y, at } in screen space
let camX = START + 250;
let time = 0;
let shown = null; // the site (or story stop) whose terminal is on screen
let story = null; // the full story being walked: { site, stops, exit, end, back }
let warp = null; // the portal flash: { t, swap, done, color }

const toScreen = (x, y) => [(x - camX) * S + W / 2, groundY + y * S];
const toWorld = (sx, sy) => [(sx - W / 2) / S + camX, (sy - groundY) / S];

const limit = () => (story ? story.end : END);

function travel(x, jet = false) {
  goal = clamp(x, 100, limit());
  fly = jet;
  // a long trip starts with a lift-off, unless already in the air
  hero.launch = jet && !calm && hero.lift < 20 && Math.abs(goal - hero.x) > 300 ? 0 : 1;
  pointer = null;
}

/* ---------- menu ---------- */
const menu = sites.map((site) => {
  const button = document.createElement("button");
  button.type = "button";
  button.style.setProperty("--c", site.color);
  button.innerHTML = "<i></i><span></span>";
  button.lastChild.textContent = site.name;
  button.addEventListener("click", () => {
    button.blur();
    if (story) leave(site);
    else travel(stopX(site), true);
  });
  $("menu").appendChild(button);
  return button;
});

/* ---------- input ---------- */
const keys = new Set();
const DIR = { KeyA: -1, ArrowLeft: -1, KeyD: 1, ArrowRight: 1 };
let padDir = 0;
const fromKeys = () => {
  let d = padDir;
  for (const k of keys) d += DIR[k];
  walk = clamp(d, -1, 1);
  if (walk) {
    goal = null;
    fly = false;
  }
};
window.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (DIR[e.code]) {
    e.preventDefault();
    keys.add(e.code);
    fromKeys();
  } else if (e.code === "Escape" && story) leave();
  else if ((shown || story) && e.code === "KeyE") step(1);
  else if ((shown || story) && e.code === "KeyQ") step(-1);
});
window.addEventListener("keyup", (e) => keys.delete(e.code) && fromKeys());
window.addEventListener("blur", () => {
  keys.clear();
  padDir = 0;
  fromKeys();
});
window.addEventListener(
  "wheel",
  (e) => {
    // a screen with more text than fits keeps the wheel to itself
    const body = e.target.closest?.("#t-body");
    if (e.ctrlKey || (body && body.scrollHeight > body.clientHeight + 4)) return;
    const delta = (Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * (e.deltaMode === 1 ? 30 : 1);
    goal = clamp((goal ?? hero.x) + delta, 100, limit());
    fly = false;
  },
  { passive: true }
);
document.querySelectorAll("[data-walk]").forEach((pad) => {
  pad.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    pad.setPointerCapture(e.pointerId);
    padDir = Number(pad.dataset.walk);
    fromKeys();
  });
  const stop = () => {
    padDir = 0;
    fromKeys();
  };
  ["pointerup", "pointercancel", "lostpointercapture"].forEach((type) => pad.addEventListener(type, stop));
  pad.addEventListener("contextmenu", (e) => e.preventDefault());
});

let down = null;
canvas.addEventListener("pointerdown", (e) => {
  down = { x: e.clientX, y: e.clientY, t: performance.now() };
  pointer = { x: e.clientX, y: e.clientY, at: time };
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener("pointermove", (e) => {
  if (e.pointerType === "mouse" || down) pointer = { x: e.clientX, y: e.clientY, at: time };
});
canvas.addEventListener("pointerup", (e) => {
  // a tap (not a drag) walks there; tapping a ruin walks to its best viewing spot
  if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 12 && performance.now() - down.t < 350) {
    const [x] = toWorld(e.clientX, e.clientY);
    const site = story ? story.stops.reduce((a, b) => (Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a)) : nearest(x);
    travel(Math.abs(x - site.x) < screen.w / 2 + 80 ? stopX(site) : x);
  }
  down = null;
});
canvas.addEventListener("pointercancel", () => (down = null));
$("go").addEventListener("click", (e) => {
  e.currentTarget.blur();
  if (story) leave();
  else travel(stopX(sites.find((s) => !s.power) || sites[0]), true);
});

/* ---------- the terminal ---------- */
let chapters = [];
let current = 0;

function page(i) {
  current = (i + chapters.length) % chapters.length;
  const content = chapters[current][1]();
  content.forEach((node, n) => node.style.setProperty("--i", n));
  $("t-body").replaceChildren(...content);
  $("t-body").scrollTop = 0;
  $("t-body").querySelectorAll("[data-count]").forEach(countUp);
  [...$("t-tabs").children].forEach((tab, n) => tab.setAttribute("aria-selected", n === current));
  moreBelow();
}

function show(site) {
  shown = site;
  terminal.hidden = !site;
  if (!site) return;
  const stop = story ? site : null; // a story stop rather than a section screen
  if (stop) site = story.site;
  const d = stop ? { kind: "Full story", title: stop.title, meta: site.name, chapters: [[stop.title, stop.body]] } : DOSSIERS[site.id]();
  chapters = d.chapters;
  terminal.style.setProperty("--c", site.color);
  terminal.setAttribute("aria-label", site.name);
  const number = sites.indexOf(site) + 1;
  $("t-num").textContent = stop ? `${stop.number} / ${story.stops.length}` : `${String(number).padStart(2, "0")} / ${String(sites.length).padStart(2, "0")}`;
  $("t-kind").textContent = d.kind;
  $("t-icon").setAttribute("d", ICONS[site.id]);
  $("t-title").textContent = d.title;
  $("t-meta").textContent = d.meta;
  $("t-tabs").replaceChildren(
    ...chapters.map(([name], i) => {
      const tab = document.createElement("button");
      tab.type = "button";
      tab.setAttribute("role", "tab");
      tab.textContent = name;
      tab.addEventListener("click", () => page(i));
      return tab;
    })
  );
  $("t-tabs").hidden = chapters.length < 2;
  $("t-pager").hidden = !stop && chapters.length < 2;
  $("t-enter").hidden = !!stop || !STORIES[site.id];
  $("t-foot").hidden = $("t-pager").hidden && $("t-enter").hidden;
  page(0);
  terminal.classList.remove("boot");
  void terminal.offsetWidth; // restart the flicker
  terminal.classList.add("boot");
}
$("t-next").addEventListener("click", () => step(1));
$("t-prev").addEventListener("click", () => step(-1));
$("t-enter").addEventListener("click", () => shown && enter(shown));
// a fade at the bottom says there is more to read, on screens too small to hold it all
const moreBelow = () => {
  const b = $("t-body");
  b.classList.toggle("more", b.scrollHeight - b.clientHeight - b.scrollTop > 4);
};
$("t-body").addEventListener("scroll", moreBelow, { passive: true });

/* ---------- full stories: through a portal, along a road of screens, and back ---------- */

/** Next and back turn chapters on a section screen, and walk between the screens of a story. */
function step(dir) {
  if (!story) return page(current + dir);
  // measured from where the astronaut is heading, so a second press mid-flight goes one further
  const at = goal ?? hero.x;
  const next = dir > 0 ? story.stops.find((s) => stopX(s) > at + 20) : [...story.stops].reverse().find((s) => stopX(s) < at - 20);
  if (next) travel(stopX(next), true);
  else if (dir > 0) travel(story.exit, true);
}

function portal(color, swap) {
  if (warp) return;
  goal = null;
  padDir = 0;
  keys.clear();
  walk = 0;
  show(null);
  if (calm) return swap();
  warp = { t: 0, swap, color };
}

/** Puts the astronaut somewhere else at once. */
function jump(x) {
  hero.x = x;
  hero.speed = hero.lift = 0;
  goal = null;
  fly = false;
  puffs.length = 0;
  hero.facing = 1;
  camX = x + (portrait ? 70 : 190);
  pointer = null;
}

function enter(site) {
  portal(site.color, () => {
    const stops = STORIES[site.id]().map(([title, body], i) => ({ title, body, number: i + 1, x: 1100 + i * GAP, power: 9 }));
    const last = stops[stops.length - 1].x;
    story = { site, stops, exit: last + 780, end: last + 900, back: hero.x };
    jump(250);
    history.pushState({ story: site.id }, "", `#story/${site.id}`);
  });
}

/** Leaving always goes through the browser's history, so its Back button does the same thing. */
let onward = null; // a section picked from the menu while inside a story
function leave(then = null) {
  if (!story || warp) return;
  onward = then;
  history.back();
}
window.addEventListener("popstate", () => {
  if (!story) return;
  warp = null;
  portal(story.site.color, () => {
    const { back } = story;
    story = null;
    jump(back);
    if (onward) travel(stopX(onward), true);
    onward = null;
  });
});
if (location.hash.startsWith("#story/")) history.replaceState(null, "", location.pathname);

/* ---------- update ---------- */
function update(dt) {
  time += dt;
  if (warp) {
    warp.t += dt / 0.5;
    if (warp.swap && warp.t >= 1) {
      warp.swap();
      warp.swap = null;
    }
    if (warp.t >= 2) warp = null;
    motes.forEach((m) => (m.x = (m.x + m.v * dt) % 2400));
    return; // hold still while the portal is open
  }
  let want = walk * 290;
  if (!walk && goal !== null) {
    const gap = goal - hero.x;
    if (Math.abs(gap) < 4) {
      goal = null;
      fly = false;
    } else want = clamp(gap * 3, -(fly ? 1500 : 420), fly ? 1500 : 420);
  }
  // lift-off: crouch and light the jetpack, then rise, and only then set off
  const air = fly && goal !== null;
  const launching = air && hero.launch < 1;
  if (launching) {
    const before = hero.launch;
    hero.launch = Math.min(1, before + dt / 0.85);
    if (before < 0.45 && hero.launch >= 0.45) puffs.push({ x: hero.x, age: 0 });
    hero.facing = Math.sign(goal - hero.x) || hero.facing;
    want = 0;
  }
  hero.speed = approach(hero.speed, want, launching ? 20 : 8, dt);
  hero.x = clamp(hero.x + hero.speed * dt, 100, limit());
  hero.stride += Math.abs(hero.speed) * dt * 0.042;
  // height: rise from the ground, float along, settle before arriving
  const grounded = hero.lift <= 3;
  if (launching) hero.lift = ease((hero.launch - 0.45) / 0.55) * CRUISE;
  else {
    const hover = air ? clamp((Math.abs(goal - hero.x) - 60) / 350, 0, 1) * (CRUISE + Math.sin(time * 5) * 6) : 0;
    hero.lift = approach(hero.lift, hover, 6, dt);
    if (!grounded && hero.lift <= 3) puffs.push({ x: hero.x, age: 0 });
  }
  puffs.forEach((p) => (p.age += dt));
  while (puffs.length && puffs[0].age > 0.8) puffs.shift();

  const site = story ? story.stops.reduce((a, b) => (Math.abs(b.x - hero.x) < Math.abs(a.x - hero.x) ? b : a)) : nearest(hero.x);
  const reach = Math.abs(hero.x - site.x) < 620;

  // where the torch points: the finger or mouse, otherwise the ruin when it's in reach
  const hand = { x: hero.x + hero.facing * 14, y: -62 - hero.lift };
  let target;
  if (pointer && (!touch || down || time - pointer.at < 1.5)) {
    const [x, y] = toWorld(pointer.x, pointer.y);
    target = { x, y };
  } else if (reach) target = screenCentre(site);
  else target = { x: hero.x + hero.facing * 300, y: -20 };

  if (Math.abs(hero.speed) > 20) hero.facing = Math.sign(hero.speed);
  else if (Math.abs(target.x - hero.x) > 30) hero.facing = Math.sign(target.x - hero.x);
  const angle = Math.atan2(target.y - hand.y, target.x - hand.x);
  const turn = Math.atan2(Math.sin(angle - hero.aim), Math.cos(angle - hero.aim));
  hero.aim += turn * (1 - Math.exp(-12 * dt));

  // resting the light on a dead screen wakes it
  const c = screenCentre(site);
  const off = Math.atan2(c.y - hand.y, c.x - hand.x) - hero.aim;
  const lit = reach && Math.abs(hero.speed) < 320 && Math.abs(Math.atan2(Math.sin(off), Math.cos(off))) < 0.45;
  sites.forEach((s) => {
    if (s.power) s.power += dt;
    else {
      s.charge = clamp(s.charge + (s === site && lit ? (calm ? 1 : dt / 0.9) : -dt), 0, 1);
      if (s.charge >= 1) {
        s.power = 0.001;
        menu[sites.indexOf(s)].classList.add("done");
      }
    }
  });

  // the screen is readable once you're beside it
  const beside = !(air && Math.abs(goal - hero.x) > 200) && site.power && Math.abs(hero.x - site.x) < screen.w / 2 + 140 && Math.abs(hero.speed) < 420 ? site : null;
  if (beside !== shown) show(beside);

  // the camera settles on an awake screen
  const near = site.power ? clamp(1 - (Math.abs(hero.x - site.x) - screen.w / 2 - 80) / 260, 0, 1) : 0;
  camX = approach(camX, lerp(hero.x + hero.facing * (portrait ? 70 : 190), site.x, near), fly && goal !== null ? 7 : 3.5, dt);

  motes.forEach((m) => (m.x = (m.x + m.v * dt) % 2400));
  if (story && hero.x > story.exit - 25) leave();
}

/* ---------- drawing ---------- */
function poly(points, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fill();
}

const grain = grit(ctx);
const plate = metal(ctx);
setPlate(plate);
const clouds = nebula();

function sky() {
  const g = ctx.createLinearGradient(0, 0, 0, groundY);
  g.addColorStop(0, "#05040f");
  g.addColorStop(0.7, "#141033");
  g.addColorStop(1, "#33204a");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  const cw = Math.max(W, 900) * 1.4;
  const drift = (camX * 0.02) % cw;
  [0, cw].forEach((o) => ctx.drawImage(clouds, o - drift, 0, cw, groundY));
  stars.forEach((s) => {
    ctx.globalAlpha = 0.45 + 0.4 * Math.sin(time * 1.3 + s.t);
    disc(ctx, (((s.x * W * 1.3 - camX * 0.03) % W) + W) % W, s.y * groundY, s.r, "#dfe4ff");
  });
  ctx.globalAlpha = 1;
  // a ringed planet, far away
  const px = W * 0.88 - camX * 0.012;
  const py = H * 0.2;
  const r = Math.min(W, H) * 0.09;
  const body = ctx.createRadialGradient(px - r * 0.5, py - r * 0.5, r * 0.1, px, py, r);
  body.addColorStop(0, "#f0a98a");
  body.addColorStop(1, "#4a2350");
  disc(ctx, px, py, r, body);
  ctx.strokeStyle = "rgba(255,200,170,0.35)";
  ctx.lineWidth = r * 0.09;
  ctx.beginPath();
  ctx.ellipse(px, py, r * 1.9, r * 0.45, -0.3, 0, Math.PI * 2);
  ctx.stroke();
}

function range(heights, spacing, depth, fill) {
  const offset = -camX * S * depth;
  const step = spacing * S;
  const points = [[0, H]];
  const first = Math.floor(-offset / step) - 1;
  for (let i = first; i < first + W / step + 3; i++) points.push([i * step + offset, groundY - heights[((i % heights.length) + heights.length) % heights.length] * S]);
  points.push([W, H]);
  poly(points, fill);
  ctx.globalAlpha = 0.3 + depth * 0.5;
  ctx.fillStyle = grain;
  grain.setTransform(new DOMMatrix([1, 0, 0, 1, offset % 256, 0]));
  ctx.fill();
  grain.setTransform(new DOMMatrix());
  ctx.globalAlpha = 1;
}

/** World drawing: call with the context scaled so that 1 unit = 1 world unit. */
function inWorld(draw) {
  ctx.save();
  ctx.translate(W / 2 - camX * S, groundY);
  ctx.scale(S, S);
  draw();
  ctx.restore();
}

const inView = () => (story ? story.stops : sites).filter((s) => Math.abs(s.x - camX) < W / 2 / S + 600);
const context = (site) => ({ x: site.x, half: screen.w / 2 + 18, top: frameTop(), t: time, p: site.power, wide: !portrait });

function ground() {
  const left = camX - W / 2 / S - 50;
  const right = camX + W / 2 / S + 50;
  poly([[left, 0], [right, 0], [right, 500], [left, 500]], "#3a2542");
  ctx.fillStyle = grain;
  ctx.fill();
  // craters, at fixed places along the road
  for (let i = Math.floor(left / 260); i <= right / 260; i++) {
    const x = i * 260 + ((i * 97) % 130);
    const r = 26 + (((i * 53) % 34) + 34) % 34;
    const y = 34 + (((i * 31) % 40) + 40) % 40;
    ctx.fillStyle = "rgba(10,4,20,0.35)";
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(200,140,160,0.35)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.22, 0, 0.1, Math.PI - 0.1);
    ctx.stroke();
  }
  poly([[left, 0], [right, 0], [right, 5], [left, 5]], "#8a5468");
  rocks.forEach(({ x, r }) => {
    if (x > left && x < right) poly([[x - r, 2], [x - r * 0.5, -r * 0.8], [x + r * 0.4, -r], [x + r, 2]], "#4d3152");
  });
}

/** The console and frame every screen sits in. */
function console_(site) {
  const sw = screen.w;
  const top = -screen.bottom - screen.h;
  const x = site.x;
  poly([[x - 90, 6], [x - 50, -screen.bottom + 10], [x + 50, -screen.bottom + 10], [x + 90, 6]], "#4a4660");
  ctx.fillStyle = plate;
  ctx.fill();
  rect(ctx, x - sw / 2 - 18, top - 18, sw + 36, screen.h + 36, 24, "#59546f");
  ctx.fillStyle = plate;
  ctx.fill();
  rect(ctx, x - sw / 2 - 6, top - 6, sw + 12, screen.h + 12, 18, "#14121f");
  rect(ctx, x - sw / 2, top, sw, screen.h, 14, "#0a1516");
  [-1, 1].forEach((side) => {
    disc(ctx, x + side * (sw / 2 + 6), top - 6, 3.5, "#8d88a6");
    disc(ctx, x + side * (sw / 2 + 6), -screen.bottom + 6, 3.5, "#8d88a6");
  });
  if (!site.power) {
    // cracked, dead glass
    ctx.strokeStyle = "rgba(190,230,240,0.35)";
    ctx.lineWidth = 1.4;
    const cx = x + sw * 0.18;
    const cy = top + screen.h * 0.3;
    [[-90, -40], [-30, 90], [70, 60], [50, -70], [-60, 30]].forEach(([dx, dy]) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + dx * 0.5 + 8, cy + dy * 0.5 - 6);
      ctx.lineTo(cx + dx, cy + dy);
      ctx.stroke();
    });
  }
}

function astronaut() {
  const f = hero.facing;
  const flying = hero.lift > 3;
  // bent knees just before take-off
  const crouch = fly && goal !== null && hero.launch < 0.55 ? Math.sin((hero.launch / 0.55) * Math.PI) : 0;
  const moving = flying ? 0 : clamp(Math.abs(hero.speed) / 130, 0, 1);
  const bob = moving ? -Math.abs(Math.sin(hero.stride)) * 4 : Math.sin(time * 2) * 1.2;
  const body = bob + crouch * 11;
  ctx.save();
  ctx.translate(hero.x, 0);
  ctx.fillStyle = "rgba(0,0,0,0.4)";
  ctx.beginPath();
  ctx.ellipse(0, 3, Math.max(12, 30 - hero.lift * 0.16), 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.translate(0, -hero.lift);
  if (flying) {
    // leaning into the flight
    ctx.translate(0, -55);
    ctx.rotate(clamp(hero.speed / 1500, -1, 1) * 0.4);
    ctx.translate(0, 55);
  }

  const limb = (points, colour, width) => {
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
  };
  const leg = (phase, colour) => {
    const s = flying ? -0.5 + phase * 0.12 : Math.sin(hero.stride + phase) * moving;
    const lift = flying ? 0 : Math.max(0, Math.cos(hero.stride + phase)) * moving * 9;
    const foot = [s * 20 * f, -4 - lift];
    limb([[0, -38 + body], [s * 10 * f + 4 * f, -20 - lift * 0.6], foot], colour, 13);
    rect(ctx, foot[0] - 8 + f * 3, foot[1] - 4, 18, 9, 4, "#6d6a86");
  };
  leg(Math.PI, "#aaa6c4");
  rect(ctx, f > 0 ? -27 : 10, -78 + body, 17, 36, 7, "#8d89a8"); // backpack
  leg(0, "#e9e6f7");
  rect(ctx, -15, -74 + body, 30, 40, 12, "#efecfb");
  rect(ctx, -15, -46 + body, 30, 5, 2, "#ff8a4c");
  rect(ctx, f > 0 ? 1 : -13, -66 + body, 12, 9, 2, "#7d79a0");
  disc(ctx, 0, -90 + body, 19, "#f4f1ff"); // helmet
  ctx.fillStyle = "#1b2140";
  ctx.beginPath();
  ctx.ellipse(6 * f, -90 + body, 12, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(160,235,255,0.85)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(7 * f, -92 + body, 8, f > 0 ? -1.3 : -2.6, f > 0 ? -0.3 : -1.85);
  ctx.stroke();
  // the torch arm
  const shoulder = [f * 4, -64 + body];
  const hand = [shoulder[0] + Math.cos(hero.aim) * 26, shoulder[1] + Math.sin(hero.aim) * 26];
  limb([shoulder, hand], "#e9e6f7", 10);
  ctx.save();
  ctx.translate(...hand);
  ctx.rotate(hero.aim);
  rect(ctx, -4, -5, 18, 10, 3, "#3a3652");
  rect(ctx, 12, -6, 5, 12, 2, "#ffe7ac");
  ctx.restore();
  ctx.restore();
}

/** Everything the light doesn't reach falls dark. */
function darkness() {
  dark.globalCompositeOperation = "source-over";
  dark.clearRect(0, 0, W, H);
  const g = dark.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "rgba(4,3,14,0.3)"); // the sky stays readable
  g.addColorStop(0.45, "rgba(4,3,14,0.76)");
  g.addColorStop(1, "rgba(4,3,14,0.85)");
  dark.fillStyle = g;
  dark.fillRect(0, 0, W, H);
  dark.globalCompositeOperation = "destination-out";

  const glow = (x, y, radius, strength) => {
    const r = dark.createRadialGradient(x, y, 0, x, y, radius);
    r.addColorStop(0, `rgba(0,0,0,${strength})`);
    r.addColorStop(1, "rgba(0,0,0,0)");
    dark.fillStyle = r;
    dark.beginPath();
    dark.arc(x, y, radius, 0, Math.PI * 2);
    dark.fill();
  };
  const [hx, hy] = toScreen(...lamp());
  glow(...toScreen(hero.x, -55 - hero.lift), 120 * S, 0.85);
  // the beam: three nested cones give a soft edge
  [[0.34, 0.5], [0.24, 0.65], [0.14, 0.75]].forEach(([half, strength]) => {
    const reach = 660 * S;
    const r = dark.createRadialGradient(hx, hy, 0, hx, hy, reach);
    r.addColorStop(0, `rgba(0,0,0,${strength})`);
    r.addColorStop(0.7, `rgba(0,0,0,${strength * 0.85})`);
    r.addColorStop(1, "rgba(0,0,0,0)");
    dark.fillStyle = r;
    dark.beginPath();
    dark.moveTo(hx, hy);
    dark.arc(hx, hy, reach, hero.aim - half, hero.aim + half);
    dark.closePath();
    dark.fill();
  });
  inView().forEach((s) => s.power && glow(...toScreen(s.x, -screen.bottom - screen.h * 0.3), 660 * S, 0.7 * ease(s.power / 2.5)));
  ctx.drawImage(shade, 0, 0, W, H);

}

/** Where the beam leaves the torch, in world units. */
const lamp = () => [hero.x + hero.facing * 4 + Math.cos(hero.aim) * 40, -64 - hero.lift + Math.sin(hero.aim) * 40];

/** Warm light along the beam. Drawn last, so that it falls on the screens too. */
function torchlight() {
  const [hx, hy] = toScreen(...lamp());
  // warm light in the air, along the beam
  ctx.globalCompositeOperation = "lighter";
  const beam = ctx.createRadialGradient(hx, hy, 0, hx, hy, 580 * S);
  beam.addColorStop(0, "rgba(255,221,160,0.22)");
  beam.addColorStop(1, "rgba(255,221,160,0)");
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(hx, hy);
  ctx.arc(hx, hy, 580 * S, hero.aim - 0.2, hero.aim + 0.2);
  ctx.closePath();
  ctx.fill();
  ctx.globalCompositeOperation = "source-over";
}

function label(value, x, y, size, color) {
  ctx.fillStyle = color;
  ctx.font = `700 ${size}px 'Oxanium', sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(value, x, y);
}

/** Things that make their own light, drawn over the darkness. */
function glowing() {
  const base = Math.floor(camX / 2400) * 2400;
  ctx.globalAlpha = 0.25;
  motes.forEach((m) => [-2400, 0, 2400].forEach((o) => Math.abs(base + o + m.x - camX) < W / S && disc(ctx, base + o + m.x, m.y + Math.sin(time + m.x) * 6, m.s, "#ffd9b0")));
  ctx.globalAlpha = 1;

  puffs.forEach((p) => {
    const t = p.age / 0.8;
    ctx.globalAlpha = 0.4 * (1 - t);
    for (let i = -4; i <= 4; i++) disc(ctx, p.x + i * (10 + t * 26), -4 - t * (26 - Math.abs(i) * 4), 9 + t * 9, "#c9a6c0");
  });
  ctx.globalAlpha = 1;
  const igniting = fly && goal !== null && hero.launch < 1;
  if (hero.lift > 3 || (igniting && hero.launch > 0.2)) {
    // the flame is longest while pushing off the ground
    const thrust = igniting ? 1.6 : 1;
    const x = hero.x - hero.facing * 18;
    const drag = clamp(hero.speed / 1500, -1, 1) * 7;
    for (let i = 0; i < 8; i++) disc(ctx, x + Math.sin(time * 40 + i * 7) * i - drag * i, Math.min(-2, -40 - hero.lift + i * 9 * thrust), (8 - i * 0.8) * thrust, i < 3 ? "#d8fbff" : "#6fd8ff");
  }
  disc(ctx, hero.x + hero.facing * 12, -97 - hero.lift, 2.2, "#7dffe0");

  if (story) {
    const { color } = story.site;
    gate(250, color, 0.45);
    gate(story.exit, color, 1);
    label("BACK TO THE PLANET", story.exit, -190, 20, color);
    inView().forEach((s) => {
      if (shown === s) return;
      rect(ctx, s.x - screen.w / 2, -screen.bottom - screen.h, screen.w, screen.h, 14, "#08201f");
      label(s.title, s.x, screenCentre(s).y, 40, color);
    });
    return;
  }

  inView().forEach((site) => {
    const k = context(site);
    const c = screenCentre(site);
    if (site.power) {
      RUINS[site.id].alive(ctx, k);
      // from a distance, an awake screen shows its name
      if (shown !== site) {
        rect(ctx, site.x - screen.w / 2, -screen.bottom - screen.h, screen.w, screen.h, 14, "#08201f");
        label(site.name, c.x, c.y, 44, site.color);
      }
      return;
    }
    // a lone light says something here still has a pulse
    if (Math.sin(time * 3 + site.x) > 0.2) disc(ctx, site.x - screen.w / 2 + 12, frameTop() + 6, 4, site.color);
    ctx.globalAlpha = 0.5;
    label(site.name, c.x, frameTop() + 46, 24, site.color);
    ctx.globalAlpha = 1;
    if (site.charge > 0) {
      ctx.strokeStyle = site.color;
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(c.x, c.y, 34, -Math.PI / 2, -Math.PI / 2 + site.charge * Math.PI * 2);
      ctx.stroke();
      label("POWERING", c.x, c.y + 62, 15, "#dffcff");
    }
  });
}

/** A standing ring of light. */
function gate(x, color, strength) {
  ctx.save();
  ctx.translate(x, -75);
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  for (let i = 0; i < 4; i++) {
    ctx.globalAlpha = strength * (1 - i * 0.2);
    ctx.lineWidth = 7 - i;
    const spin = time * (1.4 + i * 0.5) * (i % 2 ? -1 : 1);
    ctx.beginPath();
    ctx.ellipse(0, 0, 52 - i * 11, 88 - i * 17, 0, spin, spin + 4.6);
    ctx.stroke();
  }
  ctx.restore();
}

/** The portal swallowing the view and letting it go again. */
function flash() {
  const open = ease(1 - Math.abs(1 - warp.t));
  const [x, y] = toScreen(hero.x, -65);
  const r = Math.hypot(W, H) * open;
  disc(ctx, x, y, r, "#07040f");
  ctx.strokeStyle = warp.color;
  for (let i = 0; i < 7; i++) {
    const spin = warp.t * 6 + i * 0.9;
    ctx.lineWidth = 2 + i;
    ctx.globalAlpha = open * (1 - i * 0.11);
    ctx.beginPath();
    ctx.arc(x, y, r * (i / 7) + 20, spin, spin + 3.6);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

/* ---------- frame ---------- */
const hint = $("hint");
let lastHere = -1;
function render() {
  sky();
  range(farRidge, 110, 0.15, "#2a1c46");
  range(midRidge, 75, 0.4, "#35214a");
  const visible = inView();
  inWorld(() => {
    ground();
    visible.forEach((s) => {
      if (!story) RUINS[s.id].dead(ctx, context(s));
      console_(s);
    });
    astronaut();
  });
  darkness();
  inWorld(glowing);
  torchlight();
  if (warp) flash();

  if (shown) {
    const [x, y] = toScreen(shown.x - screen.w / 2, -screen.bottom - screen.h);
    terminal.style.transform = `translate(${x}px, ${y}px) scale(${S})`;
    // the text screen covers the canvas, so it gets its own patch of torchlight
    const [lx, ly] = lamp();
    terminal.style.setProperty("--lx", `${lx - (shown.x - screen.w / 2)}px`);
    terminal.style.setProperty("--ly", `${ly + screen.bottom + screen.h}px`);
    terminal.style.setProperty("--aim", `${hero.aim}rad`);
  }

  const here = sites.indexOf(story ? story.site : nearest(hero.x));
  menu.forEach((b, i) => b.classList.toggle("here", i === here));
  if (here !== lastHere) {
    // keep the current place visible in the scrolling menu on narrow screens
    lastHere = here;
    const nav = $("menu");
    nav.scrollTo({ left: menu[here].offsetLeft - nav.clientWidth / 2 + menu[here].offsetWidth / 2, behavior: "smooth" });
  }

  const awake = sites.filter((s) => s.power).length;
  const site = sites[here];
  const far = Math.abs(hero.x - site.x) > 560;
  $("go").hidden = !!warp || (!story && (awake > 0 || goal !== null || !far));
  $("go").textContent = story ? "◂ Back to the planet" : "Fly to the first ruin";
  if (story) {
    hint.textContent = touch ? "Hold ▶ to read on · the portal at the end takes you back" : "Walk right or press E to read on · the portal at the end takes you back · Esc to leave";
    return;
  }
  hint.textContent = shown
    ? `${awake} of ${sites.length} awake · ${touch ? "hold ▶ for the next ruin" : chapters.length > 1 ? "press E for the next page · scroll on for the next ruin" : "scroll on for the next ruin"}`
    : awake === sites.length
      ? "Every machine is awake. Thanks for exploring."
      : far || site.power
        ? touch
          ? "Hold ◀ ▶ to walk · drag to aim your torch"
          : "Scroll or A / D to walk · your torch follows the mouse"
        : "Hold your light on the dead screen";
}

let last = performance.now();
function loop(now) {
  const dt = Math.min(Math.max(0, now - last) / 1000, 0.05);
  last = now;
  update(dt);
  render();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
