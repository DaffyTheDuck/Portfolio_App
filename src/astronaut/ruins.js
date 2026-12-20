/* The old machinery around each screen. All drawing is in world units: y is 0 at the ground and
   negative upwards. `dead` is drawn before the darkness (only the torch reveals it); `alive` is drawn
   after it, so it glows. Everything stays outside the screen's rectangle, which the terminal covers.

   k = { x: centre, half: half the screen frame's width, top: top of the frame (negative),
         t: seconds, p: seconds since waking, wide: room for the big overhead effects } */

const TAU = Math.PI * 2;
export const ease = (t) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);

let plate = null; // scratched metal laid over every metal part
export const setPlate = (pattern) => (plate = pattern);

export function rect(ctx, x, y, w, h, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
  if (fill === METAL && plate) {
    ctx.fillStyle = plate;
    ctx.fill();
  }
}
export function disc(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}
function line(ctx, points, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
}
function text(ctx, value, x, y, size, color) {
  ctx.fillStyle = color;
  ctx.font = `700 ${size}px 'JetBrains Mono', monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(value, x, y);
}
/** Draws with the canvas moved and tilted, for half-buried things. */
function tilted(ctx, x, y, angle, draw) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  draw();
  ctx.restore();
}
function bezier([a, b, c, d], t) {
  const u = 1 - t;
  return [u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]];
}

const METAL = "#4a4660";
const DEEP = "#1d1a2e";

/* ---------- About: a toppled library ---------- */
const BOOKS = ["#8a4a6a", "#4a7a8a", "#9a7a3a", "#6a5a9a", "#5a8a5a"];
const shelves = (k) => [k.x - k.half - 130, k.x + k.half + 120];
const about = {
  dead(ctx, k) {
    shelves(k).forEach((x, s) => {
      tilted(ctx, x, 6, s ? 0.08 : -0.06, () => {
        rect(ctx, -62, -200, 124, 200, 6, METAL);
        for (let row = 0; row < 4; row++) {
          rect(ctx, -54, -190 + row * 48, 108, 40, 2, DEEP);
          for (let b = 0; b < 7; b++) rect(ctx, -50 + b * 15, -186 + row * 48 + ((b * row) % 3) * 4, 11, 36 - ((b * row) % 3) * 4, 2, BOOKS[(b + row + s) % 5]);
        }
      });
    });
    [-1, 1].forEach((side) => tilted(ctx, k.x + side * (k.half + 30), -6, side * 0.5, () => rect(ctx, -18, -6, 36, 11, 2, BOOKS[2])));
  },
  alive(ctx, k) {
    for (let i = 0; i < 10; i++) {
      const side = i % 2 ? 1 : -1;
      const rise = ease((k.p - i * 0.12) / 1.5);
      const x = k.x + side * (k.half + 60 + (i % 5) * 34) + Math.sin(k.t + i) * 8;
      const y = -60 - rise * (170 + (i % 5) * 52) + Math.sin(k.t * 1.4 + i * 2) * 9;
      ctx.globalAlpha = rise;
      tilted(ctx, x, y, Math.sin(k.t * 0.8 + i) * 0.3, () => {
        const flap = 5 + Math.sin(k.t * 5 + i) * 4;
        line(ctx, [[-17, -flap], [0, 0], [17, -flap]], "#ffe2a8", 3);
        line(ctx, [[-17, 8 - flap], [0, 8], [17, 8 - flap]], BOOKS[i % 5], 3);
      });
    }
    ctx.globalAlpha = 1;
  },
};

/* ---------- Trinamix: a stalled conveyor ---------- */
const trinamix = {
  dead(ctx, k) {
    ctx.save();
    ctx.translate(0, -100); // the belt runs above the astronaut's head
    [-1, 1].forEach((side) => {
      const x0 = k.x + side * (k.half + 14);
      const x1 = k.x + side * (k.half + 250);
      line(ctx, [[x0, -64], [x1, -64]], METAL, 14);
      for (let i = 0; i <= 4; i++) {
        const x = x0 + ((x1 - x0) * i) / 4;
        line(ctx, [[x, -60], [x, 104]], DEEP, 8);
        disc(ctx, x, -64, 9, "#6a6588");
      }
    });
    // the gate the orders pass through
    ctx.strokeStyle = METAL;
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(k.x - k.half - 120, -70, 62, Math.PI, TAU);
    ctx.stroke();
    ctx.restore();
  },
  alive(ctx, k) {
    ctx.save();
    ctx.translate(0, -100);
    for (let i = 0; i < 5; i++) {
      const t = (k.t * 0.22 + i / 5) % 1;
      // paper goes in on the left, green crates leave on the right
      const inX = k.x - k.half - 250 + t * 236;
      const outX = k.x + k.half + 14 + t * 236;
      const done = inX > k.x - k.half - 120;
      ctx.globalAlpha = ease(k.p - i * 0.2);
      if (done) rect(ctx, inX - 13, -98, 26, 26, 4, "#46e394");
      else {
        rect(ctx, inX - 13, -106, 26, 34, 3, "#fff4e2");
        for (let l = 0; l < 3; l++) rect(ctx, inX - 8, -98 + l * 8, 16, 3, 1, "#7a6a90");
      }
      rect(ctx, outX - 14, -100, 28, 28, 4, "#46e394");
      line(ctx, [[outX - 7, -86], [outX - 2, -80], [outX + 8, -93]], "#063b22", 3.5);
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "#ff9d4d";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(k.x - k.half - 120, -70, 62, Math.PI, TAU);
    ctx.stroke();
    text(ctx, "POs + INVOICES", k.x - k.half - 150, -170, 15, "#ffc08a");
    text(ctx, "SALES ORDERS", k.x + k.half + 135, -130, 15, "#8dffbd");
    ctx.restore();
  },
};

/* ---------- Cere Labs: a server hall ---------- */
const RACKS = [
  [-190, 190, -0.07],
  [-105, 255, 0.03],
  [105, 235, -0.02],
  [190, 170, 0.09],
];
const rackX = (k, dx) => k.x + Math.sign(dx) * k.half + dx;
const cables = (k) =>
  RACKS.map(([dx], i) => {
    const from = [rackX(k, dx), -14];
    const to = [k.x + Math.sign(dx) * 60, -26 - (i % 2) * 14];
    return [from, [from[0] + (to[0] - from[0]) * 0.25, 22], [from[0] + (to[0] - from[0]) * 0.75, 22], to];
  });
function curve(ctx, [a, b, c, d], color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(...a);
  ctx.bezierCurveTo(...b, ...c, ...d);
  ctx.stroke();
}
const cere = {
  dead(ctx, k) {
    cables(k).forEach((path) => curve(ctx, path, "#221d33", 8));
    RACKS.forEach(([dx, h, lean]) => {
      tilted(ctx, rackX(k, dx), 8, lean, () => {
        rect(ctx, -30, -h, 60, h, 6, METAL);
        rect(ctx, -24, -h + 8, 48, h - 16, 3, DEEP);
        for (let y = -h + 16; y < -18; y += 17) rect(ctx, -20, y, 40, 11, 2, "#34304a");
      });
    });
  },
  alive(ctx, k) {
    cables(k).forEach((path, i) => {
      const reach = ease((k.p - i * 0.15) / 1.2);
      ctx.globalAlpha = 0.45 * reach;
      curve(ctx, path, "#4de8ff", 4);
      ctx.globalAlpha = reach;
      for (let n = 0; n < 3; n++) disc(ctx, ...bezier(path, (k.t * 0.45 + n / 3 + i * 0.13) % 1), 4.5, "#d6fbff");
    });
    ctx.globalAlpha = 1;
    RACKS.forEach(([dx, h, lean], i) => {
      tilted(ctx, rackX(k, dx), 8, lean, () => {
        for (let y = -35, row = 0; y > -h + 14; y -= 17, row++) {
          if (k.p < 0.4 + row * 0.09 + i * 0.1) break; // lights climb the racks
          for (let c = 0; c < 4; c++) {
            const on = Math.sin(k.t * (2 + c) + row * 1.7 + i * 3 + c) > -0.4;
            ctx.fillStyle = on ? (c === 3 ? "#ffd479" : "#5ff0ff") : "#1c4650";
            ctx.fillRect(-16 + c * 9, y + 4, 5, 3);
          }
        }
      });
    });
    if (!k.wide) return;
    // tables lifting off the old racks and settling into the new ones
    const count = Math.floor(ease((k.p - 1) / 3) * 48);
    for (let i = 0; i < count; i++) {
      const side = i % 2 ? 1 : -1;
      const t = (k.t * 0.16 + i / 48) % 1;
      const rise = side < 0 ? t : 1 - t;
      const x = rackX(k, side * (i % 4 < 2 ? 105 : 190)) + Math.sin(i * 12.9 + rise * 5) * 18;
      ctx.globalAlpha = Math.sin(t * Math.PI);
      ctx.fillStyle = i % 3 ? "#5ff0ff" : "#ffd479";
      ctx.fillRect(x - 4, -262 - rise * 250, 8, 8);
    }
    ctx.globalAlpha = 1;
  },
};

/* ---------- Munch: a rusted vending machine ---------- */
const FOODS = ["apple", "donut", "burger", "carrot"];
function food(ctx, kind, x, y, s) {
  tilted(ctx, x, y, 0, () => {
    ctx.scale(s, s);
    if (kind === "apple") {
      disc(ctx, 0, 0, 14, "#ff4d5e");
      line(ctx, [[0, -13], [2, -21]], "#8a5a30", 3);
      disc(ctx, 8, -18, 5, "#5fd35f");
    } else if (kind === "donut") {
      ctx.strokeStyle = "#ff7ac3";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, TAU);
      ctx.stroke();
    } else if (kind === "burger") {
      rect(ctx, -16, -13, 32, 11, [11, 11, 2, 2], "#e3a15c");
      rect(ctx, -18, -2, 36, 4, 2, "#5fd35f");
      rect(ctx, -16, 2, 32, 6, 2, "#8a4a2c");
      rect(ctx, -16, 8, 32, 7, [2, 2, 7, 7], "#e3a15c");
    } else {
      ctx.fillStyle = "#ff8c2e";
      ctx.beginPath();
      ctx.moveTo(-8, -10);
      ctx.lineTo(8, -10);
      ctx.lineTo(0, 20);
      ctx.fill();
      line(ctx, [[-6, -19], [0, -10], [6, -19]], "#5fd35f", 3);
    }
  });
}
const vending = (k) => k.x + k.half + 110;
const munch = {
  dead(ctx, k) {
    tilted(ctx, vending(k), 6, 0.05, () => {
      rect(ctx, -68, -232, 136, 232, 12, "#5a3f5a");
      rect(ctx, -56, -220, 112, 160, 6, DEEP);
      for (let row = 0; row < 3; row++) {
        line(ctx, [[-52, -172 + row * 48], [52, -172 + row * 48]], METAL, 4);
        for (let c = 0; c < 3; c++) food(ctx, FOODS[(row + c) % 4], -34 + c * 34, -188 + row * 48, 0.75);
      }
      rect(ctx, -40, -44, 80, 24, 4, "#14121f");
    });
  },
  alive(ctx, k) {
    ctx.strokeStyle = "#8dff7a";
    ctx.lineWidth = 3;
    ctx.strokeRect(vending(k) - 52, -216, 104, 152);
    // the scan line
    const y = -212 + ((k.t * 60) % 146);
    line(ctx, [[vending(k) - 50, y], [vending(k) + 50, y]], "rgba(141,255,122,0.75)", 3);
    ["PROTEIN", "CARBS", "FAT", "KCAL"].forEach((word, i) => {
      const x = k.x - k.half - 45 - (i % 2) * 85;
      const y2 = -185 - i * 62 + Math.sin(k.t * 1.3 + i) * 8;
      ctx.globalAlpha = ease(k.p - i * 0.3);
      food(ctx, FOODS[i], x, y2, 1.5);
      text(ctx, word, x, y2 + 34, 13, "#d9ffd0");
    });
    ctx.globalAlpha = 1;
  },
};

/* ---------- ReguLens: two walls of clauses and a scanner ---------- */
const walls = (k) => [k.x - k.half - 175, k.x + k.half + 35];
const regulens = {
  dead(ctx, k) {
    walls(k).forEach((x, s) => {
      tilted(ctx, x, 6, s ? 0.04 : -0.04, () => {
        rect(ctx, 0, -244, 140, 244, 8, METAL);
        for (let row = 0; row < 9; row++) rect(ctx, 12, -232 + row * 24, 116 - ((row * 37 + s * 19) % 40), 10, 2, "#34304a");
      });
    });
  },
  alive(ctx, k) {
    const sweep = (k.p * 2.6) % 12;
    walls(k).forEach((x, s) => {
      tilted(ctx, x, 6, s ? 0.04 : -0.04, () => {
        for (let row = 0; row < 9; row++) {
          const width = 116 - ((row * 37 + s * 19) % 40);
          const read = k.p * 2.6 > row;
          const gap = (row * 5 + s * 3) % 7 === 2;
          if (read) rect(ctx, 12, -232 + row * 24, width, 10, 2, gap ? "#ff4d63" : "#38c98a");
          if (read && gap) text(ctx, "!", 12 + width + 9, -227 + row * 24, 17, "#ff4d63");
        }
        if (sweep < 9) line(ctx, [[2, -227 + sweep * 24], [138, -227 + sweep * 24]], "#d3bfff", 3);
      });
    });
    text(ctx, "POLICY", walls(k)[0] + 70, -270, 15, "#d9c7ff");
    text(ctx, "REGULATION", walls(k)[1] + 70, -270, 15, "#d9c7ff");
  },
};

/* ---------- Skills: relay masts ---------- */
const NAMES = ["Python", "TypeScript", "SQL", "FastAPI", "React", "Docker", "LLMs", "LangGraph", "RabbitMQ", "Linux", "Git", "OCI"];
const masts = (k) => [k.x - k.half - 130, k.x + k.half + 130];
const skills = {
  dead(ctx, k) {
    masts(k).forEach((x) => {
      line(ctx, [[x - 40, 4], [x, -280], [x + 40, 4]], METAL, 7);
      for (let y = -40; y > -250; y -= 42) {
        const w = 40 * (1 + y / 284);
        line(ctx, [[x - w, y], [x + w, y]], DEEP, 5);
        line(ctx, [[x - w, y], [x + w * 0.8, y - 42]], DEEP, 3);
      }
      disc(ctx, x, -284, 9, "#6a6588");
    });
  },
  alive(ctx, k) {
    masts(k).forEach((x, s) => {
      for (let r = 0; r < 3; r++) {
        const grow = (k.t * 0.5 + r / 3) % 1;
        ctx.strokeStyle = `rgba(255,111,174,${(1 - grow) * 0.8})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(x, -284, 12 + grow * 70, 0, TAU);
        ctx.stroke();
      }
      disc(ctx, x, -284, 7, "#ff6fae");
      NAMES.filter((_, i) => i % 2 === s).forEach((name, i) => {
        const rise = ease((k.p - i * 0.2) / 1.4);
        ctx.globalAlpha = rise;
        text(ctx, name, x + Math.sin(k.t * 0.9 + i * 2) * 36, -40 - rise * (i * 38 + 12), 14, ["#ff9cc8", "#8ff3ff", "#ffe39a"][i % 3]);
      });
      ctx.globalAlpha = 1;
    });
  },
};

