// The windows and doors of the houses in terrace.js: pictures for the wall shader, painted like the others in src/world/textures.js, what of the shader chooses among them, and the bricks. LOOK.folk.
const PAINT = '#f2efe7';

const pictures = ({ Painter, glass, PL, N }) => {
  const wood = (h, color = PAINT) => ({ color, h, rough: 0.5 }), STONE = { color: '#f4f0e6', h: 0.7, rough: 0.8 }; // not plaster: white on brick as well
  /** A sash window: the upper half before the lower one, thin bars between the panes. */
  const sash = (p, x, y, w, h, cols, rows, curtain, seed) => {
    p.rect(x, y, w, h, wood(0.42));
    const f = 9, cw = (w - f * 2) / cols, half = h / 2;
    glass(p, x + f, y + f, w - f * 2, h - f * 2, curtain, seed);
    for (let i = 1; i < cols; i++) p.rect(x + f + i * cw - 2.5, y + f, 5, h - f * 2, wood(0.38));
    for (let j = 1; j < rows; j++) p.rect(x + f, y + (h * j) / rows - 2, w - f * 2, 4, wood(0.38));
    p.rect(x, y + half - 6, w, 12, wood(0.46)), p.dusk(x + f, y + half + 6, w - f * 2, 12, 0.4), p.dusk(x, y, w, 50, 0.6);
  };
  const sill = (p, x, y, w) => (p.rect(x, y, w, 13, { ...STONE, h: 0.8 }), p.dusk(x, y + 13, w, 16, 0.35));
  return [
    // the floors above: a sash in a plain frame of stone
    () => { const p = new Painter(PL), x = 166, w = 180, y = 92, h = 300; p.rect(x - 18, y - 22, w + 36, h + 28, STONE), sash(p, x, y, w, h, 3, 4, 0.35, 3), sill(p, x - 28, y + h + 6, w + 56); return p; },
    // the first floor, where the drawing room is: tall, down to the balcony, under a little gable
    () => {
      const p = new Painter(PL), x = 158, w = 196, y = 84, h = 420;
      p.rect(x - 26, y - 14, w + 52, h + 22, STONE), p.rect(x - 44, y - 30, w + 88, 18, { ...STONE, h: 0.84 }), p.dusk(x - 40, y - 12, w + 80, 16, 0.4);
      p.path({ ...STONE, h: 0.8 }, (g) => (g.moveTo(x - 48, y - 30), g.lineTo(256, y - 78), g.lineTo(x + w + 48, y - 30), g.closePath())), p.path({ ...STONE, h: 0.66, color: '#ddd7c9' }, (g) => (g.moveTo(x - 14, y - 37), g.lineTo(256, y - 64), g.lineTo(x + w + 14, y - 37), g.closePath()));
      sash(p, x, y, w, h, 2, 4, 0.5, 9);
      return p;
    },
    // the ground floor: the same sash between grooves in the stucco
    () => { const p = new Painter(PL), x = 158, w = 196, y = 118, h = 260; for (let v = 40; v < N; v += 68) p.rect(0, v, N, 5, { ...PL, color: '#b9b4a8', h: 0.52 }); p.rect(x - 14, y - 16, w + 28, h + 22, STONE), sash(p, x, y, w, h, 2, 2, 0.45, 5), sill(p, x - 24, y + h + 6, w + 48); return p; },
    // the front door: six panels in gloss paint, brass, and a fan of glass over it
    () => {
      const p = new Painter(PL), x = 156, w = 200, y = 172, D = 'rgb(200,200,200)';
      for (let v = 40; v < N; v += 68) p.rect(0, v, N, 5, { ...PL, color: '#b9b4a8', h: 0.52 });
      p.rect(x - 34, 60, w + 68, N - 60, STONE);
      p.path({ color: '#141b20', h: 0.34, glass: 1, rough: 0.06 }, (g) => (g.moveTo(x, y - 6), g.arc(256, y - 6, w / 2, Math.PI, 0), g.closePath()));
      for (let i = 1; i < 6; i++) { const a = Math.PI + (i / 6) * Math.PI; p.path(wood(0.42), (g) => (g.moveTo(256, y - 6), g.lineTo(256 + Math.cos(a) * w * 0.5, y - 6 + Math.sin(a) * w * 0.5)), 5); }
      p.path(wood(0.5), (g) => g.arc(256, y - 6, w / 2, Math.PI, 0), 8), p.rect(x - 4, y - 8, w + 8, 14, wood(0.56));
      p.rect(x, y + 6, w, N - y - 6, { color: D, h: 0.42, rough: 0.18 });
      for (const [v, k] of [[y + 22, 62], [y + 100, 104], [y + 222, 88]]) for (const u of [x + 18, x + 108]) p.rect(u, v, 74, k, { color: 'rgb(150,150,150)', h: 0.37, rough: 0.2 }), p.rect(u + 7, v + 7, 60, k - 14, { color: D, h: 0.42, rough: 0.18 });
      p.rect(x + 74, y + 208, 52, 8, { color: '#d9b25c', h: 0.5, plaster: 1, rough: 0.3 }), p.path({ color: '#d9b25c', h: 0.54, plaster: 1, rough: 0.25 }, (g) => g.arc(256, y + 90, 11, 0, 7));
      p.dusk(x, y + 6, w, 40, 0.5);
      return p;
    },
  ];
};

