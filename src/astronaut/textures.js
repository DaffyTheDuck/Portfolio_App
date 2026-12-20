/* Surface textures, painted once at start-up so there are no image files to download. */

function sheet(w, h, paint) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  paint(c.getContext("2d"));
  return c;
}

let seed = 5;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/** Gravel and dust for the ground and hills. */
export const grit = (ctx) =>
  ctx.createPattern(
    sheet(256, 256, (g) => {
      for (let i = 0; i < 1500; i++) {
        g.fillStyle = rand() > 0.5 ? `rgba(255,200,220,${rand() * 0.16})` : `rgba(0,0,0,${rand() * 0.4})`;
        const r = rand() * rand() * 4 + 0.5;
        g.fillRect(rand() * 252, rand() * 252, r, r * 0.7);
      }
    }),
    "repeat"
  );

/** Scratched, rust-spotted plate for the old machines. */
export const metal = (ctx) =>
  ctx.createPattern(
    sheet(256, 256, (g) => {
      for (let i = 0; i < 26; i++) {
        const x = 20 + rand() * 216;
        const y = 20 + rand() * 216;
        const r = 4 + rand() * 18;
        const rust = g.createRadialGradient(x, y, 0, x, y, r);
        rust.addColorStop(0, `rgba(190,95,50,${0.2 + rand() * 0.35})`);
        rust.addColorStop(1, "rgba(190,95,50,0)");
        g.fillStyle = rust;
        g.fillRect(x - r, y - r, r * 2, r * 2);
      }
      for (let i = 0; i < 420; i++) {
        g.fillStyle = rand() > 0.5 ? "rgba(255,255,255,0.09)" : "rgba(0,0,0,0.22)";
        g.fillRect(rand() * 240, rand() * 255, 3 + rand() * 16, 1);
      }
    }),
    "repeat"
  );

/** Faint coloured clouds behind the stars; drawn twice side by side, so the edges stay clear. */
export const nebula = () =>
  sheet(1024, 512, (g) => {
    const tints = ["120,80,220", "60,140,200", "200,80,150"];
    for (let i = 0; i < 46; i++) {
      const r = 40 + rand() * 120;
      const x = r + rand() * (1024 - r * 2);
      const y = r * 0.6 + rand() * 300;
      const cloud = g.createRadialGradient(x, y, 0, x, y, r);
      cloud.addColorStop(0, `rgba(${tints[i % 3]},${0.05 + rand() * 0.07})`);
      cloud.addColorStop(1, `rgba(${tints[i % 3]},0)`);
      g.fillStyle = cloud;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
  });

/** One line icon per section, on a 24 x 24 grid. */
export const ICONS = {
  about: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21c1-5 15-5 16 0",
  trinamix: "M4 8h16v12H4zM9 8V4h6v4M4 13h16",
  "cere-labs": "M9 3h6M10 3v6l-6 11h16L14 9V3M7 15h10",
  munch: "M12 8c-8-5-11 12-3 13l3-1 3 1c8-1 5-18-3-13M12 8c0-3 2-5 4-5",
  regulens: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M16 16l5 5M8 11l2 2 4-4",
  skills: "M15 4a5 5 0 0 0-5 7l-7 7 3 3 7-7a5 5 0 0 0 7-6l-3 3-4-4z",
  volunteering: "M12 20S3 14 3 9a4.5 4.5 0 0 1 9-2 4.500 4.5 0 0 1 9 2c0 5-9 11-9 11z",
  education: "M2 9l10-5 10 5-10 5zM6 12v5c3 3 9 3 12 0v-5",
  contact: "M3 6h18v12H3zM3 7l9 7 9-7",
};