/* ---------- Volunteering: a drone nest, one drone per team ---------- */
const volunteering = {
  dead(ctx, k) {
    [-1, 1].forEach((side) => {
      const x = k.x + side * (k.half + 130);
      for (let row = 0; row < 3; row++) {
        for (let c = 0; c < 4 - row; c++) {
          const cx = x - (3 - row) * 26 + c * 52;
          rect(ctx, cx - 23, -34 - row * 34, 46, 30, 8, METAL);
          disc(ctx, cx, -19 - row * 34, 8, DEEP);
        }
      }
    });
  },
  alive(ctx, k) {
    for (let i = 0; i < 20; i++) {
      const side = i % 2 ? 1 : -1;
      const n = Math.floor(i / 2);
      const rise = ease((k.p - i * 0.08) / 1.4);
      const x = k.x + side * (k.half + 130) + Math.cos(k.t * 0.8 + n * 1.3) * (40 + n * 8);
      const y = -20 - rise * (90 + n * 26) + Math.sin(k.t * 1.6 + i) * 10;
      line(ctx, [[x - 11, y - 3], [x + 11, y - 3]], "rgba(255,243,214,0.75)", 2);
      disc(ctx, x, y, 5, "#ffd166");
    }
    text(ctx, "20 TEAMS", k.x - k.half - 130, -350, 18, "#ffe39a");
  },
};