/** `first` is the number of the first picture. In vBal.w stands the kind of house (terrace.js), and 4 more where there are shops. */
const choose = (first) => `
            if (vBal.w > 3.5) {
              if (flag != 1) return flag == 2 ? (cell < .5 ? ${first} : 0) : 0;
              if (c.y < .5) {
                bool shops = vBal.w > 7.5;
                if (c.x < .5 && (!shops || vBal.z > 2.5)) return ${first + 3};
                if (shops) return mod(c.x * 29. + floor(seed + .5) * 17. + .5, 100.) < 62. ? 15 : 7;
                return ${first + 2};
              }
              return c.y < 1.5 && levels > 2.5 ? ${first + 1} : ${first};
            }`;
/** The front doors: black, dark green, navy, red, and now and then somebody's yellow. The windows stay white. */
const colour = (first) => `
            if (layer == ${first + 3} && f.x > .3 && f.x < .7 && f.y < .655) t.rgb = (w < .4 ? vec3(.012) : w < .55 ? vec3(.02, .09, .05) : w < .72 ? vec3(.02, .045, .13) : w < .9 ? vec3(.33, .02, .025) : vec3(.62, .42, .03)) * dot(t.rgb, vec3(.9)) * 1.4;`;
/** Whose ground floor is white though the house is of brick, and the bands of the red ones. */
const tint = `
          float brick = style == 1 && (vBal.w > 4.5 && vBal.w < 6.5 || vBal.w > 8.5 && vBal.w < 10.5) ? 1. : 0.;
          if (brick > .5 && flag == 1 && vB.y < 1.) { bool red = abs(vBal.w - 6.) < .5 || vBal.w > 9.5; if (!red) { tint = vec3(.86, .83, .75); brick = 0.; } }
          if (brick > .5 && flag == 1 && vB.y > 1. && (abs(vBal.w - 6.) < .5 || vBal.w > 9.5) && abs(fract(vB.y) - .5) > .455) { tint = vec3(.80, .74, .62); brick = 0.; }`;
/** Courses of bricks, 225 by 75 mm with their joints; from afar only the unevenness of them is left. */
const lay = `
          if (brick > .5 && plaster > .02) {
            vec2 bq = vec2(dot(vWP, T), vWP.y) / vec2(.225, .075), bw = fwidth(bq); bq.x += .5 * mod(floor(bq.y), 2.);
            vec2 bi = floor(bq), be = (.5 - abs(fract(bq) - .5)) * vec2(.225, .075); float near = clamp(1.3 - max(bw.x, bw.y) * 1.1, 0., 1.), h = h21(bi + seed);
            float joint = 1. - smoothstep(.003, .008 + .06 * max(bw.x, bw.y), min(be.x, be.y));
            vec3 clay = col * mix(1., .72 + .55 * h, near); clay = mix(clay, clay * vec3(.62, .52, .52), step(.88, h) * near);
            col = mix(col, mix(clay, vec3(.52, .47, .38), joint * .6 * near), plaster);
          }`;

export const folk = { pictures, choose, colour, tint, lay };