/* ---------- Education: three monuments, oldest to newest ---------- */
const STONES = [
  ["SSC", 2019, 110],
  ["HSC", 2021, 170],
  ["B.E.", 2025, 250],
];
const stoneX = (k, i) => (i < 2 ? k.x - k.half - 225 + i * 95 : k.x + k.half + 95);
const education = {
  dead(ctx, k) {
    STONES.forEach(([, , h], i) => {
      const x = stoneX(k, i);
      ctx.fillStyle = METAL;
      ctx.beginPath();
      ctx.moveTo(x - 36, 4);
      ctx.lineTo(x - 28, -h);
      ctx.lineTo(x, -h - 26);
      ctx.lineTo(x + 28, -h);
      ctx.lineTo(x + 36, 4);
      ctx.fill();
    });
  },
  alive(ctx, k) {
    STONES.forEach(([name, year, h], i) => {
      const x = stoneX(k, i);
      const lit = ease((k.p - i * 0.7) / 1);
      ctx.globalAlpha = lit;
      line(ctx, [[x, -12], [x, -12 - (h - 80) * lit]], "#7aa8ff", 3);
      text(ctx, name, x, -h + 18, 19, "#dbe7ff");
      text(ctx, String(year), x, -h + 42, 12, "#9fbcff");
      disc(ctx, x, -h - 26, 5, "#cfe0ff");
    });
    ctx.globalAlpha = 1;
    // a mortarboard settles on the newest one
    const x = stoneX(k, 2);
    const y = -300 - (1 - ease((k.p - 2) / 1.2)) * 160 + Math.sin(k.t * 1.5) * 4;
    ctx.globalAlpha = ease(k.p - 2);
    ctx.fillStyle = "#e9efff";
    ctx.beginPath();
    ctx.moveTo(x - 40, y);
    ctx.lineTo(x, y - 14);
    ctx.lineTo(x + 40, y);
    ctx.lineTo(x, y + 14);
    ctx.fill();
    line(ctx, [[x + 30, y + 3], [x + 30, y + 26]], "#ffd166", 3);
    ctx.globalAlpha = 1;
  },
};

/* ---------- Contact: a radio dish and a rocket ---------- */
const dishX = (k) => k.x - k.half - 130;
const padX = (k) => k.x + k.half + 120;
function rocket(ctx, x, y) {
  rect(ctx, x - 24, y - 150, 48, 120, 8, "#d9d5ec");
  ctx.fillStyle = "#ff6f7d";
  ctx.beginPath();
  ctx.moveTo(x - 24, y - 146);
  ctx.quadraticCurveTo(x, y - 220, x + 24, y - 146);
  ctx.fill();
  [-1, 1].forEach((s) => {
    ctx.beginPath();
    ctx.moveTo(x + s * 24, y - 70);
    ctx.lineTo(x + s * 46, y - 20);
    ctx.lineTo(x + s * 24, y - 34);
    ctx.fill();
  });
  disc(ctx, x, y - 112, 11, "#2b5f78");
}
const contact = {
  dead(ctx, k) {
    const x = dishX(k);
    line(ctx, [[x - 30, 4], [x, -110], [x + 30, 4]], METAL, 9);
    tilted(ctx, x, -130, -0.6, () => {
      ctx.fillStyle = "#6a6588";
      ctx.beginPath();
      ctx.ellipse(0, 0, 80, 36, 0, 0, Math.PI);
      ctx.fill();
      line(ctx, [[0, 8], [0, -44]], METAL, 5);
    });
    rect(ctx, padX(k) - 55, -16, 110, 18, 4, METAL);
    if (!k.p || k.p < 2) rocket(ctx, padX(k), 6);
  },
  alive(ctx, k) {
    const x = dishX(k);
    for (let r = 0; r < 4; r++) {
      const grow = (k.t * 0.45 + r / 4) % 1;
      ctx.strokeStyle = `rgba(190,232,255,${(1 - grow) * 0.85})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(x - 24, -165, 16 + grow * 130, -2.9, -1.3);
      ctx.stroke();
    }
    const flight = Math.max(0, k.p - 2);
    if (flight > 0 && flight < 4) {
      const y = 6 - flight * flight * 150;
      rocket(ctx, padX(k), y);
      for (let i = 0; i < 14; i++) disc(ctx, padX(k) + Math.sin(i * 9 + k.t * 30) * (3 + i), y - 22 + i * 11, 9 - i * 0.5, i % 2 ? "#ff8a3d" : "#ffd166");
    }
    if (k.p > 4) {
      text(ctx, "SAY HELLO", padX(k), -250, 20, "#ffffff");
      for (let i = 0; i < 24; i++) disc(ctx, padX(k) + Math.cos((i / 24) * TAU) * (50 + Math.sin(k.t * 2 + i) * 20), -250 + Math.sin((i / 24) * TAU) * (40 + Math.sin(k.t * 3 + i) * 14), 2.5, ["#5ff0ff", "#ff6fae", "#ffd166"][i % 3]);
    }
  },
};

export const RUINS = { about, trinamix, "cere-labs": cere, munch, regulens, skills, volunteering, education, contact };
